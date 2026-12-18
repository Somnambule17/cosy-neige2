/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Settings } from 'lucide-react';
import { SettingsPanel } from './components/SettingsPanel';
import { SnowEngine } from './engine/SnowEngine';
import { CozySettings, CozyTriggers, DEFAULT_SETTINGS } from './types/cozy';

const STORAGE_KEY = 'cozy_neige_settings_v2';

function loadInitialSettings(): CozySettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<CozySettings>;
    const merged = { ...DEFAULT_SETTINGS, ...parsed };
    merged.stalactite_style = Math.max(0, Math.min(5, Math.floor(Number(merged.stalactite_style) || 0)));
    merged.bell_style = Math.max(0, Math.min(14, Math.floor(Number(merged.bell_style) || 0)));
    merged.bell_x = Math.max(0, Math.min(100, Number(merged.bell_x ?? DEFAULT_SETTINGS.bell_x) || 0));
    merged.bell_y = Math.max(0, Math.min(90, Number(merged.bell_y ?? DEFAULT_SETTINGS.bell_y) || 0));
    merged.bell_cord = Math.max(0, Math.min(100, Number(merged.bell_cord ?? DEFAULT_SETTINGS.bell_cord) || 0));
    merged.snow_realistic = Boolean(merged.snow_realistic ?? DEFAULT_SETTINGS.snow_realistic);
    merged.snowman_front = Boolean(merged.snowman_front);
    merged.snowman_style = Math.max(0, Math.min(4, Math.floor(Number(merged.snowman_style) || 0)));
    merged.yeti_style = Math.max(0, Math.min(9, Math.floor(Number(merged.yeti_style) || 0)));
    merged.elf_style = Math.max(0, Math.min(9, Math.floor(Number(merged.elf_style) || 0)));
    merged.elf_mode = Math.max(0, Math.min(3, Math.floor(Number(merged.elf_mode ?? DEFAULT_SETTINGS.elf_mode) || 0)));
    merged.bell_sound = Math.max(0, Math.min(7, Math.floor(Number(merged.bell_sound) || 0)));
    merged.vib_bell_on = Boolean(merged.vib_bell_on ?? DEFAULT_SETTINGS.vib_bell_on);
    merged.vib_firework_on = Boolean(merged.vib_firework_on ?? DEFAULT_SETTINGS.vib_firework_on);
    merged.vib_duration = Math.max(0, Math.min(100, Math.floor(Number(merged.vib_duration ?? DEFAULT_SETTINGS.vib_duration) || 0)));
    if (!Array.isArray(merged.stars_colors) || merged.stars_colors.length === 0) {
      merged.stars_colors = [...DEFAULT_SETTINGS.stars_colors];
    }
    if (!Array.isArray(merged.ledge_disabled)) {
      merged.ledge_disabled = [];
    }
    return merged;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export default function App() {
  const [settings, setSettings] = useState<CozySettings>(loadInitialSettings);
  const [triggers, setTriggers] = useState<CozyTriggers>({
    call_plow: 0,
    call_yeti: 0,
    call_santa: 0,
    call_elves: 0,
    call_shake: 0,
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SnowEngine | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastShakeRef = useRef<number>(0);
  const shakeThrRef = useRef<number>(11);

  shakeThrRef.current = 20 - (15 * settings.shake) / 100;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2200);
  }, []);

  const updateSetting = useCallback(
    <K extends keyof CozySettings>(key: K, value: CozySettings[K]) => {
      setSettings((prev) => {
        const next = { ...prev, [key]: value };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota errors if user uploads a large photo
          try {
            const withoutPhoto = { ...next, bgDataUrl: null, hasbg: false };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(withoutPhoto));
          } catch {
            // ignore
          }
        }
        return next;
      });
    },
    []
  );

  const fireTrigger = useCallback((key: keyof CozyTriggers) => {
    setTriggers((prev) => ({ ...prev, [key]: Date.now() + Math.random() }));
  }, []);

  // Initialize SnowEngine & animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const engine = new SnowEngine();
    engineRef.current = engine;

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      engine.resize(w, h);
    };

    handleResize();
    engine.applySettings(settings);
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let lastTime = performance.now();
    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      engine.step(dt);
      engine.render(ctx);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync settings to engine
  useEffect(() => {
    engineRef.current?.applySettings(settings);
  }, [settings]);

  // Sync manual triggers to engine
  useEffect(() => {
    engineRef.current?.applyTriggers(triggers);
  }, [triggers]);

  // Optional mobile orientation & shake sensors
  useEffect(() => {
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma === 'number') {
        engineRef.current?.setDeviceTilt(Math.max(-1, Math.min(1, e.gamma / 45)));
      }
    };
    const onMotion = (e: DeviceMotionEvent) => {
      const acc = e.acceleration;
      if (!acc) return;
      const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
      const now = performance.now();
      if (mag > shakeThrRef.current && now - lastShakeRef.current > 1500) {
        lastShakeRef.current = now;
        engineRef.current?.triggerShake();
      }
    };

    window.addEventListener('deviceorientation', onOrientation);
    window.addEventListener('devicemotion', onMotion);
    const onUnlockAudio = () => engineRef.current?.unlockAudio();
    window.addEventListener('touchstart', onUnlockAudio, { capture: true, passive: true });
    window.addEventListener('touchend', onUnlockAudio, { capture: true, passive: true });
    window.addEventListener('pointerdown', onUnlockAudio, { capture: true, passive: true });
    window.addEventListener('click', onUnlockAudio, { capture: true, passive: true });
    return () => {
      window.removeEventListener('deviceorientation', onOrientation);
      window.removeEventListener('devicemotion', onMotion);
      window.removeEventListener('touchstart', onUnlockAudio, { capture: true });
      window.removeEventListener('touchend', onUnlockAudio, { capture: true });
      window.removeEventListener('pointerdown', onUnlockAudio, { capture: true });
      window.removeEventListener('click', onUnlockAudio, { capture: true });
    };
  }, []);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#070D18]">
      <canvas
        ref={canvasRef}
        className="block h-full w-full touch-none"
        onPointerDown={(e) => {
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
          const { x, y } = getCoords(e);
          engineRef.current?.pointerDown(x, y);
        }}
        onPointerMove={(e) => {
          const { x, y } = getCoords(e);
          engineRef.current?.pointerMove(x, y);
        }}
        onPointerUp={(e) => {
          try {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          } catch {
            // ignore
          }
          engineRef.current?.pointerUp();
        }}
        onPointerCancel={() => engineRef.current?.pointerUp()}
      />

      {!settingsOpen && (
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label="Ouvrir les réglages de Cozy Neige"
          className="fixed top-4 right-4 z-20 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-[#FFD166] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
          style={{
            backgroundColor: 'rgba(15, 61, 43, 0.72)',
            border: '1px solid rgba(255, 209, 102, 0.45)',
          }}
        >
          <Settings className="h-4 w-4" />
          <span>Réglages</span>
        </button>
      )}

      {!settingsOpen && toast && (
        <div className="fixed bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full bg-[#0A1F17]/90 px-4 py-2 text-sm font-medium text-[#FFD166] shadow-lg ring-1 ring-[#FFD166]/40">
          {toast}
        </div>
      )}

      {settingsOpen && (
        <SettingsPanel
          settings={settings}
          onUpdate={updateSetting}
          onTrigger={fireTrigger}
          onTestBellSound={() => engineRef.current?.previewBellSound(settings.bell_sound)}
          onTestVibration={() => engineRef.current?.previewVibration()}
          isSnowmanStanding={() => engineRef.current?.isSnowmanStanding() ?? false}
          onClose={() => setSettingsOpen(false)}
          toast={toast}
          showToast={showToast}
        />
      )}
    </div>
  );
}
