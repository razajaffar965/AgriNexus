/**
 * Retrieval-based agricultural knowledge service.
 *
 * Searches the verified knowledge base (src/data/diseaseInfo.ts plus crop
 * management guidance) against a user question and composes a transparent,
 * template-based answer with sources. This is retrieval over a verified
 * corpus — no generative AI is used and nothing is invented. When the
 * knowledge base cannot answer, the service says so plainly.
 *
 * Architecture note: a future FastAPI endpoint can replace the local search
 * with server-side RAG over PDFs; the UI contract (askKnowledge) stays the
 * same.
 */

import { CROPS } from '@/data/crops';
import { DISEASE_INFO, type DiseaseReference } from '@/data/diseaseInfo';
import { CROP_MANAGEMENT, type ManagementTopic } from '@/data/cropManagement';

export interface KnowledgeAnswer {
  text: string;
  sources: string[];
  found: boolean;
}

export interface KnowledgeEntry {
  id: string;
  cropId: string;
  cropName: string;
  kind: 'disease' | 'management';
  title: string;
  keywords: string[];
  disease?: DiseaseReference;
  management?: ManagementTopic;
  sources: string[];
}

const ENTRIES: KnowledgeEntry[] = [
  ...DISEASE_INFO.map<KnowledgeEntry>((d) => ({
    id: d.id,
    cropId: d.cropId,
    cropName: CROPS.find((c) => c.id === d.cropId)?.name ?? d.cropId,
    kind: 'disease',
    title: d.name,
    keywords: [
      ...d.name.toLowerCase().split(/\s+/),
      'disease',
      'symptoms',
      'treatment',
      'prevention',
      'control',
      'spray',
      'spots',
      'leaves',
      'leaf',
      'rust',
      'blight',
      'wilt',
      'mold',
      'virus',
    ],
    disease: d,
    sources: d.references.map((r) => r.title),
  })),
  ...Object.entries(CROP_MANAGEMENT).flatMap<KnowledgeEntry>(
    ([cropId, topics]) => {
      const cropName = CROPS.find((c) => c.id === cropId)?.name ?? cropId;
      return topics.map((topic) => ({
        id: `${cropId}-${topic.stage}`,
        cropId,
        cropName,
        kind: 'management' as const,
        title: `${cropName} — ${topic.stageLabel}`,
        keywords: [
          cropId,
          ...cropName.toLowerCase().split(/\s+/),
          ...topic.stage.toLowerCase().split(/\s+/),
          'grow',
          'growing',
          'management',
          'fertilizer',
          'fertiliser',
          'irrigation',
          'water',
          'weed',
          'harvest',
          'seed',
          'sowing',
          'planting',
          'yield',
          ...topic.stageLabel.toLowerCase().split(/\s+/),
        ],
        management: topic,
        sources: ['PARC — Crop Management Publications'],
      }));
    }
  ),
];

// Common Pakistani Urdu and Roman-Urdu farming terms mapped to the
// English canonical terms used by the reviewed knowledge corpus.
const BILINGUAL_ALIASES: Record<string, string[]> = {
  'گندم': ['wheat'], gandum: ['wheat'],
  'کپاس': ['cotton'], kapas: ['cotton'], kapass: ['cotton'],
  'چاول': ['rice'], chawal: ['rice'],
  'مکئی': ['maize', 'corn'], makai: ['maize'], makki: ['maize'],
  'ٹماٹر': ['tomato'], tamatar: ['tomato'],
  'آلو': ['potato'], aloo: ['potato', 'potatoes'],
  'زنگ': ['rust'], zang: ['rust'],
  'جھلساؤ': ['blight'], jhulsa: ['blight'], jhulas: ['blight'],
  'بیماری': ['disease'], bemari: ['disease'], bimari: ['disease'],
  'علامات': ['symptoms'], alamat: ['symptoms'], nishan: ['symptoms'],
  'پتے': ['leaves', 'leaf'], patte: ['leaves'], pattay: ['leaves'],
  'پیلا': ['yellow'], 'پیلی': ['yellow'], 'پیلے': ['yellow'],
  peela: ['yellow'], peeli: ['yellow'], peelay: ['yellow'],
  'سفید': ['white'], safed: ['white'],
  'مکھی': ['fly'], makhi: ['fly'],
  'سفیدمکھی': ['whitefly'], 'سفید_مکھی': ['whitefly'],
  'مرجھانا': ['wilt'], murjhana: ['wilt'], murjha: ['wilt'],
  'دھبے': ['spots'], dhabbe: ['spots'],
  'بچاؤ': ['prevention'], bachao: ['prevention'],
  'علاج': ['treatment'], ilaj: ['treatment'], 'وجہ': ['cause'], wajah: ['cause'], sabab: ['cause'], 'سبب': ['cause'],
  'دوا': ['medicine'], dawa: ['medicine'],
  'سپرے': ['spray'], spray: ['spray'],
  'پانی': ['water', 'irrigation'], pani: ['water', 'irrigation'],
  'کھاد': ['fertilizer'], khaad: ['fertilizer'],
  'فصل': ['crop'], fasal: ['crop'],
};


const ROMAN_URDU_MARKERS = new Set([
  'meri', 'mera', 'mere', 'gandum', 'kapas', 'chawal', 'makai', 'makki',
  'tamatar', 'aloo', 'patte', 'pattay', 'peelay', 'peela', 'peeli',
  'zang', 'bemari', 'bimari', 'nishan', 'alamat', 'bachao', 'ilaj',
  'dawa', 'khaad', 'pani', 'fasal', 'safed', 'makhi', 'murjhana',
]);

export function isUrduQuestion(question: string): boolean {
  if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(question)) return true;
  const words = question.toLowerCase().split(/\s+/);
  return words.some((word) => ROMAN_URDU_MARKERS.has(word.replace(/[^a-z]/g, '')));
}

const URDU_CROP_NAMES: Record<string, string> = {
  wheat: 'گندم', cotton: 'کپاس', rice: 'چاول',
  maize: 'مکئی', tomato: 'ٹماٹر', potato: 'آلو',
};

const STOP_WORDS = new Set([
  'the','a','an','is','are','was','my','i','of','in','on','for','to','how',
  'what','why','when','which','do','does','can','should','and','or','it',
  'about','tell','me','please','with','have','has','there','this','that',
  'apni','apna','ka','ki','ke','ko','hai','hain','main','mein','mera','meri','mere','kya','kaise','kab','kia','raha','rahi','ho','rahe',
]);

function tokenize(q: string): string[] {
  const raw = q
    .toLowerCase()
    .replace(/[؟?.,!،؛:()]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

  const expanded = raw.flatMap((word) => BILINGUAL_ALIASES[word] ?? [word]);
  // Urdu "white fly" is commonly spoken as two words.
  if (expanded.includes('white') && expanded.includes('fly')) expanded.push('whitefly');
  return [...new Set(expanded)];
}

function scoreEntry(entry: KnowledgeEntry, tokens: string[]): number {
  let score = 0;
  const titleLower = entry.title.toLowerCase();
  for (const token of tokens) {
    if (entry.keywords.includes(token)) score += 2;
    if (titleLower.includes(token)) score += 3;
    if (entry.cropName.toLowerCase().includes(token)) score += 1;
    if (entry.disease) {
      if (entry.disease.symptoms.some((s) => s.toLowerCase().includes(token)))
        score += 1.5;
      if (entry.disease.prevention.some((s) => s.toLowerCase().includes(token)))
        score += 1.5;
      if (entry.disease.causes.some((s) => s.toLowerCase().includes(token)))
        score += 1.5;
    }
  }
  return score;
}

interface TopicHint {
  match: (q: string) => boolean;
  extract: (d: DiseaseReference) => string[];
}

const TOPIC_HINTS: TopicHint[] = [
  {
    match: (q) => /symptom|nishan|علامات/i.test(q),
    extract: (d) => d.symptoms,
  },
  {
    match: (q) => /prevent|control|hifazat|بچاؤ|روک/i.test(q),
    extract: (d) => d.prevention,
  },
  {
    match: (q) => /cause|wajah|سبب/i.test(q),
    extract: (d) => d.causes,
  },
  {
    match: (q) => /treat|spray|medicine|ilaj|علاج|دوا|سپرے/i.test(q),
    extract: (d) => [
      'Management steps: ' + d.prevention.slice(0, 2).join(' '),
      'For verified chemical treatment options and exact dosages, please consult your local agriculture extension office — product registration and dosages vary by province and season.',
    ],
  },
];

function answerDisease(
  entry: KnowledgeEntry,
  tokens: string[],
  isUrdu: boolean
): KnowledgeAnswer {
  const d = entry.disease!;
  const hint = TOPIC_HINTS.find((h) => h.match(tokens.join(' ')));
  let bullets: string[];

  if (hint) {
    bullets = hint.extract(d);
  } else {
    bullets = [
      d.description,
      'Key symptoms: ' + d.symptoms[0],
      'Prevention: ' + d.prevention[0],
    ];
  }

  const text = isUrdu
    ? `${URDU_CROP_NAMES[entry.cropId] ?? entry.cropName} میں ${d.name} کے بارے میں معلومات:\n\n` +
      bullets.map((b) => `• ${b}`).join('\n') +
      `\n\nمزید تصدیق کے لیے اپنے علاقے کے زرعی ماہر سے رجوع کریں۔\n\nذرائع: ${entry.sources.join('، ')}`
    : `${d.name} in ${entry.cropName}:\n\n` +
      bullets.map((b) => `• ${b}`).join('\n') +
      `\n\nPlease confirm any treatment plan with your local agriculture extension officer.\n\nSources: ${entry.sources.join(', ')}`;

  return { text, sources: entry.sources, found: true };
}

function answerManagement(
  entry: KnowledgeEntry,
  isUrdu: boolean
): KnowledgeAnswer {
  const m = entry.management!;
  const text = isUrdu
    ? `${URDU_CROP_NAMES[entry.cropId] ?? entry.cropName} — ${m.stageLabel} کی دیکھ بھال:\n\n` +
      m.recommendations.map((r) => `• ${r}`).join('\n') +
      `\n\nذرائع: ${entry.sources.join('، ')}`
    : `${entry.cropName} — ${m.stageLabel} management:\n\n` +
      m.recommendations.map((r) => `• ${r}`).join('\n') +
      `\n\nSources: ${entry.sources.join(', ')}`;

  return { text, sources: entry.sources, found: true };
}

export function askKnowledge(question: string, isUrdu: boolean): KnowledgeAnswer {
  const tokens = tokenize(question);

  if (tokens.length === 0) {
    return {
      text: isUrdu
        ? 'براہِ کرم اپنا سوال مکمل لکھیں یا بولیں تاکہ میں مدد کر سکوں۔'
        : 'Please type or speak a complete question so I can help.',
      sources: [],
      found: false,
    };
  }

  // Try to detect an explicitly named crop even if no disease keyword appears
  const scored = ENTRIES.map((entry) => ({
    entry,
    score: scoreEntry(entry, tokens),
  }))
    .filter((s) => s.score >= 3)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return {
      text: isUrdu
        ? 'معذرت — اگری نیکسس کے علمی ذخیرے میں اس سوال کا جواب ابھی موجود نہیں۔ براہِ کرم اپنے قریبی زرعی ترقیاتی افسر سے رجوع کریں، یا فصل یا بیماری کا نام لے کر دوبارہ پوچھیں۔\n\nمیں فی الحال ان موضوعات پر مدد کر سکتا ہوں: فصلوں کی بیماریاں، علامات، بچاؤ، اور فصل کی دیکھ بھال۔'
        : 'Sorry — the AgriNexus knowledge base does not yet contain an answer for that question. Please contact your local agriculture extension officer, or ask again naming a crop or disease.\n\nI can currently help with: crop diseases, symptoms, prevention, and crop management guidance for the six supported crops.',
      sources: [],
      found: false,
    };
  }

  const best = scored[0];
  const isTopicDisease = best.entry.kind === 'disease';
  const hasDiseaseIntent = /disease|rust|blight|spot|mold|wilt|virus|smut|rot|leaf|بیماری/i.test(
    tokens.join(' ')
  );

  if (isTopicDisease || (hasDiseaseIntent && best.entry.disease)) {
    return answerDisease(best.entry, tokens, isUrdu);
  }
  return answerManagement(best.entry, isUrdu);
}

export const knowledgeCapabilities = {
  supportedCrops: CROPS.map((c) => c.name),
  topicCount: ENTRIES.length,
};
