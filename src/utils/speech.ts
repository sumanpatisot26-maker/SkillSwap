export interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: {
        transcript: string;
      };
    };
  };
}

export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export function createSpeechRecognition(): SpeechRecognitionLike | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Ctor) return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

// Keep strong references to active utterances so Chromium/WebKit GC never
// collects them mid-sentence (which causes abrupt stops like cutting after 1 word).
const activeUtterances = new Set<SpeechSynthesisUtterance>();
let speechSessionSeq = 0;
let pendingSpeakTimer: number | null = null;
let keepAliveTimer: number | null = null;

function clearTimers(): void {
  if (pendingSpeakTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (keepAliveTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }
}

export function stopSpeaking(): void {
  speechSessionSeq += 1;
  clearTimers();
  activeUtterances.clear();
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech errors
  }
}

export function pickPreferredVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    // Prefer reliable local OS/natural English voices (localService avoids network TTS lag)
    return (
      voices.find((v) => v.lang === 'en-IN' && v.localService) ||
      voices.find((v) => v.lang === 'en-IN') ||
      voices.find(
        (v) =>
          v.localService &&
          /samantha|karen|daniel|rishi|veena|lekha|natural|aria/i.test(v.name) &&
          v.lang.startsWith('en')
      ) ||
      voices.find((v) => v.localService && v.lang.startsWith('en')) ||
      voices.find((v) => v.lang.startsWith('en')) ||
      voices[0]
    );
  } catch {
    return null;
  }
}

/**
 * Normalizes punctuation and splits narration into concise complete-sentence chunks
 * so multi-word names and long phrases always finish speaking without browser timeouts.
 */
export function splitIntoSpeechChunks(rawText: string): string[] {
  const normalized = rawText
    .replace(/\s*&\s*/g, ' and ')
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s*·\s*/g, ', ')
    .replace(/(\d+)\s*cr\b/gi, '$1 credits')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return [];

  // Split at sentence endings (. ! ?) while keeping decimal numbers like 4.9 intact
  const parts = normalized
    .split(/(?<!\d)(?<=[.!?])\s+(?=[A-Z0-9])/g)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const part of parts) {
    if (part.length <= 150) {
      chunks.push(part);
      continue;
    }
    // Split overly long sentence on commas/colons without splitting names
    const subParts = part.split(/(?<=[,;:])\s+/g);
    let buf = '';
    for (const sub of subParts) {
      if (buf && buf.length + sub.length + 1 > 140) {
        chunks.push(buf.trim());
        buf = sub;
      } else {
        buf = buf ? `${buf} ${sub}` : sub;
      }
    }
    if (buf.trim()) chunks.push(buf.trim());
  }

  return chunks;
}

export function speakText(
  text: string,
  options?: {
    rate?: number;
    pitch?: number;
    onStart?: () => void;
    onEnd?: () => void;
  }
): boolean {
  const chunks = splitIntoSpeechChunks(text);
  if (!isSpeechSynthesisSupported() || chunks.length === 0) {
    options?.onEnd?.();
    return false;
  }

  const sessionId = ++speechSessionSeq;
  clearTimers();
  activeUtterances.clear();

  let wasActive = false;
  try {
    wasActive =
      window.speechSynthesis.speaking || window.speechSynthesis.pending;
    if (wasActive) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore cancel errors
  }

  const startQueue = () => {
    if (sessionId !== speechSessionSeq) return;

    const voice = pickPreferredVoice();
    let idx = 0;
    let started = false;

    // Periodic Chrome keep-alive while speech synthesis is active
    keepAliveTimer = window.setInterval(() => {
      if (sessionId !== speechSessionSeq) {
        clearTimers();
        return;
      }
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch {
        // Ignore resume errors
      }
    }, 4500);

    const speakNext = () => {
      if (sessionId !== speechSessionSeq) return;
      if (idx >= chunks.length) {
        clearTimers();
        options?.onEnd?.();
        return;
      }

      const chunkText = chunks[idx];
      idx += 1;

      const utterance = new SpeechSynthesisUtterance(chunkText);
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang || 'en-IN';
      utterance.rate = options?.rate ?? 1.0;
      utterance.pitch = options?.pitch ?? 1.0;

      activeUtterances.add(utterance);

      let settled = false;
      const finishChunk = () => {
        if (settled) return;
        settled = true;
        activeUtterances.delete(utterance);
        if (sessionId !== speechSessionSeq) return;
        speakNext();
      };

      utterance.onstart = () => {
        if (sessionId !== speechSessionSeq) return;
        if (!started) {
          started = true;
          options?.onStart?.();
        }
      };
      utterance.onend = finishChunk;
      utterance.onerror = finishChunk;

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        finishChunk();
      }
    };

    speakNext();
  };

  // Give macOS/Chromium TTS engine 70ms to flush cancel() before queueing fresh speech
  if (wasActive) {
    pendingSpeakTimer = window.setTimeout(startQueue, 70);
  } else {
    pendingSpeakTimer = window.setTimeout(startQueue, 15);
  }

  return true;
}
