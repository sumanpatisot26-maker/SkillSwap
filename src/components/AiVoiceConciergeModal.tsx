import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  X,
  Send,
  Star,
  MapPin,
  Clock,
  Coins,
  ArrowRight,
  Film,
} from 'lucide-react';
import type { CityLocation, Member, SkillOffer, SkillSwapState } from '../types/skillswap';
import { recommendBestOffers } from '../core/aiConcierge';
import { MentorAvatar } from './MentorAvatar';
import {
  createSpeechRecognition,
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
  type SpeechRecognitionLike,
} from '../utils/speech';

interface AiVoiceConciergeModalProps {
  isOpen: boolean;
  state: SkillSwapState;
  activeMember: Member;
  activeBalance: number;
  selectedLocation: 'All' | CityLocation;
  initialPrompt?: string;
  onClose: () => void;
  onBookOffer: (offer: SkillOffer) => void;
  onPlayCityAd?: (city: 'All' | CityLocation) => void;
}

const VOICE_QUICK_PROMPTS = [
  'Best mentor in Pune right now',
  'Top rated AI or Python mentor in Chennai',
  'Best Design or UI mentor in Mumbai',
  'Affordable React mentor under 4 credits',
  'Best Music or Guitar teacher',
];

export function AiVoiceConciergeModal({
  isOpen,
  state,
  activeMember,
  activeBalance,
  selectedLocation,
  initialPrompt = '',
  onClose,
  onBookOffer,
  onPlayCityAd,
}: AiVoiceConciergeModalProps) {
  const [query, setQuery] = useState(initialPrompt);
  const [submittedQuery, setSubmittedQuery] = useState<string>('');
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const spokenOnceRef = useRef<string | null>(null);

  const defaultQuery =
    initialPrompt ||
    (selectedLocation === 'All'
      ? 'Find the best top-rated mentor for me'
      : `Find the best mentor in ${selectedLocation}`);

  const effectiveQuery = submittedQuery || defaultQuery;

  useEffect(() => {
    if (!isOpen) {
      stopSpeaking();
      recognitionRef.current?.abort();
      spokenOnceRef.current = null;
      setListening(false);
      setSpeaking(false);
      setSubmittedQuery('');
      return;
    }
    setQuery(initialPrompt);
    setSubmittedQuery(initialPrompt);
    setMicNote(null);
  }, [isOpen, initialPrompt]);

  const result = useMemo(
    () =>
      recommendBestOffers(
        state,
        activeMember.id,
        effectiveQuery,
        selectedLocation
      ),
    [state, activeMember.id, effectiveQuery, selectedLocation]
  );

  useEffect(() => {
    if (!isOpen || voiceMuted) {
      spokenOnceRef.current = null;
      return;
    }
    if (spokenOnceRef.current === result.spokenReply) return;
    spokenOnceRef.current = result.spokenReply;
    const ok = speakText(result.spokenReply, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
    if (!ok) setSpeaking(false);
  }, [isOpen, voiceMuted, result.spokenReply]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeaking();
        recognitionRef.current?.abort();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleMicListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    stopSpeaking();
    setSpeaking(false);
    setMicNote(null);

    const rec = createSpeechRecognition();
    if (!rec) {
      setMicNote(
        'Voice microphone is not supported in this browser — type a question or tap a prompt chip below, and AI Voice will speak back!'
      );
      return;
    }

    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.continuous = false;

    rec.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0]?.transcript ?? '';
      }
      const clean = transcript.trim();
      setQuery(clean);
      const last = event.results[event.results.length - 1];
      if (last?.isFinal && clean) {
        setSubmittedQuery(clean);
      }
    };

    rec.onerror = (event) => {
      setListening(false);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicNote('Microphone permission denied — use any quick prompt chip or type below.');
      } else {
        setMicNote('Could not capture audio. Please try speaking again or type your request.');
      }
    };

    rec.onend = () => {
      setListening(false);
    };

    try {
      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      setMicNote('Unable to start microphone input right now. Type or tap a prompt instead.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSubmittedQuery(query.trim());
  };

  const handleReplayVoice = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    spokenOnceRef.current = result.spokenReply;
    setVoiceMuted(false);
    speakText(result.spokenReply, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#100D27]/75 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-voice-title"
    >
      <div className="w-full max-w-2xl rounded-3xl border border-[#FFBF45]/55 dark:border-[#7138F5]/50 bg-[#EFE9FC] dark:bg-[#150F2E] shadow-2xl overflow-hidden my-auto">
        {/* Top Studio Bar */}
        <div className="bg-gradient-to-r from-[#1B0D36] via-[#2C1654] to-[#4A2585] dark:from-[#100D27] dark:via-[#241044] dark:to-[#7138F5] px-4 sm:px-6 py-4 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative h-10 w-10 rounded-2xl bg-white/10 border border-[#FFBF45]/50 dark:border-white/20 flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5 text-[#FFBF45] dark:text-[#22D3EE]" />
              {(listening || speaking) && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22D3EE] opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-[#22D3EE]" />
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h2
                id="ai-voice-title"
                className="font-display text-base sm:text-lg font-extrabold leading-tight truncate"
              >
                SkillSwap AI Voice Mentor Concierge
              </h2>
              <p className="text-[11px] sm:text-xs text-[#C4B5FD] truncate">
                Speak or type your learning goal — AI ranks &amp; speaks the best matches
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (!voiceMuted) {
                  stopSpeaking();
                  setSpeaking(false);
                }
                setVoiceMuted((m) => !m);
              }}
              aria-label={voiceMuted ? 'Unmute AI Voice' : 'Mute AI Voice'}
              className="rounded-xl bg-white/10 hover:bg-white/20 p-2 text-white transition-colors cursor-pointer"
              title={voiceMuted ? 'Unmute AI Voice' : 'Mute AI Voice'}
            >
              {voiceMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#22D3EE]" />}
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                recognitionRef.current?.abort();
                onClose();
              }}
              aria-label="Close AI Voice Concierge"
              className="rounded-xl bg-white/10 hover:bg-white/20 p-2 text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Voice Control + Input Bar */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={toggleMicListening}
                className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold transition-all cursor-pointer shrink-0 ${
                  listening
                    ? 'bg-rose-600 text-white shadow-lg shadow-rose-500/30 animate-pulse'
                    : 'bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] dark:from-[#7138F5] dark:to-[#9333EA] dark:hover:from-[#5f2ce0] dark:hover:to-[#7e22ce] dark:text-white shadow-md shadow-[#FFBF45]/25 dark:shadow-[#7138F5]/25'
                }`}
              >
                {listening ? (
                  <>
                    <MicOff className="h-4 w-4" />
                    <span>Listening... Tap Stop</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 text-[#1B0D36] dark:text-[#22D3EE]" />
                    <span>Speak to AI</span>
                  </>
                )}
              </button>

              <div className="flex-1 flex items-center gap-2 min-w-0">
                <label htmlFor="ai-voice-query-input" className="sr-only">
                  Ask AI Voice for the best mentor
                </label>
                <input
                  id="ai-voice-query-input"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. Find the best AI mentor in Chennai under 4 credits..."
                  className="min-w-0 flex-1 rounded-2xl border border-violet-200 dark:border-[#241044] bg-violet-50/50 dark:bg-[#100D27] px-3.5 py-2.5 text-xs sm:text-sm text-[#100D27] dark:text-white placeholder:text-slate-400 focus:border-[#7138F5] focus:outline-none focus:ring-2 focus:ring-[#7138F5]/20"
                />
                <button
                  type="submit"
                  aria-label="Ask AI Advisor"
                  className="rounded-2xl bg-[#100D27] dark:bg-[#22D3EE] hover:opacity-90 px-3.5 py-2.5 text-xs font-bold text-white dark:text-[#100D27] cursor-pointer shrink-0 inline-flex items-center gap-1.5"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Find Best</span>
                </button>
              </div>
            </div>

            {micNote && (
              <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-xl px-3 py-2">
                {micNote}
              </p>
            )}

            {/* Quick Voice-Style Prompt Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-400 dark:text-[#C4B5FD]/60 mr-1">
                Try asking:
              </span>
              {VOICE_QUICK_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setQuery(chip);
                    setSubmittedQuery(chip);
                  }}
                  className="rounded-full border border-violet-200 dark:border-[#7138F5]/40 bg-violet-50/70 dark:bg-[#241044]/70 hover:border-[#7138F5] px-2.5 py-1 text-[11px] font-semibold text-[#241044] dark:text-[#C4B5FD] transition-colors cursor-pointer"
                >
                  “{chip}”
                </button>
              ))}
            </div>
          </form>

          {/* AI Spoken Response Bubble */}
          <div className="rounded-2xl border border-violet-200 dark:border-[#7138F5]/40 bg-gradient-to-br from-violet-50 via-white to-cyan-50/60 dark:from-[#241044]/70 dark:via-[#191236] dark:to-[#100D27] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7138F5] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  AI Voice Reply
                </span>
                {speaking && (
                  <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
                    <span className="w-1 h-2 bg-[#22D3EE] rounded-full animate-bounce" />
                    <span className="w-1 h-3.5 bg-[#7138F5] rounded-full animate-bounce [animation-delay:120ms]" />
                    <span className="w-1 h-2.5 bg-[#22D3EE] rounded-full animate-bounce [animation-delay:240ms]" />
                    <span className="w-1 h-3 bg-[#9333EA] rounded-full animate-bounce [animation-delay:80ms]" />
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {isSpeechSynthesisSupported() && (
                  <button
                    type="button"
                    onClick={handleReplayVoice}
                    className="inline-flex items-center gap-1 rounded-lg bg-white dark:bg-[#241044] border border-violet-200 dark:border-[#7138F5]/40 px-2.5 py-1 text-[11px] font-bold text-[#7138F5] dark:text-[#22D3EE] hover:border-[#7138F5] cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{speaking ? 'Stop Voice' : 'Play AI Voice'}</span>
                  </button>
                )}
                {onPlayCityAd && (
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      onClose();
                      onPlayCityAd(result.detectedCity);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#100D27] dark:bg-[#22D3EE]/15 border border-[#22D3EE]/40 px-2.5 py-1 text-[11px] font-bold text-[#22D3EE] hover:opacity-90 cursor-pointer"
                  >
                    <Film className="h-3.5 w-3.5" />
                    <span>Watch Video Ad</span>
                  </button>
                )}
              </div>
            </div>

            <p className="text-xs sm:text-sm font-medium text-[#100D27] dark:text-white leading-relaxed">
              {result.spokenReply}
            </p>
          </div>

          {/* Ranked Best Mentor Matches */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#100D27] dark:text-white">
                Top AI Recommended Mentors ({result.matches.length})
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-[#C4B5FD]">
                Wallet: {activeBalance} cr · City: {result.detectedCity}
              </span>
            </div>

            {result.matches.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-violet-200 dark:border-[#241044] p-6 text-center text-xs text-slate-500 dark:text-[#C4B5FD]">
                No open sessions match right now. Try asking for “All areas” or another skill category.
              </div>
            ) : (
              <div className="space-y-2.5">
                {result.matches.map((match, idx) => (
                  <div
                    key={match.offer.id}
                    className={`rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                      idx === 0
                        ? 'border-[#7138F5]/60 bg-violet-50/70 dark:bg-[#241044]/70 shadow-sm'
                        : 'border-slate-200 dark:border-[#241044] bg-white dark:bg-[#191236]'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <MentorAvatar
                        member={match.mentor}
                        sizeClass="h-11 w-11"
                        ringClass="ring-2 ring-[#7138F5]/40"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {idx === 0 && (
                            <span className="rounded-md bg-gradient-to-r from-[#7138F5] to-[#22D3EE] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                              #1 AI Best Pick
                            </span>
                          )}
                          <span className="text-xs font-extrabold text-[#100D27] dark:text-white">
                            {match.mentor.name}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[11px] text-slate-500 dark:text-[#C4B5FD]">
                            <MapPin className="h-3 w-3 text-[#7138F5] dark:text-[#22D3EE]" />
                            {match.mentor.location}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm font-bold text-[#241044] dark:text-[#22D3EE] truncate">
                          {match.offer.title}
                        </p>

                        <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-600 dark:text-[#C4B5FD]/80">
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-600 dark:text-amber-300">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {match.offer.averageRating.toFixed(1)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {match.offer.duration}m
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-[#7138F5] dark:text-[#22D3EE]">
                            <Coins className="h-3 w-3" />
                            {match.offer.creditCost} cr
                          </span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            {match.openSlots} open
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        onClose();
                        onBookOffer(match.offer);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7138F5] to-[#9333EA] hover:from-[#5f2ce0] hover:to-[#7e22ce] px-3.5 py-2 text-xs font-bold text-white shadow-sm cursor-pointer shrink-0"
                    >
                      <span>Book Match</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
