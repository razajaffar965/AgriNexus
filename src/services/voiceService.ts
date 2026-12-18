/**
 * Browser speech adapter for bilingual Urdu/English interaction.
 *
 * Recognition uses an explicit locale because the Web Speech API does not
 * provide reliable automatic language detection or mixed-language decoding.
 * Speech synthesis is split by script so Urdu and English runs can use
 * matching voices within the same answer.
 */

export type SpeechLanguage = 'en-US' | 'ur-PK';

export interface SpeechSupport {
  recognition: boolean;
  synthesis: boolean;
}

export function getSpeechSupport(): SpeechSupport {
  if (typeof window === 'undefined') {
    return { recognition: false, synthesis: false };
  }
  return {
    recognition:
      'SpeechRecognition' in window || 'webkitSpeechRecognition' in window,
    synthesis: 'speechSynthesis' in window,
  };
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices();
}

export interface RecognitionHandle {
  stop: () => void;
}

type RecognitionCallback = (transcript: string, isFinal: boolean) => void;

export function startListening(
  lang: SpeechLanguage,
  onResult: RecognitionCallback,
  onEnd: () => void,
  onError: (message: string) => void
): RecognitionHandle | null {
  const speechWindow = window as typeof window & {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;

  if (!Ctor) {
    onError('Speech recognition is not available in this browser. Try the latest Chrome or Edge.');
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = lang;
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 3;

  recognition.onresult = (event) => {
    const parts: string[] = [];
    let allFinal = true;
    for (let i = 0; i < event.results.length; i++) {
      const result = event.results[i];
      const alternative = result[0];
      if (alternative?.transcript) parts.push(alternative.transcript);
      if (!result.isFinal) allFinal = false;
    }
    onResult(parts.join(' ').trim(), allFinal);
  };

  recognition.onend = onEnd;
  recognition.onerror = (event) => {
    if (event.error === 'aborted' || event.error === 'no-speech') {
      if (event.error === 'no-speech') {
        onError('No speech was detected. Please try speaking a little closer to the microphone.');
      }
      onEnd();
      return;
    }
    const messages: Record<string, string> = {
      'not-allowed': 'Microphone access was denied. Allow microphone access in your browser settings.',
      'service-not-allowed': 'The browser speech service is blocked. Check browser permissions or try Chrome/Edge.',
      'audio-capture': 'No microphone was found. Connect or enable a microphone and try again.',
      network: 'Speech recognition needs an internet connection in this browser. Check your connection and retry.',
      'language-not-supported': `This browser speech service does not support ${lang}. Try another browser or use typing.`,
    };
    onError(messages[event.error] ?? 'Voice recognition failed. Please try again or type your question.');
    onEnd();
  };

  try {
    recognition.start();
  } catch {
    onError('Could not start the microphone. Stop any active recording and try again.');
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // The browser may already have stopped recognition.
      }
    },
  };
}

const URDU_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

function splitByLanguage(text: string, fallback: SpeechLanguage): Array<{ text: string; lang: SpeechLanguage }> {
  const tokens = text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+|[A-Za-z0-9]+|[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FFA-Za-z0-9]+/g) ?? [text];
  const chunks: Array<{ text: string; lang: SpeechLanguage }> = [];
  for (const token of tokens) {
    const lang: SpeechLanguage = URDU_SCRIPT.test(token) ? 'ur-PK' : fallback;
    const last = chunks[chunks.length - 1];
    if (last && last.lang === lang) last.text += token;
    else chunks.push({ text: token, lang });
  }
  return chunks.filter((chunk) => chunk.text.trim().length > 0);
}

function chooseVoice(lang: SpeechLanguage): SpeechSynthesisVoice | undefined {
  const voices = getAvailableVoices();
  const language = lang.split('-')[0].toLowerCase();
  return (
    voices.find((voice) => voice.lang.toLowerCase() === lang.toLowerCase()) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith(`${language}-`)) ??
    voices.find((voice) => voice.lang.toLowerCase() === language)
  );
}

export function hasUrduVoice(): boolean {
  return getAvailableVoices().some((voice) => voice.lang.toLowerCase().startsWith('ur'));
}

/**
 * Speaks Urdu-script segments with an Urdu voice and Latin segments with the
 * selected fallback language. If no Urdu voice is installed, the caller is
 * notified; the browser's default voice is still attempted as a best effort.
 */
export function speak(
  text: string,
  fallbackLang: SpeechLanguage,
  onEnd?: () => void,
  onWarning?: (message: string) => void
): void {
  if (!('speechSynthesis' in window)) {
    onWarning?.('Speech playback is not supported in this browser.');
    return;
  }

  window.speechSynthesis.cancel();
  const chunks = splitByLanguage(text, fallbackLang);
  const needsUrdu = chunks.some((chunk) => chunk.lang === 'ur-PK');
  if (needsUrdu && !hasUrduVoice()) {
    onWarning?.('No Urdu speech voice is installed on this device. Install an Urdu voice in your operating-system language settings for better Urdu pronunciation.');
  }

  let index = 0;
  const speakNext = () => {
    if (index >= chunks.length) {
      onEnd?.();
      return;
    }
    const chunk = chunks[index++];
    const utterance = new SpeechSynthesisUtterance(chunk.text);
    utterance.lang = chunk.lang;
    utterance.rate = 0.92;
    const voice = chooseVoice(chunk.lang);
    if (voice) utterance.voice = voice;
    utterance.onend = speakNext;
    utterance.onerror = (event) => {
      if (event.error !== 'canceled' && event.error !== 'interrupted') {
        onWarning?.(`The ${chunk.lang === 'ur-PK' ? 'Urdu' : 'English'} voice could not play this part. Check the voices installed on your device.`);
      }
      speakNext();
    };
    window.speechSynthesis.speak(utterance);
  };

  // Some browsers populate their voice list asynchronously.
  if (getAvailableVoices().length === 0) {
    const previous = window.speechSynthesis.onvoiceschanged;
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.onvoiceschanged = previous;
      speakNext();
    };
    window.setTimeout(() => {
      if (index === 0) speakNext();
    }, 700);
  } else {
    speakNext();
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}
