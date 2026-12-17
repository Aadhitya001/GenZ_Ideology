import React, { useEffect, useRef, useState } from 'react';
import GzLogo from './GzLogo';

const INPUT_NODES = [
  {
    icon: '★',
    title: 'Raw Idea',
    desc: 'Startup spark or core problem',
    telemetry: 'Structuring problem scope & innovation novelty'
  },
  {
    icon: '✎',
    title: 'Rough Sketch',
    desc: 'Wireframes & visual concepts',
    telemetry: 'Translating wireframes into editorial UI layouts'
  },
  {
    icon: '{ }',
    title: '{ } Logic & Code',
    desc: 'Algorithms & system design',
    telemetry: 'Compiling scalable APIs, schemas & model pipelines'
  },
  {
    icon: '➤',
    title: 'Career Goals',
    desc: 'Industry readiness roadmap',
    telemetry: 'Mapping curated internships & skill cohorts'
  },
  {
    icon: '?',
    title: '? Viva Doubts',
    desc: 'Review Q&A & IEEE defense',
    telemetry: 'Preparing IEEE manuscript & mock review defense'
  }
];

const OUTPUT_PODS = [
  { code: '01', title: 'Web Solutions', desc: 'Luxury responsive sites & web portals', target: '#services' },
  { code: '02', title: 'Student Projects', desc: 'Final-year builds, source & live demo', target: '#services' },
  { code: '03', title: 'Intern & Courses', desc: 'Mentored tracks & QR certificates', target: '#intern-courses' },
  { code: '04', title: 'Docs & Viva Demo', desc: 'IEEE papers & 1-on-1 defense prep', target: '#services' }
];

export default function CreationEngine() {
  const sectionRef = useRef(null);
  const isInViewRef = useRef(false);
  const [isInView, setIsInView] = useState(false);
  const [stage, setStage] = useState(1); // 1: Inputs (0%), 2: Synthesize Core (0->100), 3: Fill Pods (0->100)
  const [autoPlay, setAutoPlay] = useState(true);
  const [selectedInput, setSelectedInput] = useState(0);
  const [coreLevel, setCoreLevel] = useState(0);
  const [podLevel, setPodLevel] = useState(0);

  // Trigger Auto-Play only when section scrolls into viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      isInViewRef.current = true;
      setIsInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isInViewRef.current = entry.isIntersecting;
          setIsInView(entry.isIntersecting);
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Kick off Stage 1 -> Stage 2 when section enters viewport with Auto-Play ON
  useEffect(() => {
    if (stage !== 1 || !autoPlay || !isInView) return undefined;
    const timer = setTimeout(() => setStage(2), 900);
    return () => clearTimeout(timer);
  }, [stage, autoPlay, isInView]);

  // Smooth continuous 0 -> 100% water-level animation engine
  useEffect(() => {
    let rafId = 0;
    let holdTimer = null;
    const startTime = performance.now();

    if (stage === 1) {
      setCoreLevel(0);
      setPodLevel(0);
      return undefined;
    }

    if (stage === 2) {
      setPodLevel(0);
      const duration = 4000;
      const tick = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        // Smooth ease-in-out 0 -> 100
        const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        const pct = Math.round(eased * 100);
        setCoreLevel(pct);

        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else if (autoPlay) {
          holdTimer = setTimeout(() => setStage(3), 450);
        }
      };
      rafId = requestAnimationFrame(tick);
      return () => {
        cancelAnimationFrame(rafId);
        clearTimeout(holdTimer);
      };
    }

    // Stage 3: Core stays energized while Output Pods fill smoothly 0% -> 100%
    setCoreLevel(100);
    const duration = 2400;
    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const pct = Math.round(eased * 100);
      setPodLevel(pct);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else if (autoPlay) {
        holdTimer = setTimeout(() => setStage(1), 2200);
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(holdTimer);
    };
  }, [stage, autoPlay]);

  const handleStageSelect = (nextStage) => {
    setAutoPlay(false);
    setStage(nextStage);
  };

  const handleManualScrub = (val) => {
    setAutoPlay(false);
    const num = Number(val);
    setStage(num === 0 ? 1 : 3);
    setCoreLevel(num === 0 ? 0 : Math.min(100, Math.max(35, num)));
    setPodLevel(num);
  };

  const coreStatus =
    stage === 1
      ? 'Stage 01 · Chamber Empty (0%) — Ready'
      : stage === 2
      ? `Stage 02 · Filling Reactor (${coreLevel}%)`
      : `Stage 03 · Output Pods Filling (${podLevel}%)`;

  return (
    <section ref={sectionRef} id="creation-engine" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <span className="text-xs uppercase tracking-[0.28em] text-cyanAurora font-semibold">
            Interactive Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold silver-foil-text mt-2">
            The GenZ Creation Engine
          </h2>
        </div>
        <p className="text-sm sm:text-base text-silverDim max-w-md">
          Watch water levels rise smoothly from 0% to 100% as raw ideas synthesize through our core into ready deliverables.
        </p>
      </div>

      {/* Unified Obsidian Blueprint Console */}
      <div className="holo-card-static floating-card-a rounded-3xl border border-cyanAurora/20 overflow-hidden relative bg-dot-matrix shadow-[0_30px_90px_rgba(0,0,0,0.72),0_0_45px_rgba(56,232,255,0.12)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_45%_55%,rgba(0,114,255,0.16),transparent_60%)] pointer-events-none" />

        {/* Sleek Top Console Bar */}
        <div className="relative z-20 px-5 sm:px-8 py-4 border-b border-white/[0.08] bg-obsidian/80 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-cyanAurora shadow-[0_0_10px_#38e8ff] animate-pulse" />
            <span className="text-xs uppercase tracking-[0.24em] text-silverMid font-bold">
              GZ Synthesis Console
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { num: 1, label: '01 · Reset (0%)' },
              { num: 2, label: '02 · Synthesize' },
              { num: 3, label: '03 · Fill 0→100%' }
            ].map((btn) => (
              <button
                key={btn.num}
                onClick={() => handleStageSelect(btn.num)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition ${
                  stage === btn.num
                    ? 'btn-aurora'
                    : 'bg-white/[0.04] border border-white/10 text-silverMid hover:text-white hover:border-cyanAurora/50'
                }`}
              >
                {btn.label}
              </button>
            ))}

            <button
              onClick={() => setAutoPlay((v) => !v)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold border transition flex items-center gap-1.5 ${
                autoPlay
                  ? 'border-cyanAurora/60 bg-cyanAurora/15 text-cyanAurora'
                  : 'border-white/15 bg-white/[0.04] text-silverDim hover:text-white'
              }`}
            >
              {autoPlay && <span className="w-1.5 h-1.5 rounded-full bg-cyanAurora animate-ping" />}
              <span>Auto-Play: {autoPlay ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Main 3-Zone Synthesis Canvas */}
        <div className="relative p-6 sm:p-8 lg:p-10">
          {/* Desktop Fiber-Optic SVG Conduit Layer */}
          <svg
            className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none z-0"
            viewBox="0 0 1200 460"
            preserveAspectRatio="none"
            fill="none"
          >
            {[82, 156, 230, 304, 378].map((y, idx) => {
              const active = stage === 1 || selectedInput === idx;
              return (
                <path
                  key={`in-${y}`}
                  d={`M 290 ${y} C 400 ${y}, 410 230, 505 230`}
                  stroke={active ? '#38e8ff' : '#334155'}
                  strokeOpacity={stage === 1 ? (selectedInput === idx ? 0.95 : 0.55) : 0.25}
                  strokeWidth={selectedInput === idx && stage === 1 ? 2.4 : 1.4}
                  className={stage === 1 ? 'energy-beam-active' : ''}
                />
              );
            })}

            {[
              'M 640 230 C 710 230, 715 135, 775 135',
              'M 640 230 C 710 230, 715 325, 775 325',
              'M 640 230 C 735 230, 885 85, 975 85',
              'M 640 230 C 735 230, 885 375, 975 375'
            ].map((d, idx) => (
              <path
                key={`out-${idx}`}
                d={d}
                stroke={podLevel > 0 || stage >= 2 ? '#38e8ff' : '#334155'}
                strokeOpacity={podLevel > 0 ? 0.85 : stage === 2 ? 0.5 : 0.2}
                strokeWidth={podLevel > 0 ? 2 : 1.4}
                className={stage >= 2 || podLevel > 0 ? 'energy-beam-active' : ''}
              />
            ))}
          </svg>

          <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
            {/* ZONE 1: 5 Sleek Input Nodes */}
            <div className="lg:col-span-3 space-y-2.5">
              <div className="text-[10px] uppercase tracking-[0.24em] text-cyanAurora font-bold mb-3">
                Inputs &bull; Select Stream
              </div>
              {INPUT_NODES.map((node, idx) => {
                const isSelected = selectedInput === idx;
                const isLit = stage === 1 || isSelected;
                return (
                  <button
                    key={node.title}
                    type="button"
                    onClick={() => {
                      setSelectedInput(idx);
                      handleStageSelect(2);
                    }}
                    className={`floating-card-b w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl border text-left transition-all shadow-[0_12px_28px_rgba(0,0,0,0.45)] ${
                      isSelected
                        ? 'bg-cyanAurora/15 border-cyanAurora shadow-[0_0_24px_rgba(56,232,255,0.22)] translate-x-1'
                        : isLit
                        ? 'bg-obsidian/85 border-cyanAurora/40 hover:border-cyanAurora/70'
                        : 'bg-obsidian/70 border-white/[0.08] hover:border-cyanAurora/40'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 border transition ${
                        isSelected
                          ? 'bg-cyanAurora text-obsidian border-cyanAurora'
                          : 'bg-cyanAurora/10 text-cyanAurora border-cyanAurora/30'
                      }`}
                    >
                      {node.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-white truncate">{node.title}</div>
                      <div className="text-[11px] text-silverDim truncate">{node.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* ZONE 2: Precision Gyroscopic GZ AI Synthesis Core */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center text-center py-2">
              <div className="relative w-60 h-60 sm:w-64 sm:h-64 flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full animate-spin-slow pointer-events-none" viewBox="0 0 260 260" fill="none">
                  <circle cx="130" cy="130" r="124" stroke="#38e8ff" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="4 8" />
                  <circle cx="130" cy="6" r="4" fill="#38e8ff" />
                  <circle cx="130" cy="254" r="3" fill="#0072ff" />
                </svg>

                <svg className="absolute inset-3 w-[calc(100%-1.5rem)] h-[calc(100%-1.5rem)] animate-spin-reverse pointer-events-none" viewBox="0 0 236 236" fill="none">
                  <circle cx="118" cy="118" r="112" stroke="#cbd5e1" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2 12" />
                </svg>

                {/* Circular Glass Water Chamber (0% -> 100%) */}
                <div className="relative w-48 h-48 sm:w-52 sm:h-52 rounded-full border-2 border-cyanAurora/55 bg-[#04091b] overflow-hidden shadow-[0_0_55px_rgba(0,114,255,0.35),inset_0_0_32px_rgba(56,232,255,0.2)] flex flex-col items-center justify-center p-4">
                  {coreLevel > 0 && (
                    <>
                      <div
                        className="absolute inset-x-0 bottom-0 overflow-hidden pointer-events-none"
                        style={{ height: `${coreLevel}%` }}
                      >
                        <svg className="liquid-wave-track h-5 w-[200%] block" viewBox="0 0 1200 40" preserveAspectRatio="none">
                          <path d="M0,20 C150,40 350,0 600,20 C850,40 1050,0 1200,20 L1200,40 L0,40 Z" fill="rgba(56,232,255,0.45)" />
                        </svg>
                        <div className="w-full h-full bg-gradient-to-t from-electricBlue/70 via-cyanAurora/35 to-cyanAurora/30 -mt-1" />
                      </div>

                      <div
                        className="absolute inset-x-0 bottom-0 overflow-hidden pointer-events-none"
                        style={{ height: `${Math.max(0, coreLevel - 5)}%` }}
                      >
                        <svg className="liquid-wave-track-slow h-4 w-[200%] block" viewBox="0 0 1200 40" preserveAspectRatio="none">
                          <path d="M0,18 C200,0 400,38 600,18 C800,0 1000,38 1200,18 L1200,40 L0,40 Z" fill="rgba(0,114,255,0.5)" />
                        </svg>
                        <div className="w-full h-full bg-electricBlue/40 -mt-1" />
                      </div>

                      {/* Subtle Rising Bubbles */}
                      <span className="water-bubble absolute bottom-2 left-10 w-1.5 h-1.5 rounded-full bg-white/70 pointer-events-none" />
                      <span className="water-bubble absolute bottom-3 right-12 w-2 h-2 rounded-full bg-cyanAurora/80 pointer-events-none" style={{ animationDelay: '0.9s' }} />
                    </>
                  )}

                  <div className="relative z-10 flex flex-col items-center space-y-1">
                    <GzLogo variant="emblem" className="w-10 h-10" />
                    <div className="text-[10px] uppercase tracking-[0.24em] text-cyanAurora font-bold">
                      Synthesis Core
                    </div>
                    <div className="text-lg font-bold text-white leading-none">GZ AI Engine</div>
                    <div className="text-sm font-bold text-cyanAurora drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                      {coreLevel}%
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 max-w-xs">
                <div className="inline-block px-4 py-1.5 rounded-full bg-cyanAurora/10 border border-cyanAurora/45 text-xs font-bold text-cyanAurora">
                  {coreStatus}
                </div>
                <p className="text-[11px] text-silverDim leading-relaxed">
                  {INPUT_NODES[selectedInput]?.telemetry}
                </p>
              </div>
            </div>

            {/* ZONE 3: 2x2 Translucent Glass Water Pods (0% -> 100%) */}
            <div className="lg:col-span-5 space-y-3.5">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-cyanAurora font-bold">
                <span>Output Pods (Water Level 0% &rarr; 100%)</span>
                <span className="text-white font-bold">{podLevel}%</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {OUTPUT_PODS.map((pod) => (
                  <a
                    key={pod.code}
                    href={pod.target}
                    className={`group relative rounded-2xl border border-white/[0.12] hover:border-cyanAurora/70 bg-[#04091b]/90 overflow-hidden p-4 min-h-[152px] flex flex-col justify-between transition-all hover:-translate-y-1 shadow-[0_16px_38px_rgba(0,0,0,0.55)] ${
                      pod.code === '01' || pod.code === '04' ? 'floating-card-a' : 'floating-card-b'
                    }`}
                  >
                    {/* Rising Water 0% -> 100% */}
                    {podLevel > 0 && (
                      <div
                        className="absolute inset-x-0 bottom-0 overflow-hidden pointer-events-none"
                        style={{ height: `${podLevel}%` }}
                      >
                        <svg className="liquid-wave-track h-4 w-[200%] block" viewBox="0 0 1200 30" preserveAspectRatio="none">
                          <path
                            d="M0,15 C150,30 350,0 600,15 C850,30 1050,0 1200,15 L1200,30 L0,30 Z"
                            fill="rgba(56,232,255,0.45)"
                          />
                        </svg>
                        <div className="w-full h-full bg-gradient-to-t from-electricBlue/70 via-cyanAurora/35 to-cyanAurora/25 -mt-1" />
                        <span className="water-bubble absolute bottom-1 left-6 w-1.5 h-1.5 rounded-full bg-white/70" />
                        <span className="water-bubble absolute bottom-2 right-8 w-1.5 h-1.5 rounded-full bg-cyanAurora/80" style={{ animationDelay: '1.1s' }} />
                      </div>
                    )}

                    <div className="relative z-10 flex items-center justify-between">
                      <span className="text-[11px] font-bold tracking-widest text-cyanAurora uppercase drop-shadow">
                        Pod {pod.code}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-obsidian/85 border border-cyanAurora/45 text-white tabular-nums">
                        {podLevel}%
                      </span>
                    </div>

                    <div className="relative z-10 mt-4">
                      <h4 className="text-base font-bold text-white group-hover:text-cyanAurora transition drop-shadow">
                        {pod.title}
                      </h4>
                      <p className="text-[11px] text-slate-200/90 mt-1 leading-snug drop-shadow">{pod.desc}</p>
                    </div>
                  </a>
                ))}
              </div>

              {/* Clean Interactive Water-Level Scrubber */}
              <div className="pt-1 flex items-center gap-3">
                <span className="text-[11px] text-silverDim font-semibold shrink-0">0%</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={podLevel}
                  onChange={(e) => handleManualScrub(e.target.value)}
                  aria-label="Water Level Fill Percentage"
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
                <span className="text-[11px] text-cyanAurora font-bold shrink-0">100%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
