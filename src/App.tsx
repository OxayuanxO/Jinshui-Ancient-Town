import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Sparkles, Compass, RotateCcw } from 'lucide-react';
import { TownWorld } from './world/TownWorld';
import { HudState } from './world/types';

const INITIAL_HUD: HudState = {
  started: false,
  paused: false,
  promptText: null,
  promptKey: 'E',
  isSeated: false,
  inspecting: null,
  reading: null,
  locationName: '錦水古鎮 · 迎春牌坊',
  locationSubtitle: '江南冬夜歲朝遊',
  locationKey: 0,
  muted: false,
  volume: 0.7,
  bloomEnabled: true,
  sensitivity: 1.0,
};

export function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<TownWorld | null>(null);
  const [hud, setHud] = useState<HudState>(INITIAL_HUD);
  const [showLocationBanner, setShowLocationBanner] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const world = new TownWorld(el, (nextHud) => {
      setHud(nextHud);
    });
    worldRef.current = world;
    return () => {
      world.dispose();
      worldRef.current = null;
    };
  }, []);

  // Show subtle location banner briefly whenever player enters a new zone or floor
  useEffect(() => {
    if (!hud.started || hud.locationKey === 0) return;
    setShowLocationBanner(true);
    const timer = window.setTimeout(() => setShowLocationBanner(false), 3600);
    return () => window.clearTimeout(timer);
  }, [hud.locationKey, hud.started]);

  const handleEnter = () => {
    worldRef.current?.enterWorld();
  };

  const handleResume = () => {
    worldRef.current?.resume();
  };

  const activeInfo = hud.inspecting ?? hud.reading;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#070b14] text-[#f4ebd4] font-serif-tc">
      {/* Live 3D WebGL Canvas */}
      <div
        ref={containerRef}
        className="w-full h-full"
        onClick={() => {
          if (hud.started && !hud.paused) {
            worldRef.current?.requestPointerLock();
          }
        }}
      />

      {/* ==================== ENTRY TITLE OVERLAY ==================== */}
      {!hud.started && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-b from-[#070b14]/55 via-[#070b14]/25 to-[#070b14]/75 pointer-events-auto px-6">
          <div className="max-w-xl w-full text-center flex flex-col items-center">
            {/* Traditional vermilion seal */}
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#d9a648]/80" />
              <div className="px-2.5 py-1 border border-[#c92822] bg-[#8f1814]/85 text-[#f7dca1] text-xs tracking-[0.35em] shadow-md">
                歲朝清賞
              </div>
              <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#d9a648]/80" />
            </div>

            <h1 className="font-calligraphy text-6xl sm:text-7xl text-[#f9ebd0] tracking-[0.18em] drop-shadow-[0_4px_24px_rgba(255,110,45,0.45)] mb-3">
              春燈錦水
            </h1>
            <p className="text-xs sm:text-sm text-[#f0d9a6]/90 tracking-[0.22em] mb-1">
              Spring Lantern Waters
            </p>
            <p className="text-xs sm:text-sm text-[#e6cf9d]/80 tracking-[0.18em] mb-4">
              春あかりの錦水（はるあかりのきんすい）
            </p>
            <p className="text-sm sm:text-base text-[#e6cf9d]/90 tracking-[0.26em] mb-7">
              中國古代春節古鎮 · 沉浸式 3D 自由漫遊
            </p>

            <p className="text-xs sm:text-sm text-[#ddd3be]/80 leading-relaxed max-w-md mb-8">
              冬夜微雪，紅燈映水。獨自漫步明清江南水鄉古鎮——推開茶樓、年貨舖、酒肆、工坊、福德祠與民居庭院的每一扇木門，拾級登樓，憑窗賞燈，靜享無人打擾的農曆新年之夜。
            </p>

            <button
              onClick={handleEnter}
              className="group relative px-11 py-3.5 bg-gradient-to-b from-[#9c1d18] to-[#6e110e] hover:from-[#b5241e] hover:to-[#821511] border border-[#e3b558]/80 text-[#fdf3dc] text-base tracking-[0.32em] shadow-[0_0_32px_rgba(204,56,28,0.45)] transition-all duration-300 cursor-pointer"
            >
              <span className="relative z-10">步入古鎮</span>
              <span className="absolute inset-1 border border-[#f2cb72]/35 pointer-events-none" />
            </button>

            {/* Concise control bar */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#d6c9ae]/80 bg-[#0b101d]/65 backdrop-blur-sm border border-[#d4a853]/25 px-5 py-2.5">
              <span>
                <kbd className="px-1.5 py-0.5 mr-1.5 bg-[#1b2234] border border-[#d4a853]/40 text-[#f3ce78]">
                  W A S D
                </kbd>
                漫步探索
              </span>
              <span>
                <kbd className="px-1.5 py-0.5 mr-1.5 bg-[#1b2234] border border-[#d4a853]/40 text-[#f3ce78]">
                  滑鼠
                </kbd>
                環顧四周
              </span>
              <span>
                <kbd className="px-1.5 py-0.5 mr-1.5 bg-[#1b2234] border border-[#d4a853]/40 text-[#f3ce78]">
                  E
                </kbd>
                開門 · 互動 · 近觀
              </span>
              <span>
                <kbd className="px-1.5 py-0.5 mr-1.5 bg-[#1b2234] border border-[#d4a853]/40 text-[#f3ce78]">
                  ESC
                </kbd>
                暫停設定
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ==================== IN-WORLD MINIMALIST HUD ==================== */}
      {hud.started && !hud.paused && (
        <div className="absolute inset-0 pointer-events-none z-10">
          {/* Subtle Center Reticle Dot */}
          {!activeInfo && (
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
              <div
                className={`rounded-full transition-all duration-200 ${
                  hud.promptText
                    ? 'w-2.5 h-2.5 bg-[#f5c762] shadow-[0_0_12px_rgba(245,199,98,0.95)] ring-4 ring-[#f5c762]/25'
                    : 'w-1.5 h-1.5 bg-[#f6ecd6]/60'
                }`}
              />
            </div>
          )}

          {/* Disappearing Location Zone Banner (Top Center) */}
          <div
            className={`absolute top-7 left-1/2 -translate-x-1/2 text-center transition-all duration-700 ${
              showLocationBanner
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 -translate-y-2'
            }`}
          >
            <div className="px-6 py-2 bg-[#0a0f1c]/70 backdrop-blur-sm border-y border-[#d9a94e]/45">
              <div className="text-base tracking-[0.25em] text-[#f7e7c4]">
                {hud.locationName}
              </div>
              {hud.locationSubtitle && (
                <div className="text-[11px] tracking-[0.22em] text-[#d6b97c]/80 mt-0.5">
                  {hud.locationSubtitle}
                </div>
              )}
            </div>
          </div>

          {/* Contextual Interaction Prompt (Only when looking at an interactable!) */}
          {hud.promptText && !activeInfo && (
            <div className="absolute bottom-14 left-1/2 -translate-x-1/2">
              <div className="flex items-center gap-2.5 px-4 py-2 bg-[#0b101d]/82 backdrop-blur-md border border-[#d8a74a]/60 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                <span className="inline-flex items-center justify-center w-6 h-6 text-xs font-bold bg-[#9a1c17] text-[#fbe3a8] border border-[#eab95b]/70">
                  {hud.promptKey}
                </span>
                <span className="text-sm tracking-[0.12em] text-[#f7eed8] whitespace-nowrap">
                  {hud.promptText}
                </span>
              </div>
            </div>
          )}

          {/* Seated Prompt */}
          {hud.isSeated && !hud.promptText && !activeInfo && (
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2">
              <div className="px-4 py-1.5 bg-[#0b101d]/75 backdrop-blur-sm border border-[#d8a74a]/40 text-xs tracking-[0.18em] text-[#ebd9b1]">
                按 <span className="text-[#f5c762] font-semibold">E</span> 或{' '}
                <span className="text-[#f5c762] font-semibold">WASD</span> 起身漫遊
              </div>
            </div>
          )}

          {/* Close-Up Item Inspection / Calligraphy Reading Panel */}
          {activeInfo && (
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[92%] max-w-md">
              <div className="bg-[#0c101b]/88 backdrop-blur-md border border-[#dda94a]/65 px-6 py-4 shadow-[0_12px_40px_rgba(0,0,0,0.65)] text-center">
                {activeInfo.subtitle && (
                  <div className="text-[11px] tracking-[0.28em] text-[#e3b558]/85 mb-1">
                    {activeInfo.subtitle}
                  </div>
                )}
                <h3 className="text-xl tracking-[0.18em] text-[#fbf1d9] mb-2">
                  {activeInfo.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[#dfd5bf]/90 whitespace-pre-line">
                  {activeInfo.description}
                </p>
                <div className="mt-3.5 pt-2.5 border-t border-[#d8a74a]/25 text-[11px] tracking-[0.2em] text-[#d9be83]">
                  按 <span className="text-[#f7cf6c] font-semibold">E</span>{' '}
                  {hud.inspecting ? '放回原處' : '收起賞讀'}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== PAUSE & SETTINGS OVERLAY ==================== */}
      {hud.started && hud.paused && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#060912]/72 backdrop-blur-sm px-4">
          <div className="w-full max-w-md bg-[#0e1322]/95 border border-[#d9a648]/55 p-7 shadow-[0_20px_60px_rgba(0,0,0,0.75)]">
            <div className="text-center mb-6">
              <div className="text-[11px] tracking-[0.3em] text-[#d9a648]/80 mb-1">
                暫停漫遊
              </div>
              <h2 className="font-calligraphy text-4xl tracking-[0.2em] text-[#faf0d7]">
                春燈錦水
              </h2>
              <div className="text-[11px] tracking-[0.2em] text-[#d6b97c]/80 mt-1">
                Spring Lantern Waters · 春あかりの錦水
              </div>
            </div>

            {/* Settings */}
            <div className="space-y-4 mb-6 text-sm">
              {/* Audio Volume & Mute */}
              <div className="flex items-center justify-between gap-3">
                <button
                  onClick={() => worldRef.current?.setMuted(!hud.muted)}
                  className="flex items-center gap-2 text-[#e8d9b8] hover:text-[#f8cf6e] cursor-pointer"
                >
                  {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span>環境音效</span>
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={hud.muted ? 0 : hud.volume}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    if (hud.muted && v > 0) worldRef.current?.setMuted(false);
                    worldRef.current?.setVolume(v);
                  }}
                  className="w-36 accent-[#c92c25] cursor-pointer"
                />
              </div>

              {/* Mouse Sensitivity */}
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-[#e8d9b8]">
                  <Compass className="w-4 h-4" />
                  <span>視角靈敏度</span>
                </span>
                <input
                  type="range"
                  min={0.4}
                  max={1.8}
                  step={0.1}
                  value={hud.sensitivity}
                  onChange={(e) =>
                    worldRef.current?.setSensitivity(parseFloat(e.target.value))
                  }
                  className="w-36 accent-[#c92c25] cursor-pointer"
                />
              </div>

              {/* Bloom Toggle */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#e8d9b8]">
                  <Sparkles className="w-4 h-4" />
                  <span>燈火泛光效果</span>
                </span>
                <button
                  onClick={() => worldRef.current?.setBloomEnabled(!hud.bloomEnabled)}
                  className={`px-3 py-1 text-xs border transition-colors cursor-pointer ${
                    hud.bloomEnabled
                      ? 'bg-[#8f1c17] border-[#e2b355] text-[#fdf2d9]'
                      : 'bg-[#1a2030] border-[#50586d] text-[#a8b0c0]'
                  }`}
                >
                  {hud.bloomEnabled ? '開啟' : '關閉'}
                </button>
              </div>
            </div>

            {/* Town Architecture Guide (Non-quest cultural directory) */}
            <div className="mb-6 p-3.5 bg-[#090d18]/80 border border-[#d8a74a]/25 text-xs text-[#d6c9ae]/85 leading-relaxed">
              <div className="text-[#e6bc62] tracking-[0.2em] mb-1.5">古鎮可入內漫遊建築</div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                <span>· 醉月茶樓（二層露台）</span>
                <span>· 福滿樓（歲朝年貨舖）</span>
                <span>· 古鎮福德祠（正殿）</span>
                <span>· 清寧居（庭院與二樓書房）</span>
                <span>· 翰墨齋（花燈工坊）</span>
                <span>· 迎福酒肆（二層酒樓）</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={handleResume}
                className="w-full py-2.5 bg-gradient-to-b from-[#9c1d18] to-[#71120f] hover:from-[#b3231d] hover:to-[#851612] border border-[#e3b558]/80 text-[#fdf3dc] tracking-[0.26em] text-sm cursor-pointer transition-all"
              >
                繼續漫步
              </button>
              <button
                onClick={() => worldRef.current?.returnToEntrance()}
                className="w-full py-2 flex items-center justify-center gap-2 bg-[#161c2c] hover:bg-[#1e273d] border border-[#d8a74a]/35 text-[#dfd2b6] text-xs tracking-[0.2em] cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                返回迎春牌坊入口
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
