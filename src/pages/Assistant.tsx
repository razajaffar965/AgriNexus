import { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Send,
  RotateCcw,
  MessageCircle,
  BookOpen,
  Info,
  Square,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import {
  getSpeechSupport,
  startListening,
  speak,
  stopSpeaking,
  type RecognitionHandle,
  type SpeechLanguage,
} from '@/services/voiceService';
import { queryAgriculturalAssistant } from '@/services/assistantApi';
import { cn } from '@/utils/cn';

interface Turn {
  question: string;
  answer: string;
  sources: { title: string; url: string }[];
  found: boolean;
}

export default function Assistant() {
  const { t, language } = useLanguage();
  const isUrdu = language === 'ur';

  const [support, setSupport] = useState({ recognition: false, synthesis: false });
  const [listening, setListening] = useState(false);
  const [input, setInput] = useState('');
  const [asking, setAsking] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [speechInputLanguage, setSpeechInputLanguage] = useState<SpeechLanguage>(
    language === 'ur' ? 'ur-PK' : 'en-US'
  );
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const recognitionRef = useRef<RecognitionHandle | null>(null);
  const transcriptRef = useRef('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSupport(getSpeechSupport());
    return () => {
      recognitionRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    setSpeechInputLanguage(language === 'ur' ? 'ur-PK' : 'en-US');
  }, [language]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns]);

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q || asking) return;
    setError(null);
    setAsking(true);
    stopSpeaking();
    try {
      const answer = await queryAgriculturalAssistant(q, language);
      setTurns((prev) => [
        ...prev,
        { question: q, answer: answer.answer, sources: answer.sources, found: answer.found },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : (isUrdu
        ? 'زرعی معلوماتی نظام سے رابطہ نہیں ہو سکا۔'
        : 'The agricultural knowledge service could not be reached.'));
    } finally {
      setAsking(false);
    }
  };

  const beginListening = () => {
    setError(null);
    setVoiceNotice(null);
    transcriptRef.current = '';
    const handle = startListening(
      speechInputLanguage,
      (transcript, isFinal) => {
        transcriptRef.current = transcript;
        if (isFinal) setInput(transcript);
      },
      () => {
        setListening(false);
        recognitionRef.current = null;
        if (transcriptRef.current.trim()) setInput(transcriptRef.current);
      },
      (message) => {
        setError(message);
        setListening(false);
      }
    );
    if (handle) {
      recognitionRef.current = handle;
      setListening(true);
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const replay = (text: string, index: number) => {
    if (speakingIndex === index) {
      stopSpeaking();
      setSpeakingIndex(null);
      return;
    }
    setVoiceNotice(null);
    speak(
      text,
      isUrdu ? 'ur-PK' : 'en-US',
      () => setSpeakingIndex(null),
      (message) => setVoiceNotice(message)
    );
    setSpeakingIndex(index);
  };

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50">
            <MessageCircle className="h-5 w-5 text-primary-600" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold text-charcoal-900 sm:text-[1.7rem]">
              {isUrdu ? 'زرعی معاون' : 'Agricultural Assistant'}
            </h1>
            <p className="mt-0.5 text-sm text-charcoal-500">
              {isUrdu
                ? 'بول کر یا لکھ کر زرعی سوالات پوچھیں۔'
                : 'Ask agricultural questions by voice or by typing.'}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-charcoal-100 px-4 py-3 text-[13px] leading-relaxed text-charcoal-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          {isUrdu
            ? 'آپ اردو یا انگریزی میں سوال لکھ یا بول سکتے ہیں۔ مائیکروفون کے لیے نیچے ان پٹ زبان منتخب کریں۔ اردو آواز کی دستیابی آپ کے براؤزر اور ڈیوائس پر منحصر ہے۔ جواب علمی ذخیرے سے حاصل کیا جاتا ہے۔'
            : 'Ask in Urdu or English. Select the microphone input language below before speaking; mixed-language recognition varies by browser. Answers are retrieved from the AgriNexus knowledge base connected through the backend; unsupported answers are not invented.'}
        </div>

        {turns.length > 0 && (
          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs font-medium text-charcoal-400">
              {turns.length} {turns.length === 1 ? 'question' : 'questions'}
            </span>
            <button
              type="button"
              onClick={() => {
                setTurns([]);
                stopSpeaking();
                setSpeakingIndex(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-500 hover:text-charcoal-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {isUrdu ? 'گفتگو صاف کریں' : 'Clear conversation'}
            </button>
          </div>
        )}

        <div className="mt-3 space-y-4">
          {turns.map((turn, i) => (
            <div key={i} className="space-y-2.5">
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary-600 px-4 py-2.5 text-sm text-white sm:max-w-[70%]">
                  {turn.question}
                </div>
              </div>
              <div className="flex justify-start">
                <div
                  className={cn(
                    'card max-w-[92%] px-4 py-3.5 sm:max-w-[80%]',
                    !turn.found && 'border-gold-300 bg-gold-50/60'
                  )}
                >
                  <p className="whitespace-pre-line text-sm leading-relaxed text-charcoal-700" dir={isUrdu ? 'rtl' : 'ltr'}>
                    {turn.answer}
                  </p>
                  {turn.sources.length > 0 && (
                    <div className="mt-3 border-t border-charcoal-100 pt-2">
                      <p className="text-[11px] font-semibold text-charcoal-500">{isUrdu ? 'ذرائع' : 'Retrieved sources'}</p>
                      <ul className="mt-1 list-inside list-disc space-y-1 text-xs text-charcoal-500">
                        {turn.sources.map((source, sourceIndex) => (
                          <li key={`${source.url}-${sourceIndex}`}>
                            <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-primary-700">{source.title}</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {support.synthesis && (
                    <button
                      type="button"
                      onClick={() => replay(turn.answer, i)}
                      className={cn(
                        'mt-3 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                        speakingIndex === i
                          ? 'bg-primary-100 text-primary-800'
                          : 'bg-charcoal-100 text-charcoal-600 hover:bg-charcoal-200'
                      )}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      {speakingIndex === i
                        ? isUrdu ? 'بند کریں' : 'Stop'
                        : isUrdu ? 'سنیں' : 'Listen'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {turns.length === 0 && (
          <div className="card mt-5 p-6 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-primary-300" />
            <p className="mt-3 text-sm font-medium text-charcoal-700">
              {isUrdu ? 'آج کس بارے میں جاننا چاہتے ہیں؟' : 'What would you like to know today?'}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {(isUrdu
                ? ['گندم میں زنگ کی علامات کیا ہیں؟', 'کپاس میں سفید مکھی سے بچاؤ', 'چاول میں پانی کا بندوبست']
                : [
                    'What are the symptoms of leaf rust in wheat?',
                    'How do I control whitefly in cotton?',
                    'How often should I irrigate rice?',
                  ]
              ).map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => void ask(example)}
                  className="rounded-full border border-charcoal-200 bg-white px-3.5 py-1.5 text-xs font-medium text-charcoal-600 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        )}

        {asking && (
          <p className="mt-3 text-center text-xs font-medium text-primary-600">
            {isUrdu ? 'علمی ذخیرے میں تلاش جاری ہے…' : 'Searching the agricultural knowledge base…'}
          </p>
        )}

        {error && (
          <p className="mt-4 rounded-lg bg-gold-50 px-3.5 py-2.5 text-[13px] font-medium text-gold-800">
            {error}
          </p>
        )}
        {voiceNotice && (
          <p className="mt-3 rounded-lg bg-blue-50 px-3.5 py-2.5 text-[13px] text-blue-800 dark:bg-blue-950/40 dark:text-blue-200">
            {voiceNotice}
          </p>
        )}

        <div className="sticky bottom-4 mt-6">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-charcoal-200 bg-white/95 px-3 py-2 shadow-sm dark:bg-charcoal-900/95">
            <span className="text-xs font-medium text-charcoal-500">
              {isUrdu ? 'وائس ان پٹ کی زبان' : 'Voice input language'}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSpeechInputLanguage('ur-PK')}
                aria-pressed={speechInputLanguage === 'ur-PK'}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-semibold',
                  speechInputLanguage === 'ur-PK'
                    ? 'bg-primary-600 text-white'
                    : 'bg-charcoal-100 text-charcoal-600 hover:bg-charcoal-200'
                )}
              >
                اردو
              </button>
              <button
                type="button"
                onClick={() => setSpeechInputLanguage('en-US')}
                aria-pressed={speechInputLanguage === 'en-US'}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-semibold',
                  speechInputLanguage === 'en-US'
                    ? 'bg-primary-600 text-white'
                    : 'bg-charcoal-100 text-charcoal-600 hover:bg-charcoal-200'
                )}
              >
                English
              </button>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void ask(input);
              setInput('');
            }}
            className="card flex items-end gap-2 p-3"
          >
            {support.recognition ? (
              <button
                type="button"
                onClick={listening ? stopListening : beginListening}
                aria-label={listening ? 'Stop listening' : 'Start listening'}
                className={cn(
                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all',
                  listening
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
                )}
              >
                {listening ? (
                  <>
                    <Square className="h-4 w-4" />
                    <span className="absolute h-11 w-11 animate-ping rounded-xl bg-red-400/30" />
                  </>
                ) : (
                  <Mic className="h-5 w-5" />
                )}
              </button>
            ) : (
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-charcoal-100 text-charcoal-400"
                title="Voice input not supported in this browser"
              >
                <MicOff className="h-5 w-5" />
              </span>
            )}

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void ask(input);
                  setInput('');
                }
              }}
              rows={1}
              placeholder={
                isUrdu
                  ? 'اپنا زرعی سوال لکھیں…'
                  : 'Type your agricultural question…'
              }
              aria-label="Question input"
              className="max-h-32 flex-1 resize-none rounded-xl border-0 bg-transparent px-2 py-2.5 text-sm text-charcoal-800 focus:outline-none"
            />

            <button
              type="submit"
              disabled={!input.trim() || asking}
              aria-label="Send question"
              className="btn-primary h-11 w-11 shrink-0 !px-0 disabled:opacity-40"
            >
              <Send className="h-4.5 w-4.5 flip-rtl" />
            </button>
          </form>
          {listening && (
            <p className="mt-2 text-center text-xs font-medium text-red-600">
              {isUrdu ? 'سنتے جا رہے ہیں…' : 'Listening…'}
            </p>
          )}
        </div>

        {!support.recognition && (
          <p className="mt-4 text-center text-xs text-charcoal-400">
            {isUrdu
              ? 'اس براؤزر میں وائس ان پٹ دستیاب نہیں — براہِ کرم لکھ کر سوال کریں۔'
              : 'Voice input is not supported in this browser — please type your question instead.'}
          </p>
        )}
      </div>
    </div>
  );
}
