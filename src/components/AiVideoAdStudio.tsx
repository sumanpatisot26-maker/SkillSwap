import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  Film,
  Mic,
  MapPin,
  Download,
  Captions,
  Star,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import type { CityLocation, Member, SkillCategory, SkillOffer, SkillSwapState } from '../types/skillswap';
import { CATEGORIES, LOCATIONS } from '../core/skillSwapEngine';
import { buildPromoVideoDeck } from '../core/aiConcierge';
import { MentorAvatar } from './MentorAvatar';
import { isSpeechSynthesisSupported, speakText, stopSpeaking } from '../utils/speech';

interface AiVideoAdStudioProps {
  state: SkillSwapState;
  activeMember: Member;
  selectedLocation: 'All' | CityLocation;
  onSelectLocation: (loc: 'All' | CityLocation) => void;
  onOpenOffer: (offer: SkillOffer) => void;
  onOpenVoice: (prompt?: string) => void;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function AiVideoAdStudio({
  state,
  activeMember,
  selectedLocation,
  onSelectLocation,
  onOpenOffer,
  onOpenVoice,
}: AiVideoAdStudioProps) {
  const [adCategory, setAdCategory] = useState<'All' | SkillCategory>('All');
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [displaySec, setDisplaySec] = useState(0);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const spokenSceneRef = useRef<string | null>(null);
  const sceneElapsedRef = useRef(0);
  const sceneSpeechDoneRef = useRef(true);

  const deck = useMemo(
    () =>
      buildPromoVideoDeck(
        state,
        selectedLocation,
        adCategory,
        activeMember.id
      ),
    [state, selectedLocation, adCategory, activeMember.id]
  );

  const activeScene = deck.scenes[activeSceneIndex] ?? deck.scenes[0];

  const getSceneOffsetSec = useCallback(
    (idx: number) =>
      deck.scenes
        .slice(0, idx)
        .reduce((sum, s) => sum + s.durationSec, 0),
    [deck.scenes]
  );

  // Preload all scene backgrounds & mentor avatars
  useEffect(() => {
    const urls = new Set<string>();
    for (const s of deck.scenes) {
      if (s.backgroundSrc) urls.add(s.backgroundSrc);
      if (s.mentorAvatarSrc) urls.add(s.mentorAvatarSrc);
    }
    urls.forEach((src) => {
      if (imageCacheRef.current.has(src)) return;
      const img = new Image();
      img.src = src;
      imageCacheRef.current.set(src, img);
    });
  }, [deck]);

  // Synchronized AI Voiceover per scene (never truncated mid-sentence)
  useEffect(() => {
    if (!isPlaying || !voiceEnabled) {
      spokenSceneRef.current = null;
      sceneSpeechDoneRef.current = true;
      stopSpeaking();
      return;
    }
    const key = `${deck.targetLocation}-${deck.targetCategory}-${activeScene.id}`;
    if (spokenSceneRef.current === key) return;
    spokenSceneRef.current = key;
    sceneSpeechDoneRef.current = false;
    const ok = speakText(activeScene.narration, {
      rate: 1.0,
      onEnd: () => {
        sceneSpeechDoneRef.current = true;
      },
    });
    if (!ok) {
      sceneSpeechDoneRef.current = true;
    }
  }, [isPlaying, voiceEnabled, activeScene, deck.targetLocation, deck.targetCategory]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  // Direct zero-lag canvas renderer (avoids 60fps React state re-renders)
  const drawFrame = useCallback(
    (sceneProgress: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = 1280;
      const H = 720;

      // 1. Studio base background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, '#100D27');
      bgGrad.addColorStop(0.55, '#241044');
      bgGrad.addColorStop(1, '#150F2E');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // 2. Background photography with smooth Ken Burns zoom/pan
      const bgImg = imageCacheRef.current.get(activeScene.backgroundSrc);
      if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        const scale = 1.04 + sceneProgress * 0.08;
        const drawW = W * scale;
        const drawH = H * scale;
        const offsetX = -((drawW - W) * (0.35 + sceneProgress * 0.3));
        const offsetY = -((drawH - H) * 0.5);
        ctx.save();
        ctx.globalAlpha = 0.62;
        ctx.drawImage(bgImg, offsetX, offsetY, drawW, drawH);
        ctx.restore();
      }

      // 3. Editorial dark purple gradient overlay for high legibility
      const scrim = ctx.createLinearGradient(0, 0, W, H);
      scrim.addColorStop(0, 'rgba(16, 13, 39, 0.92)');
      scrim.addColorStop(0.55, 'rgba(24, 16, 54, 0.72)');
      scrim.addColorStop(1, 'rgba(16, 13, 39, 0.88)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, W, H);

      // 4. Decorative neon purple & cyan studio glow blobs
      const glow1 = ctx.createRadialGradient(220, 140, 10, 220, 140, 360);
      glow1.addColorStop(0, 'rgba(113, 56, 245, 0.38)');
      glow1.addColorStop(1, 'rgba(113, 56, 245, 0)');
      ctx.fillStyle = glow1;
      ctx.fillRect(0, 0, W, H);

      const glow2 = ctx.createRadialGradient(1040, 560, 10, 1040, 560, 340);
      glow2.addColorStop(0, 'rgba(255, 191, 69, 0.22)');
      glow2.addColorStop(1, 'rgba(255, 191, 69, 0)');
      ctx.fillStyle = glow2;
      ctx.fillRect(0, 0, W, H);

      // 5. Top brand bar inside video frame
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      drawRoundedRect(ctx, 56, 44, 290, 44, 22);
      ctx.fill();
      ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = '#FFBF45';
      ctx.fillText('SKILLSWAP · AI PROMO AD', 78, 72);

      ctx.fillStyle = 'rgba(16, 13, 39, 0.85)';
      drawRoundedRect(ctx, W - 290, 44, 234, 44, 22);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 191, 69, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = '700 17px "JetBrains Mono", monospace';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('Roll No: 2601040093', W - 266, 72);

      // 6. Eyebrow Pill
      ctx.fillStyle = activeScene.accentHex;
      drawRoundedRect(ctx, 56, 162, 420, 38, 19);
      ctx.fill();
      ctx.font = '800 16px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = activeScene.accentHex === '#22D3EE' ? '#100D27' : '#FFFFFF';
      ctx.fillText(activeScene.eyebrow.slice(0, 44), 76, 187);

      // 7. Main Kinetic Headline & Subheadline
      const textMaxW = activeScene.mentor ? 680 : 980;
      ctx.font = '800 54px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      const headlineLines = wrapLines(ctx, activeScene.headline, textMaxW, 3);
      headlineLines.forEach((line, idx) => {
        ctx.fillText(line, 56, 266 + idx * 66);
      });

      const subY = 266 + headlineLines.length * 66 + 18;
      ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = '#C4B5FD';
      const subLines = wrapLines(ctx, activeScene.subheadline, textMaxW, 2);
      subLines.forEach((line, idx) => {
        ctx.fillText(line, 56, subY + idx * 36);
      });

      // 8. Metric Badge + CTA pill at bottom left
      const pillY = 534;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      drawRoundedRect(ctx, 56, pillY, 370, 52, 16);
      ctx.fill();
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillStyle = '#FFBF45';
      ctx.fillText(activeScene.badgeText.slice(0, 32), 76, pillY + 33);

      const ctaGrad = ctx.createLinearGradient(446, pillY, 720, pillY + 52);
      ctaGrad.addColorStop(0, '#FFBF45');
      ctaGrad.addColorStop(1, '#F59E0B');
      ctx.fillStyle = ctaGrad;
      drawRoundedRect(ctx, 446, pillY, 310, 52, 16);
      ctx.fill();
      ctx.font = '800 20px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = '#1B0D36';
      ctx.fillText(`${activeScene.ctaLabel.slice(0, 24)} →`, 468, pillY + 33);

      // 9. Spotlight Mentor Portrait Card on Right
      if (activeScene.mentor) {
        const cardX = 830;
        const cardY = 170;
        const cardW = 390;
        const cardH = 420;

        ctx.fillStyle = 'rgba(21, 15, 46, 0.88)';
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 191, 69, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();

        const avatarImg = activeScene.mentorAvatarSrc
          ? imageCacheRef.current.get(activeScene.mentorAvatarSrc)
          : undefined;

        const cx = cardX + cardW / 2;
        const cy = cardY + 135;
        const radius = 84;

        ctx.beginPath();
        ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
        ctx.fillStyle = '#FFBF45';
        ctx.fill();

        if (avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(avatarImg, cx - radius, cy - radius, radius * 2, radius * 2);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fillStyle = '#7138F5';
          ctx.fill();
          ctx.font = '800 44px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.fillText(activeScene.mentor.initials, cx, cy + 16);
          ctx.textAlign = 'left';
        }

        ctx.textAlign = 'center';
        ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(activeScene.mentor.name, cx, cardY + 270);

        ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillStyle = '#C4B5FD';
        ctx.fillText(activeScene.mentor.role.slice(0, 34), cx, cardY + 302);

        ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillStyle = '#22D3EE';
        ctx.fillText(`📍 ${activeScene.mentor.location}`, cx, cardY + 340);

        if (activeScene.featuredOffer) {
          ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.fillStyle = '#FFBF45';
          ctx.fillText(
            `★ ${activeScene.featuredOffer.averageRating.toFixed(1)} · ${activeScene.featuredOffer.creditCost} Credits`,
            cx,
            cardY + 382
          );
        }
        ctx.textAlign = 'left';
      }

      // 10. Scene progress bar across bottom
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(0, H - 8, W, 8);
      const baseOffset = getSceneOffsetSec(activeSceneIndex);
      const totalElapsed = Math.min(
        deck.totalDurationSec,
        baseOffset + sceneProgress * activeScene.durationSec
      );
      const totalProgress = Math.min(1, totalElapsed / deck.totalDurationSec);
      const progGrad = ctx.createLinearGradient(0, 0, W, 0);
      progGrad.addColorStop(0, '#7138F5');
      progGrad.addColorStop(1, '#FFBF45');
      ctx.fillStyle = progGrad;
      ctx.fillRect(0, H - 8, W * totalProgress, 8);
    },
    [activeScene, activeSceneIndex, deck.totalDurationSec, getSceneOffsetSec]
  );

  // Draw initial static frame whenever scene changes while paused
  useEffect(() => {
    if (!isPlaying) {
      drawFrame(Math.min(1, sceneElapsedRef.current / activeScene.durationSec));
    }
  }, [isPlaying, activeScene, drawFrame]);

  // Smooth rAF animation loop — waits for AI Voice sentence completion before transitioning scenes
  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      sceneElapsedRef.current += dt;

      const minDur = activeScene.durationSec;
      const waitSpeech = voiceEnabled && !sceneSpeechDoneRef.current && sceneElapsedRef.current < 16;

      if (!waitSpeech && sceneElapsedRef.current >= minDur) {
        sceneElapsedRef.current = 0;
        const nextIdx = (activeSceneIndex + 1) % deck.scenes.length;
        setActiveSceneIndex(nextIdx);
        setDisplaySec(getSceneOffsetSec(nextIdx));
        return;
      }

      const progress = waitSpeech && sceneElapsedRef.current >= minDur * 0.94
        ? 0.94
        : Math.min(1, sceneElapsedRef.current / minDur);

      drawFrame(progress);

      const currentDisplay = Math.min(
        deck.totalDurationSec,
        Math.floor(getSceneOffsetSec(activeSceneIndex) + Math.min(sceneElapsedRef.current, minDur))
      );
      setDisplaySec((prev) => (prev === currentDisplay ? prev : currentDisplay));

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    isPlaying,
    voiceEnabled,
    activeScene,
    activeSceneIndex,
    deck.scenes.length,
    deck.totalDurationSec,
    getSceneOffsetSec,
    drawFrame,
  ]);

  const jumpToScene = (index: number) => {
    spokenSceneRef.current = null;
    sceneElapsedRef.current = 0;
    setActiveSceneIndex(index);
    setDisplaySec(getSceneOffsetSec(index));
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      stopSpeaking();
      spokenSceneRef.current = null;
    } else {
      setIsPlaying(true);
    }
  };

  const handleDownloadClip = () => {
    const canvas = canvasRef.current as (HTMLCanvasElement & { captureStream?: (fps: number) => MediaStream }) | null;
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setExportStatus('Video export is unavailable in this browser — live playback works above.');
      return;
    }
    try {
      setExportStatus('Recording 6s preview clip...');
      spokenSceneRef.current = null;
      sceneElapsedRef.current = 0;
      setActiveSceneIndex(0);
      setDisplaySec(0);
      setIsPlaying(true);
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `skillswap-ai-ad-${selectedLocation.toLowerCase().replace(/\s+/g, '-')}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setExportStatus('AI Ad video clip downloaded (.webm).');
      };
      recorder.start();
      window.setTimeout(() => {
        if (recorder.state === 'recording') recorder.stop();
      }, 6000);
    } catch {
      setExportStatus('Unable to export video clip in this browser environment.');
    }
  };

  return (
    <section
      aria-label="AI Video Advertisement & Best Mentor Spotlight"
      className="rounded-3xl border border-[#FFBF45]/45 dark:border-[#7138F5]/40 bg-[#251345]/92 dark:bg-[#191236] backdrop-blur-md p-4 sm:p-6 shadow-xl space-y-5 text-white"
    >
      {/* Header + Ad Customizer Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1A0D33] dark:bg-gradient-to-r dark:from-[#7138F5]/15 dark:to-[#22D3EE]/15 border border-[#FFBF45]/55 dark:border-[#7138F5]/30 px-3 py-1 text-[11px] font-extrabold text-[#FFBF45] dark:text-[#22D3EE]">
            <Film className="h-3.5 w-3.5" />
            AI Video Ad &amp; Voice Commercial Studio
          </span>
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-white mt-1.5">
            Watch Personalized AI Mentor Ad{' '}
            {selectedLocation === 'All' ? '' : `for ${selectedLocation}`}
          </h2>
          <p className="text-xs text-[#E5DAFF] dark:text-[#C4B5FD]/80">
            Dynamically generates a narrated 24s startup promo video starring the highest-rated mentors matching your selected city &amp; skill.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <MapPin className="h-3.5 w-3.5 text-[#FFBF45] dark:text-[#22D3EE] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="ad-city-select" className="sr-only">
              Select City for AI Video Ad
            </label>
            <select
              id="ad-city-select"
              value={selectedLocation}
              onChange={(e) => {
                onSelectLocation(e.target.value as 'All' | CityLocation);
                spokenSceneRef.current = null;
                sceneElapsedRef.current = 0;
                setActiveSceneIndex(0);
                setDisplaySec(0);
              }}
              className="rounded-xl border border-[#C4B5FD]/35 dark:border-[#241044] bg-[#361E63] dark:bg-[#100D27] pl-8 pr-3 py-2 text-xs font-bold text-white focus:border-[#FFBF45] dark:focus:border-[#7138F5] focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-[#251345] dark:bg-[#100D27]">All Cities</option>
              {LOCATIONS.map((city) => (
                <option key={city} value={city} className="bg-[#251345] dark:bg-[#100D27]">
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ad-category-select" className="sr-only">
              Select Category for AI Video Ad
            </label>
            <select
              id="ad-category-select"
              value={adCategory}
              onChange={(e) => {
                setAdCategory(e.target.value as 'All' | SkillCategory);
                spokenSceneRef.current = null;
                sceneElapsedRef.current = 0;
                setActiveSceneIndex(0);
                setDisplaySec(0);
              }}
              className="rounded-xl border border-[#C4B5FD]/35 dark:border-[#241044] bg-[#361E63] dark:bg-[#100D27] px-3 py-2 text-xs font-bold text-white focus:border-[#FFBF45] dark:focus:border-[#7138F5] focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-[#251345] dark:bg-[#100D27]">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-[#251345] dark:bg-[#100D27]">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenVoice(
                selectedLocation === 'All'
                  ? 'Find the best top-rated mentor'
                  : `Find the best mentor in ${selectedLocation}`
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] dark:from-[#7138F5] dark:to-[#22D3EE] dark:text-white px-3.5 py-2 text-xs font-extrabold shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Mic className="h-3.5 w-3.5" />
            <span>Ask AI Voice</span>
          </button>
        </div>
      </div>

      {/* Main 12-Col Layout: Video Canvas Left (7 cols) + Storyboard & Featured Conversion Cards Right (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 space-y-3 min-w-0">
          <div className="relative rounded-2xl overflow-hidden border border-violet-300/60 dark:border-[#7138F5]/50 bg-[#100D27] shadow-xl">
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              onClick={handleTogglePlay}
              className="w-full aspect-video block cursor-pointer"
            />

            {/* Closed Caption Overlay (sm+ inside video frame) */}
            {captionsEnabled && (
              <div className="pointer-events-none hidden sm:flex absolute bottom-12 left-3 right-3 justify-center">
                <p className="rounded-xl bg-[#100D27]/85 border border-white/15 px-3 py-1.5 text-xs font-medium text-white text-center max-w-xl shadow-lg">
                  {activeScene.narration}
                </p>
              </div>
            )}

            {/* Center Play Overlay when paused */}
            {!isPlaying && (
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label="Play AI Video Advertisement"
                className="absolute inset-0 flex items-center justify-center bg-[#100D27]/25 hover:bg-[#100D27]/15 transition-colors cursor-pointer group"
              >
                <span className="h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-gradient-to-r from-[#7138F5] to-[#22D3EE] text-white flex items-center justify-center shadow-2xl shadow-[#7138F5]/50 group-hover:scale-105 transition-transform">
                  <Play className="h-6 w-6 sm:h-7 sm:w-7 fill-white ml-0.5" />
                </span>
              </button>
            )}
          </div>

          {/* Mobile Subtitle Strip below video so video frame stays unobstructed */}
          {captionsEnabled && (
            <div className="sm:hidden rounded-xl bg-[#100D27] border border-[#7138F5]/40 px-3 py-2 text-[11px] font-medium text-[#C4B5FD] leading-relaxed">
              {activeScene.narration}
            </div>
          )}

          {/* Player Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C4B5FD]/30 dark:border-[#241044] bg-[#361E63]/85 dark:bg-[#100D27] px-3 py-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFBF45] text-[#1B0D36] hover:brightness-105 dark:bg-[#7138F5] dark:hover:bg-[#5f2ce0] dark:text-white px-3 py-1.5 text-xs font-extrabold cursor-pointer"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Play Ad'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  spokenSceneRef.current = null;
                  sceneElapsedRef.current = 0;
                  setActiveSceneIndex(0);
                  setDisplaySec(0);
                  setIsPlaying(true);
                }}
                aria-label="Restart Video Ad"
                className="rounded-xl border border-[#C4B5FD]/35 dark:border-[#241044] bg-[#1A0D33] dark:bg-[#191236] p-1.5 text-[#E5DAFF] dark:text-[#C4B5FD] hover:border-[#FFBF45] dark:hover:border-[#7138F5] cursor-pointer"
                title="Restart Ad"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <span className="font-mono text-[11px] font-bold text-[#FFBF45] dark:text-[#22D3EE] px-1.5 tabular-nums">
                00:{String(displaySec).padStart(2, '0')} / 00:{deck.totalDurationSec}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {isSpeechSynthesisSupported() && (
                <button
                  type="button"
                  onClick={() => setVoiceEnabled((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
                    voiceEnabled
                      ? 'border-[#FFBF45]/50 dark:border-[#7138F5]/40 bg-[#1A0D33] dark:bg-[#191236] text-[#FFBF45] dark:text-[#22D3EE]'
                      : 'border-white/15 dark:border-[#241044] text-white/50 dark:text-slate-400'
                  }`}
                >
                  {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  <span>{voiceEnabled ? 'AI Voice On' : 'Muted'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setCaptionsEnabled((c) => !c)}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
                  captionsEnabled
                    ? 'border-[#FFBF45]/50 dark:border-[#7138F5]/40 bg-[#1A0D33] dark:bg-[#191236] text-[#FFBF45] dark:text-[#22D3EE]'
                    : 'border-white/15 dark:border-[#241044] text-white/50 dark:text-slate-400'
                }`}
              >
                <Captions className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Captions</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadClip}
                className="inline-flex items-center gap-1 rounded-xl border border-[#C4B5FD]/35 dark:border-[#241044] bg-[#1A0D33] dark:bg-[#191236] px-2.5 py-1.5 text-[11px] font-bold text-white hover:border-[#FFBF45] dark:hover:border-[#7138F5] cursor-pointer"
                title="Record & download 6s promo clip"
              >
                <Download className="h-3.5 w-3.5 text-[#FFBF45] dark:text-[#22D3EE]" />
                <span className="hidden sm:inline">Save Clip</span>
              </button>
            </div>
          </div>

          {exportStatus && (
            <p className="text-[11px] font-semibold text-[#FFBF45] dark:text-[#22D3EE] px-1">
              {exportStatus}
            </p>
          )}
        </div>

        {/* Right Column: Storyboard Chapters + Book Featured Mentor */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 min-w-0">
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#E5DAFF]/75 dark:text-[#C4B5FD]/60">
              AI Ad Storyboard Scenes
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
              {deck.scenes.map((scene) => {
                const isActive = scene.id === activeScene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => jumpToScene(scene.index)}
                    className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#FFBF45] dark:border-[#7138F5] bg-[#361E63] dark:bg-[#241044] shadow-xs'
                        : 'border-[#C4B5FD]/25 dark:border-[#241044] bg-[#1A0D33]/75 dark:bg-[#100D27]/60 hover:border-[#FFBF45]/60 dark:hover:border-[#7138F5]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] font-extrabold text-[#FFBF45] dark:text-[#22D3EE]">
                        0{scene.index + 1} · {scene.durationSec}s
                      </span>
                      {isActive && <Sparkles className="h-3 w-3 text-[#FFBF45] dark:text-[#22D3EE]" />}
                    </div>
                    <p className="text-xs font-bold text-white truncate mt-1">
                      {scene.headline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#E5DAFF]/75 dark:text-[#C4B5FD]/60">
              Featured in This Ad — Book Directly
            </p>
            {deck.featuredMatches.map((match, idx) => (
              <div
                key={match.offer.id}
                className="rounded-2xl border border-[#FFBF45]/45 dark:border-[#7138F5]/35 bg-[#EFE9FC]/95 dark:bg-gradient-to-r dark:from-[#241044]/60 dark:to-[#100D27] p-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MentorAvatar
                    member={match.mentor}
                    sizeClass="h-10 w-10"
                    ringClass="ring-2 ring-[#FFBF45] dark:ring-[#7138F5]/40"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded bg-[#28154C] dark:bg-[#7138F5]/15 px-1.5 py-0.5 text-[10px] font-extrabold text-[#FFBF45] dark:text-[#22D3EE] whitespace-nowrap shrink-0">
                        #{idx + 1} Spot
                      </span>
                      <span className="text-xs font-extrabold text-[#1F0F3D] dark:text-white truncate">
                        {match.mentor.name}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#4B3278] dark:text-[#C4B5FD] truncate">
                      {match.offer.title}
                    </p>
                    <p className="text-[11px] font-mono text-amber-700 dark:text-amber-300 flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                        {match.offer.averageRating.toFixed(1)}
                      </span>
                      <span className="text-[#5A4288] dark:text-[#C4B5FD]/75">
                        {match.mentor.location} · {match.offer.creditCost} cr
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    stopSpeaking();
                    onOpenOffer(match.offer);
                  }}
                  className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] hover:brightness-105 dark:from-[#7138F5] dark:to-[#9333EA] dark:hover:from-[#5f2ce0] dark:hover:to-[#7e22ce] px-3 py-2 text-[11px] font-extrabold dark:text-white cursor-pointer"
                >
                  <span>Book</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
