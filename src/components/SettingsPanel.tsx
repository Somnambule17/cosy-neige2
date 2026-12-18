import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, X } from 'lucide-react';
import {
  BELL_SOUND_OPTIONS,
  BELL_STYLE_OPTIONS,
  CozySettings,
  CozyTriggers,
  ELF_STYLE_OPTIONS,
  SNOWMAN_STYLE_OPTIONS,
  STALACTITE_STYLE_OPTIONS,
  STAR_COLOR_OPTIONS,
  YETI_STYLE_OPTIONS,
} from '../types/cozy';
import {
  drawBellOrBaubleBody,
  drawSnowmanVariant,
  drawStyledElfVector,
  drawStyledYetiVector,
} from '../engine/characterStyles';

interface SettingsPanelProps {
  settings: CozySettings;
  onUpdate: <K extends keyof CozySettings>(key: K, value: CozySettings[K]) => void;
  onTrigger: (key: keyof CozyTriggers) => void;
  onTestBellSound: () => void;
  onTestVibration: () => void;
  isSnowmanStanding: () => boolean;
  onClose: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const Card: React.FC<{
  title: string;
  open: boolean;
  onToggle: () => void;
  status?: string;
  statusActive?: boolean;
  children: React.ReactNode;
}> = ({ title, open, onToggle, status, statusActive, children }) => (
  <div
    className="mb-3 rounded-[20px] backdrop-blur-md transition-colors"
    style={{
      backgroundColor: open ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.10)',
      border: `1px solid ${open ? 'rgba(255, 209, 102, 0.45)' : 'rgba(255, 209, 102, 0.25)'}`,
    }}
  >
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-2 px-4 py-3.5 text-left"
    >
      <span className="text-[16px] font-bold text-[#FFD166]">{title}</span>
      <span className="flex shrink-0 items-center gap-2">
        {status && (
          <span
            className="text-[12px] font-semibold"
            style={{ color: statusActive === false ? '#E57373' : '#81C784' }}
          >
            {status}
          </span>
        )}
        <ChevronDown
          className="h-5 w-5 text-[#FFD166] transition-transform duration-200"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </span>
    </button>
    {open && <div className="border-t border-white/10 px-4 pt-2.5 pb-4">{children}</div>}
  </div>
);

const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="mt-1.5 mb-0.5 text-[13px] leading-snug text-[#B9CFC3]">{children}</p>
);

const ToggleRow: React.FC<{
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <label className="my-2 flex cursor-pointer items-center justify-between gap-3">
    <span className="text-[15px] leading-snug text-[#F3F7F4]">{label}</span>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors"
      style={{
        backgroundColor: checked ? 'rgba(67, 160, 71, 0.45)' : 'rgba(198, 40, 40, 0.35)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
      }}
    >
      <span
        className="inline-block h-5 w-5 rounded-full shadow transition-transform"
        style={{
          backgroundColor: checked ? '#43A047' : '#C62828',
          transform: checked ? 'translateX(24px)' : 'translateX(4px)',
        }}
      />
    </button>
  </label>
);

const SliderRow: React.FC<{
  label: string;
  value: number;
  min?: number;
  max: number;
  format?: (v: number) => string;
  onChange: (val: number) => void;
}> = ({ label, value, min = 0, max, format, onChange }) => {
  const display = format ? format(value) : `${value} %`;
  const pct = ((value - min) / Math.max(1, max - min)) * 100;
  return (
    <div className="mt-2.5 mb-1">
      <div className="mb-1 flex items-center justify-between text-[14px] text-[#F3F7F4]">
        <span>{label}</span>
        <span className="font-semibold text-[#FFD166]">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="cozy-slider w-full cursor-pointer"
        style={{
          background: `linear-gradient(to right, #FFD166 0%, #FFD166 ${pct}%, rgba(255,255,255,0.32) ${pct}%, rgba(255,255,255,0.32) 100%)`,
        }}
      />
    </div>
  );
};

const ChoiceGrid: React.FC<{
  options: string[];
  value: number;
  cols?: number;
  onChange: (idx: number) => void;
}> = ({ options, value, cols = 3, onChange }) => {
  return (
    <div
      className="my-2 grid gap-2"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {options.map((label, idx) => {
        const selected = idx === value;
        return (
          <button
            key={label}
            type="button"
            onClick={() => onChange(idx)}
            className="flex min-h-[40px] items-center justify-center rounded-[14px] px-2 py-1.5 text-center text-[12px] font-bold transition"
            style={{
              backgroundColor: selected ? '#FFD166' : 'rgba(255, 255, 255, 0.12)',
              color: selected ? '#0A1F17' : '#F3F7F4',
              border: `1px solid ${selected ? '#FFD166' : 'rgba(255, 255, 255, 0.2)'}`,
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};

const ActionButton: React.FC<{
  label: string;
  color: string;
  onClick: () => void;
}> = ({ label, color, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="my-1.5 w-full rounded-[26px] px-4 py-3 text-[15px] font-bold text-white shadow transition active:scale-[0.98]"
    style={{ backgroundColor: color }}
  >
    {label}
  </button>
);

const SettingImage: React.FC<{ src: string; alt: string }> = ({ src, alt }) => (
  <div className="mt-1 mb-2 flex justify-center">
    <img src={src} alt={alt} className="h-16 w-auto object-contain" />
  </div>
);

type PreviewKind = 'bell' | 'snowman' | 'yeti' | 'elf';

const PREVIEW_SNOW = [
  { x: -6, y: -4, r: 1.0 },
  { x: 5, y: -6, r: 0.9 },
  { x: -2, y: 3, r: 1.1 },
  { x: 7, y: 2, r: 0.85 },
  { x: -8, y: 5, r: 0.8 },
  { x: 2, y: -9, r: 0.75 },
];

const PreviewThumbnail: React.FC<{ kind: PreviewKind; index: number }> = ({ kind, index }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 56;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const c = canvas.getContext('2d');
    if (!c) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, size, size);

    c.save();
    if (kind === 'bell') {
      c.strokeStyle = '#FFD978';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(size / 2, 0);
      c.lineTo(size / 2, 10);
      c.stroke();
      c.translate(size / 2, 10);
      c.scale(1.18, 1.18);
      drawBellOrBaubleBody(c, index, 0.08, -0.06, PREVIEW_SNOW);
    } else if (kind === 'snowman') {
      c.translate(size / 2, size - 4);
      c.scale(0.66, 0.66);
      drawSnowmanVariant(c, index);
    } else if (kind === 'yeti') {
      c.translate(size / 2 - 3, size - 3);
      c.scale(0.54, 0.54);
      drawStyledYetiVector(c, index, { roar: true });
    } else {
      c.translate(size / 2, size - 3);
      c.scale(0.84, 0.84);
      drawStyledElfVector(c, index);
    }
    c.restore();
  }, [kind, index]);

  return <canvas ref={ref} style={{ width: 56, height: 56 }} className="pointer-events-none" />;
};

const HorizontalPreviewCarousel: React.FC<{
  kind: PreviewKind;
  options: string[];
  value: number;
  onChange: (idx: number) => void;
}> = ({ kind, options, value, onChange }) => (
  <div className="my-2">
    <div className="flex gap-2.5 overflow-x-auto pb-2 snap-x">
      {options.map((label, idx) => {
        const selected = idx === value;
        return (
          <button
            key={`${kind}-${idx}`}
            type="button"
            onClick={() => onChange(idx)}
            className="snap-start flex w-[92px] shrink-0 flex-col items-center rounded-[16px] px-2 py-2 transition active:scale-95"
            style={{
              backgroundColor: selected
                ? 'rgba(255, 209, 102, 0.24)'
                : 'rgba(6, 20, 15, 0.58)',
              border: `2px solid ${selected ? '#FFD166' : 'rgba(255, 255, 255, 0.16)'}`,
            }}
          >
            <PreviewThumbnail kind={kind} index={idx} />
            <span
              className="mt-1 line-clamp-2 text-center text-[11px] font-bold leading-tight"
              style={{ color: selected ? '#FFD166' : '#E8F2EC' }}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
    <p className="text-[11px] text-[#9EB8AA]">↔ Fais défiler de droite à gauche pour voir tous les modèles</p>
  </div>
);

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onUpdate,
  onTrigger,
  onTestBellSound,
  onTestVibration,
  isSnowmanStanding,
  onClose,
  toast,
  showToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const sectionIds = [
    'export',
    'decor',
    'snow',
    'sounds',
    'vibrations',
    'stars',
    'stalactites',
    'icons',
    'plow',
    'yeti',
    'elves',
    'santa',
    'snowman',
    'tilt',
  ];
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const toggleSection = (id: string) =>
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  const setAllSections = (val: boolean) => {
    const next: Record<string, boolean> = {};
    for (const id of sectionIds) next[id] = val;
    setOpenSections(next);
  };

  const toggleStarColor = (idx: number) => {
    const current = Array.isArray(settings.stars_colors) ? settings.stars_colors : [0];
    if (current.includes(idx)) {
      if (current.length <= 1) {
        showToast('Garde au moins une couleur sélectionnée');
        return;
      }
      onUpdate(
        'stars_colors',
        current.filter((c) => c !== idx)
      );
    } else {
      onUpdate('stars_colors', [...current, idx]);
    }
  };

  const disabledSet = new Set(Array.isArray(settings.ledge_disabled) ? settings.ledge_disabled : []);
  const gridColsCount = 3 + settings.grid_cols;
  const gridRowsCount = 3 + settings.grid_rows;
  const totalGridSlots = gridColsCount * gridRowsCount;
  const totalSlots = totalGridSlots + settings.dock_n;

  const toggleLedgeSlot = (slotIdx: number) => {
    const next = new Set(disabledSet);
    if (next.has(slotIdx)) next.delete(slotIdx);
    else next.add(slotIdx);
    onUpdate('ledge_disabled', Array.from(next).sort((a, b) => a - b));
  };

  const enableAllLedgeSlots = () => {
    onUpdate('ledge_disabled', []);
    showToast('Toutes les cases activées');
  };

  const disableAllLedgeSlots = () => {
    const all = Array.from({ length: totalSlots }, (_, idx) => idx);
    onUpdate('ledge_disabled', all);
    showToast('Toutes les cases désactivées');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        onUpdate('bgDataUrl', result);
        onUpdate('hasbg', true);
        showToast('Photo enregistrée');
      }
    };
    reader.onerror = () => showToast('Impossible de lire cette photo');
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const downloadExportFile = async (url: string, filename: string) => {
    try {
      showToast(`Téléchargement de ${filename}...`);
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(objUrl), 3000);
    } catch {
      showToast('Erreur lors du téléchargement');
    }
  };

  const freqLabel4 = (v: number) =>
    v === 0 ? 'rare (~15 min)' : v === 1 ? 'normale (~8 min)' : v === 2 ? 'fréquente (~4 min)' : 'très fréquente (~1,5 min)';

  return (
    <div
      className="fixed inset-0 z-30 flex justify-end"
      style={{ backgroundColor: 'rgba(5, 16, 12, 0.45)' }}
      onClick={onClose}
    >
      <div
        className="relative h-full w-full max-w-[440px] overflow-y-auto px-4 pt-12 pb-12 shadow-2xl"
        style={{
          background: 'linear-gradient(to bottom, #0F3D2B, #0A1F17)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer les réglages"
          className="fixed top-3.5 right-4 z-40 flex h-10 w-10 items-center justify-center rounded-full text-[#FFD166] shadow-lg transition hover:scale-105"
          style={{
            backgroundColor: 'rgba(15, 61, 43, 0.92)',
            border: '1px solid rgba(255, 209, 102, 0.5)',
          }}
        >
          <X className="h-5 w-5" />
        </button>

        {toast && (
          <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#0A1F17]/95 px-4 py-2 text-sm font-medium text-[#FFD166] shadow-lg ring-1 ring-[#FFD166]/40">
            {toast}
          </div>
        )}

        <header className="mb-3 text-center">
          <h1 className="text-[28px] font-bold text-[#FFD166]">🎄 Cozy Neige 🎄</h1>
          <div className="my-1 text-[20px]">❄️ ⛄ 🎅 🎁 ⭐ 🔔</div>
          <p className="text-[13px] text-[#B9CFC3]">
            Les réglages de ton fond d&apos;écran de Noël
          </p>
        </header>

        <div className="mb-3.5 flex gap-2">
          <button
            type="button"
            onClick={() => setAllSections(true)}
            className="flex-1 rounded-[14px] border border-white/15 bg-white/10 py-1.5 text-[12px] font-semibold text-[#F3F7F4] transition hover:bg-white/15"
          >
            ▾ Tout ouvrir
          </button>
          <button
            type="button"
            onClick={() => setAllSections(false)}
            className="flex-1 rounded-[14px] border border-white/15 bg-white/10 py-1.5 text-[12px] font-semibold text-[#F3F7F4] transition hover:bg-white/15"
          >
            ▸ Tout fermer
          </button>
        </div>

        {/* Export GitHub Actions build.yml & projet Android */}
        <Card
          title="📦 Export GitHub Actions"
          open={!!openSections.export}
          onToggle={() => toggleSection('export')}
        >
          <Note>
            Télécharge la structure Android simplifiée : un seul workflow{' '}
            <strong className="text-[#FFD166]">.github/workflows/build.yml</strong>, les sources
            Kotlin dans <strong className="text-[#FFD166]">android/</strong> et les images dans{' '}
            <strong className="text-[#FFD166]">public/assets/</strong>.
          </Note>
          <div className="mt-2.5 flex flex-col gap-2">
            <button
              type="button"
              onClick={() =>
                downloadExportFile('/downloads/cozy-neige-latest.zip', 'cozy-neige-latest.zip')
              }
              className="flex w-full items-center justify-center gap-2 rounded-[26px] bg-[#1565C0] px-4 py-3 text-[14px] font-bold text-white shadow transition active:scale-[0.98]"
            >
              <Download className="h-4 w-4" />
              <span>Télécharger toute la dernière version (.zip)</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadExportFile('/downloads/cozy-neige-github.zip', 'cozy-neige-github.zip')
              }
              className="flex w-full items-center justify-center gap-2 rounded-[26px] bg-[#2E7D32] px-4 py-3 text-[14px] font-bold text-white shadow transition active:scale-[0.98]"
            >
              <Download className="h-4 w-4" />
              <span>Télécharger le pack Android GitHub (.zip)</span>
            </button>
            <button
              type="button"
              onClick={() => downloadExportFile('/downloads/build.yml', 'build.yml')}
              className="flex w-full items-center justify-center gap-2 rounded-[26px] bg-[#37474F] px-4 py-2.5 text-[14px] font-bold text-white shadow transition active:scale-[0.98]"
            >
              <Download className="h-4 w-4" />
              <span>Télécharger build.yml uniquement</span>
            </button>
          </div>
          <Note>
            Le pack Android GitHub contient .github/workflows/build.yml, android/*.kt et
            public/assets/*.png prêts pour compiler l&apos;APK sur GitHub Actions.
          </Note>
        </Card>

        {/* Decor, heure et photo */}
        <Card
          title="🖼️ Décor et ciel"
          open={!!openSections.decor}
          onToggle={() => toggleSection('decor')}
        >
          <Note>
            Choisis un décor de Noël : le ciel suit l&apos;heure réelle (nuit, aube, matin, midi,
            après-midi, coucher de soleil).
          </Note>
          <ChoiceGrid
            options={[
              '🌨️ Hiver',
              '🌲 Forêt',
              '🏔️ Chalet',
              '🏘️ Village',
              '🧊 Lac gelé',
              '🎄 Sapin',
              '🌌 Aurores',
              '🎪 Marché de Noël',
            ]}
            value={settings.scene}
            cols={3}
            onChange={(v) => onUpdate('scene', v)}
          />
          <ToggleRow
            label="Le ciel suit l'heure réelle"
            checked={settings.cycle_on}
            onChange={(v) => onUpdate('cycle_on', v)}
          />
          <SliderRow
            label="Heure simulée (pour tester)"
            value={settings.sim_hour}
            max={24}
            format={(v) => (v === 0 ? 'heure réelle' : `${v - 1} h`)}
            onChange={(v) => onUpdate('sim_hour', v)}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoUpload}
          />
          <ActionButton
            label="Choisir une photo de fond"
            color="#2E7D32"
            onClick={() => fileInputRef.current?.click()}
          />
          <ActionButton
            label="Retirer la photo (revenir au décor)"
            color="#37474F"
            onClick={() => {
              onUpdate('hasbg', false);
              onUpdate('bgDataUrl', null);
              showToast('Photo retirée');
            }}
          />
          <SliderRow
            label="Assombrir la photo"
            value={settings.dim}
            max={80}
            onChange={(v) => onUpdate('dim', v)}
          />
          <Note>
            Une photo choisie remplace le décor intégré. Le ciel « Nuit » reste toujours nocturne.
          </Note>
        </Card>

        {/* La neige */}
        <Card
          title="❄️ La neige"
          open={!!openSections.snow}
          onToggle={() => toggleSection('snow')}
          status={settings.snow_on ? 'Activée' : 'Désactivée'}
          statusActive={settings.snow_on}
        >
          <ToggleRow
            label="Neige et flocons activés"
            checked={settings.snow_on}
            onChange={(v) => onUpdate('snow_on', v)}
          />
          <ToggleRow
            label="Flocons réalistes & effets naturels"
            checked={settings.snow_realistic}
            onChange={(v) => onUpdate('snow_realistic', v)}
          />
          <p className="mt-2 text-[14px] text-[#F3F7F4]">Taille des flocons</p>
          <ChoiceGrid
            options={['❄ Petits', '❅ Moyens', '❆ Gros']}
            value={settings.flake_size}
            cols={3}
            onChange={(v) => onUpdate('flake_size', v)}
          />
          <p className="mt-2.5 text-[14px] text-[#F3F7F4]">Style des flocons</p>
          <ChoiceGrid
            options={['❄ Classiques', '✳ Cristaux', '〰 Flocons plats', '🌨 Mix naturel']}
            value={settings.flake_style}
            cols={2}
            onChange={(v) => onUpdate('flake_style', v)}
          />
          <SliderRow
            label="Densité des flocons"
            value={settings.density}
            max={100}
            onChange={(v) => onUpdate('density', v)}
          />
          <SliderRow
            label="Vitesse de chute"
            value={settings.speed}
            max={100}
            onChange={(v) => onUpdate('speed', v)}
          />
          <SliderRow
            label="Accumulation au sol (vitesse)"
            value={settings.accum}
            max={100}
            onChange={(v) => onUpdate('accum', v)}
          />
          <SliderRow
            label="Hauteur maximale de la neige au sol"
            value={settings.maxpile}
            max={100}
            onChange={(v) => onUpdate('maxpile', v)}
          />
          <Note>
            Touche l&apos;écran : les flocons s&apos;écartent autour de ton curseur. En mode réaliste : profondeur 3D, flou de premier plan, bourrasques de vent et reflets de lumière.
          </Note>
        </Card>

        {/* Sons de Noel optionnels */}
        <Card
          title="🔊 Sons de Noël"
          open={!!openSections.sounds}
          onToggle={() => toggleSection('sounds')}
          status={settings.sounds_on ? 'Activés' : 'Désactivés'}
          statusActive={settings.sounds_on}
        >
          <ToggleRow
            label="Sons de Noël (Marche / Arrêt)"
            checked={settings.sounds_on}
            onChange={(v) => onUpdate('sounds_on', v)}
          />
          <p className="mt-2.5 mb-1 text-[14px] text-[#F3F7F4]">
            Son de la cloche / grelot (8 modèles)
          </p>
          <ChoiceGrid
            options={BELL_SOUND_OPTIONS}
            value={settings.bell_sound}
            cols={2}
            onChange={(v) => onUpdate('bell_sound', v)}
          />
          <ActionButton
            label="🔊 Tester le son de cloche"
            color="#2E7D32"
            onClick={() => {
              onTestBellSound();
              showToast('Son testé !');
            }}
          />
          <Note>
            Inclut le tintement choisi au toucher de la cloche, un doux souffle de vent et grelots
            lors du passage du traîneau, et le crépitement des feux d&apos;artifice sur les cadeaux.
          </Note>
        </Card>

        {/* Vibrations cloche & feux d'artifice */}
        <Card
          title="📳 Vibrations (cloche & feux)"
          open={!!openSections.vibrations}
          onToggle={() => toggleSection('vibrations')}
          status={
            settings.vib_bell_on && settings.vib_firework_on
              ? 'Activées'
              : settings.vib_bell_on
                ? 'Cloche seule'
                : settings.vib_firework_on
                  ? 'Feux seuls'
                  : 'Désactivées'
          }
          statusActive={settings.vib_bell_on || settings.vib_firework_on}
        >
          <ToggleRow
            label="Vibration de la cloche"
            checked={settings.vib_bell_on}
            onChange={(v) => onUpdate('vib_bell_on', v)}
          />
          <ToggleRow
            label="Vibration des feux d'artifice"
            checked={settings.vib_firework_on}
            onChange={(v) => onUpdate('vib_firework_on', v)}
          />
          <SliderRow
            label="Longueur de la vibration"
            value={settings.vib_duration}
            max={100}
            format={(v) => `${30 + v * 2} %`}
            onChange={(v) => onUpdate('vib_duration', v)}
          />
          <ActionButton
            label="📳 Tester la vibration"
            color="#1B5E20"
            onClick={() => {
              onTestVibration();
              showToast('Vibration testée !');
            }}
          />
          <Note>
            Active ou coupe séparément les vibrations au toucher de la cloche et à l&apos;explosion
            des feux d&apos;artifice sur les cadeaux, et règle leur longueur (de courte à longue).
          </Note>
        </Card>

        {/* Etoiles filantes */}
        <Card
          title="🌠 Étoiles filantes"
          open={!!openSections.stars}
          onToggle={() => toggleSection('stars')}
          status={settings.stars_on ? 'Activées' : 'Désactivées'}
          statusActive={settings.stars_on}
        >
          <ToggleRow
            label="Étoiles filantes"
            checked={settings.stars_on}
            onChange={(v) => onUpdate('stars_on', v)}
          />
          <ToggleRow
            label="Seulement la nuit (18 h – 7 h)"
            checked={settings.stars_night}
            onChange={(v) => onUpdate('stars_night', v)}
          />
          <SliderRow
            label="Fréquence"
            value={settings.stars_freq}
            max={3}
            format={(v) =>
              v === 0 ? 'rare' : v === 1 ? 'normale' : v === 2 ? 'fréquente' : 'très fréquente'
            }
            onChange={(v) => onUpdate('stars_freq', v)}
          />
          <SliderRow
            label="Vitesse des étoiles filantes"
            value={settings.stars_speed}
            max={100}
            format={(v) => `${Math.round(35 + v * 1.85)} %`}
            onChange={(v) => onUpdate('stars_speed', v)}
          />
          <p className="mt-2.5 mb-1 text-[14px] text-[#F3F7F4]">
            Couleurs des étoiles filantes (choix multiple)
          </p>
          <div className="my-2 grid grid-cols-2 gap-2">
            {STAR_COLOR_OPTIONS.map((opt, idx) => {
              const selected = (settings.stars_colors || [0]).includes(idx);
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => toggleStarColor(idx)}
                  className="flex items-center gap-2 rounded-[14px] px-3 py-2 text-left text-[12px] font-bold transition"
                  style={{
                    backgroundColor: selected ? 'rgba(255, 209, 102, 0.22)' : 'rgba(255, 255, 255, 0.08)',
                    color: selected ? '#FFD166' : '#F3F7F4',
                    border: `1px solid ${selected ? '#FFD166' : 'rgba(255, 255, 255, 0.18)'}`,
                  }}
                >
                  <span
                    className="inline-block h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-white/40"
                    style={{ backgroundColor: opt.hex }}
                  />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
          <Note>Elles apparaissent sur la nuit étoilée ou sur une photo sombre.</Note>
        </Card>

        {/* Stalactites */}
        <Card
          title="🧊 Les stalactites"
          open={!!openSections.stalactites}
          onToggle={() => toggleSection('stalactites')}
          status={settings.stalactites_on ? 'Activées' : 'Désactivées'}
          statusActive={settings.stalactites_on}
        >
          <ToggleRow
            label="Stalactites en haut de l'écran"
            checked={settings.stalactites_on}
            onChange={(v) => onUpdate('stalactites_on', v)}
          />
          <p className="mt-2.5 mb-1 text-[14px] text-[#F3F7F4]">
            Style des stalactites
          </p>
          <ChoiceGrid
            options={STALACTITE_STYLE_OPTIONS}
            value={settings.stalactite_style}
            cols={2}
            onChange={(v) => onUpdate('stalactite_style', v)}
          />
          <SliderRow
            label="Quantité de stalactites"
            value={settings.stalactite_count}
            max={12}
            format={(v) => `${2 + v}`}
            onChange={(v) => onUpdate('stalactite_count', v)}
          />
          <SliderRow
            label="Taille des stalactites"
            value={settings.stalactite_size}
            max={100}
            format={(v) => `${50 + v} %`}
            onChange={(v) => onUpdate('stalactite_size', v)}
          />
          <SliderRow
            label="Transparence des stalactites"
            value={settings.stalactite_opacity}
            max={100}
            onChange={(v) => onUpdate('stalactite_opacity', v)}
          />
          <SliderRow
            label="Délai de régénération"
            value={settings.stalactite_regen}
            max={115}
            format={(v) => `${5 + v} s`}
            onChange={(v) => onUpdate('stalactite_regen', v)}
          />
          <Note>
            Touche ou glisse sur une stalactite pour la faire tomber : elle se brise en éclats de
            glace sur le sol.
          </Note>
        </Card>

        {/* Neige sur les icones */}
        <Card
          title="🏠 Neige sur mes applications"
          open={!!openSections.icons}
          onToggle={() => toggleSection('icons')}
          status={settings.ledge_on ? 'Activée' : 'Désactivée'}
          statusActive={settings.ledge_on}
        >
          <ToggleRow
            label="Neige sur les icônes"
            checked={settings.ledge_on}
            onChange={(v) => onUpdate('ledge_on', v)}
          />
          <SliderRow
            label="Vitesse d'accumulation"
            value={settings.ledge_rate}
            max={100}
            onChange={(v) => onUpdate('ledge_rate', v)}
          />
          <Note>
            La neige s&apos;accumule sur le dessus des icônes : quand il y en a trop, elle déborde
            et tombe au sol en poussière très fine des deux côtés sans faire monter le niveau de la
            neige au sol.
          </Note>
          <p className="mt-3.5 mb-1 text-[15px] font-bold text-[#FFD166]">
            📐 Calibrage de la grille
          </p>
          <ToggleRow
            label="Afficher la grille de repérage (rectangles roses)"
            checked={settings.grid_show}
            onChange={(v) => onUpdate('grid_show', v)}
          />
          <SliderRow
            label="Colonnes"
            value={settings.grid_cols}
            max={3}
            format={(v) => `${3 + v}`}
            onChange={(v) => onUpdate('grid_cols', v)}
          />
          <SliderRow
            label="Lignes"
            value={settings.grid_rows}
            max={6}
            format={(v) => `${3 + v}`}
            onChange={(v) => onUpdate('grid_rows', v)}
          />
          <SliderRow
            label="Marge en haut"
            value={settings.grid_top}
            max={30}
            onChange={(v) => onUpdate('grid_top', v)}
          />
          <SliderRow
            label="Marge en bas (au-dessus du dock)"
            value={settings.grid_bottom}
            max={35}
            onChange={(v) => onUpdate('grid_bottom', v)}
          />
          <SliderRow
            label="Position horizontale"
            value={settings.grid_x}
            max={100}
            format={(v) => `${Math.trunc((v - 50) * 0.4)}%`}
            onChange={(v) => onUpdate('grid_x', v)}
          />
          <SliderRow
            label="Position verticale"
            value={settings.grid_y}
            max={100}
            format={(v) => `${Math.trunc((v - 50) * 0.4)}%`}
            onChange={(v) => onUpdate('grid_y', v)}
          />
          <SliderRow
            label="Taille des icônes"
            value={settings.icon_size}
            max={44}
            format={(v) => `${36 + v} dp`}
            onChange={(v) => onUpdate('icon_size', v)}
          />
          <SliderRow
            label="Réglage fin vertical"
            value={settings.icon_fine}
            max={40}
            format={(v) => `${v - 20} dp`}
            onChange={(v) => onUpdate('icon_fine', v)}
          />
          <SliderRow
            label="Icônes dans le dock"
            value={settings.dock_n}
            max={6}
            format={(v) => (v === 0 ? 'aucune' : `${v}`)}
            onChange={(v) => onUpdate('dock_n', v)}
          />
          <SliderRow
            label="Hauteur du dock"
            value={settings.dock_pos}
            max={15}
            onChange={(v) => onUpdate('dock_pos', v)}
          />

          <p className="mt-4 mb-1 text-[15px] font-bold text-[#FFD166]">
            📱 Schéma de ton écran d&apos;accueil
          </p>
          <Note>
            Coche uniquement les cases où tu as des applications pour que la neige s&apos;accumule
            uniquement dessus :
          </Note>
          <div className="my-2 flex gap-2">
            <button
              type="button"
              onClick={enableAllLedgeSlots}
              className="flex-1 rounded-[14px] bg-[#2E7D32]/85 px-3 py-1.5 text-[12px] font-bold text-white transition active:scale-[0.98]"
            >
              ✓ Tout cocher
            </button>
            <button
              type="button"
              onClick={disableAllLedgeSlots}
              className="flex-1 rounded-[14px] bg-[#37474F]/90 px-3 py-1.5 text-[12px] font-bold text-white transition active:scale-[0.98]"
            >
              ✕ Tout décocher
            </button>
          </div>
          <div
            className="mt-2 rounded-[18px] p-3"
            style={{
              backgroundColor: 'rgba(7, 18, 28, 0.72)',
              border: '1px solid rgba(255, 209, 102, 0.3)',
            }}
          >
            <div
              className="grid gap-1.5"
              style={{ gridTemplateColumns: `repeat(${gridColsCount}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: totalGridSlots }, (_, idx) => {
                const active = !disabledSet.has(idx);
                return (
                  <button
                    key={`g-${idx}`}
                    type="button"
                    onClick={() => toggleLedgeSlot(idx)}
                    className="flex h-10 flex-col items-center justify-center rounded-[10px] text-[11px] font-bold transition active:scale-95"
                    style={{
                      backgroundColor: active
                        ? 'rgba(134, 191, 245, 0.25)'
                        : 'rgba(255, 255, 255, 0.05)',
                      color: active ? '#EAF4FF' : 'rgba(255,255,255,0.32)',
                      border: `1.5px ${active ? 'solid #86BFF5' : 'dashed rgba(255,255,255,0.2)'}`,
                    }}
                    title={`Case ${idx + 1}`}
                  >
                    <span className="leading-none">{active ? '❄️ ✓' : '—'}</span>
                  </button>
                );
              })}
            </div>
            {settings.dock_n > 0 && (
              <>
                <div className="my-2 h-[1px] w-full bg-white/15" />
                <p className="mb-1.5 text-center text-[11px] font-semibold text-[#B9CFC3]">
                  Dock du bas
                </p>
                <div
                  className="grid gap-1.5"
                  style={{ gridTemplateColumns: `repeat(${settings.dock_n}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: settings.dock_n }, (_, k) => {
                    const idx = totalGridSlots + k;
                    const active = !disabledSet.has(idx);
                    return (
                      <button
                        key={`d-${idx}`}
                        type="button"
                        onClick={() => toggleLedgeSlot(idx)}
                        className="flex h-10 flex-col items-center justify-center rounded-[10px] text-[11px] font-bold transition active:scale-95"
                        style={{
                          backgroundColor: active
                            ? 'rgba(255, 209, 102, 0.24)'
                            : 'rgba(255, 255, 255, 0.05)',
                          color: active ? '#FFD166' : 'rgba(255,255,255,0.32)',
                          border: `1.5px ${active ? 'solid #FFD166' : 'dashed rgba(255,255,255,0.2)'}`,
                        }}
                        title={`Dock ${k + 1}`}
                      >
                        <span className="leading-none">{active ? '❄️ ✓' : '—'}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </Card>

        {/* Chasse-neige */}
        <Card
          title="🚜 Le chasse-neige"
          open={!!openSections.plow}
          onToggle={() => toggleSection('plow')}
        >
          <SettingImage src="/assets/plow.png" alt="Le chasse-neige" />
          <ToggleRow
            label="Passage au toucher en bas écran"
            checked={settings.tap_plow_on}
            onChange={(v) => onUpdate('tap_plow_on', v)}
          />
          <SliderRow
            label="Fréquence de passage"
            value={settings.plowfreq}
            max={4}
            format={(v) =>
              v === 0
                ? 'jamais'
                : v === 1
                  ? 'rare (~10 min)'
                  : v === 2
                    ? 'normale (~5 min)'
                    : v === 3
                      ? 'fréquente (~2 min)'
                      : 'très fréquente (~1 min)'
            }
            onChange={(v) => onUpdate('plowfreq', v)}
          />
          <SliderRow
            label="Vitesse de roulage"
            value={settings.plowspeed}
            max={100}
            onChange={(v) => onUpdate('plowspeed', v)}
          />
          <SliderRow
            label="Taille du chasse-neige"
            value={settings.size_plow}
            max={100}
            format={(v) => `${50 + v} %`}
            onChange={(v) => onUpdate('size_plow', v)}
          />
          <SliderRow
            label="Hauteur du sautillement"
            value={settings.plow_bounce}
            max={100}
            onChange={(v) => onUpdate('plow_bounce', v)}
          />
          <ToggleRow
            label="Neige soulevée derrière le chasse-neige"
            checked={settings.plow_wake}
            onChange={(v) => onUpdate('plow_wake', v)}
          />
          <ToggleRow
            label="Faire tout le tour de l'écran"
            checked={settings.plow_loop}
            onChange={(v) => onUpdate('plow_loop', v)}
          />
          <ActionButton
            label="Le faire passer maintenant"
            color="#2E7D32"
            onClick={() => {
              onTrigger('call_plow');
              showToast('Chasse-neige en route !');
            }}
          />
          <Note>
            Le gyrophare clignote, les roues tournent, l&apos;échappement fume et le tas de neige
            grossit pendant la traversée.
          </Note>
          <Note>Tu peux aussi l&apos;appeler en touchant le bas de l&apos;écran.</Note>
        </Card>

        {/* Yeti */}
        <Card
          title="🐾 Le Yéti"
          open={!!openSections.yeti}
          onToggle={() => toggleSection('yeti')}
          status={settings.yeti_on ? 'Activé' : 'Désactivé'}
          statusActive={settings.yeti_on}
        >
          <ToggleRow
            label="Yéti activé"
            checked={settings.yeti_on}
            onChange={(v) => onUpdate('yeti_on', v)}
          />
          <p className="mt-2.5 mb-1 text-[14px] text-[#F3F7F4]">
            Choisir le style du Yéti (10 modèles)
          </p>
          <HorizontalPreviewCarousel
            kind="yeti"
            options={YETI_STYLE_OPTIONS}
            value={settings.yeti_style}
            onChange={(v) => onUpdate('yeti_style', v)}
          />
          <SliderRow
            label="Fréquence d'apparition"
            value={settings.yeti_freq}
            max={3}
            format={freqLabel4}
            onChange={(v) => onUpdate('yeti_freq', v)}
          />
          <SliderRow
            label="Taille du yéti"
            value={settings.yeti_pct}
            max={140}
            onChange={(v) => onUpdate('yeti_pct', v)}
          />
          <SliderRow
            label="Vitesse de déplacement"
            value={settings.yeti_speed}
            max={100}
            onChange={(v) => onUpdate('yeti_speed', v)}
          />
          <ActionButton
            label="Faire surgir le yéti maintenant"
            color="#C62828"
            onClick={() => {
              if (!isSnowmanStanding()) {
                showToast('Le bonhomme doit être debout pour que le Yéti descende !');
                return;
              }
              onTrigger('call_yeti');
              showToast('Le Yéti descend en rappel !');
            }}
          />
          <Note>
            Le Yéti descend uniquement si le bonhomme de neige est debout (et jamais pile au-dessus
            de lui), puis le casse et remonte le long de la corde.
          </Note>
        </Card>

        {/* Lutins de Noel */}
        <Card
          title="🧝 Les lutins de Noël"
          open={!!openSections.elves}
          onToggle={() => toggleSection('elves')}
          status={settings.elves_on ? 'Activés' : 'Désactivés'}
          statusActive={settings.elves_on}
        >
          <ToggleRow
            label="Lutins activés"
            checked={settings.elves_on}
            onChange={(v) => onUpdate('elves_on', v)}
          />
          <p className="mt-2.5 mb-1 text-[14px] text-[#F3F7F4]">
            Choisir le modèle des lutins (10 styles)
          </p>
          <HorizontalPreviewCarousel
            kind="elf"
            options={ELF_STYLE_OPTIONS}
            value={settings.elf_style}
            onChange={(v) => onUpdate('elf_style', v)}
          />
          <p className="mt-2.5 mb-1 text-[14px] text-[#F3F7F4]">
            Action des lutins
          </p>
          <ChoiceGrid
            options={['Boules de neige', 'Mini bonhomme', 'Pousser bonhomme', 'Au hasard']}
            value={settings.elf_mode}
            cols={2}
            onChange={(v) => onUpdate('elf_mode', v)}
          />
          <SliderRow
            label="Taille du splash de neige"
            value={settings.splat_size}
            max={100}
            format={(v) => `${50 + v} %`}
            onChange={(v) => onUpdate('splat_size', v)}
          />
          <SliderRow
            label="Temps entre les visites"
            value={settings.elf_interval}
            max={59}
            format={(v) => `${1 + v} min`}
            onChange={(v) => onUpdate('elf_interval', v)}
          />
          <SliderRow
            label="Vitesse de déplacement"
            value={settings.elf_speed}
            max={100}
            format={(v) => `${30 + Math.floor((140 * v) / 100)} %`}
            onChange={(v) => onUpdate('elf_speed', v)}
          />
          <SliderRow
            label="Taille des lutins"
            value={settings.elf_size}
            max={100}
            format={(v) => `${25 + Math.floor((125 * v) / 100)} %`}
            onChange={(v) => onUpdate('elf_size', v)}
          />
          <ActionButton
            label="Faire venir les lutins maintenant"
            color="#2E7D32"
            onClick={() => {
              if (settings.elf_mode === 2 && !isSnowmanStanding()) {
                showToast('Le bonhomme doit être debout pour que les lutins le poussent !');
                return;
              }
              onTrigger('call_elves');
              showToast('Les lutins arrivent !');
            }}
          />
          <Note>
            Les lutins peuvent lancer des boules de neige, construire un mini bonhomme ou pousser le
            bonhomme de neige un peu à droite et à gauche au sol avant de repartir. À deux, deux
            modèles différents s&apos;entraident !
          </Note>
        </Card>

        {/* Pere Noel */}
        <Card
          title="🎅 Le Père Noël"
          open={!!openSections.santa}
          onToggle={() => toggleSection('santa')}
          status={settings.santa_on ? 'Activé' : 'Désactivé'}
          statusActive={settings.santa_on}
        >
          <SettingImage src="/assets/arrival_1.png" alt="Le Père Noël" />
          <ToggleRow
            label="Père Noël activé"
            checked={settings.santa_on}
            onChange={(v) => onUpdate('santa_on', v)}
          />
          <ToggleRow
            label="Cloche / boule interactive"
            checked={settings.bell_on}
            onChange={(v) => onUpdate('bell_on', v)}
          />
          <p className="mt-2.5 mb-1 text-[14px] text-[#F3F7F4]">
            Cloches, grelots (10) &amp; boules de Noël (5)
          </p>
          <HorizontalPreviewCarousel
            kind="bell"
            options={BELL_STYLE_OPTIONS}
            value={settings.bell_style}
            onChange={(v) => onUpdate('bell_style', v)}
          />
          <SliderRow
            label="Position horizontale (gauche ↔ droite)"
            value={settings.bell_x}
            max={100}
            onChange={(v) => onUpdate('bell_x', v)}
          />
          <SliderRow
            label="Hauteur sur l'écran (haut ↔ bas)"
            value={settings.bell_y}
            max={90}
            onChange={(v) => onUpdate('bell_y', v)}
          />
          <SliderRow
            label="Longueur de la ficelle"
            value={settings.bell_cord}
            max={100}
            onChange={(v) => onUpdate('bell_cord', v)}
          />
          <SliderRow
            label="Fréquence de passage"
            value={settings.santa_freq}
            max={3}
            format={freqLabel4}
            onChange={(v) => onUpdate('santa_freq', v)}
          />
          <SliderRow
            label="Vitesse du traîneau"
            value={settings.santa_speed}
            max={100}
            format={(v) => `${100 + 2 * v} dp/s`}
            onChange={(v) => onUpdate('santa_speed', v)}
          />
          <SliderRow
            label="Hauteur du passage"
            value={settings.santa_height}
            max={100}
            format={(v) => `${5 + Math.floor((55 * v) / 100)} % de l’écran`}
            onChange={(v) => onUpdate('santa_height', v)}
          />
          <SliderRow
            label="Nombre de cadeaux"
            value={settings.santa_gifts}
            min={1}
            max={10}
            format={(v) => `${v}`}
            onChange={(v) => onUpdate('santa_gifts', v)}
          />
          <ActionButton
            label="Faire passer le traîneau maintenant"
            color="#C62828"
            onClick={() => {
              onTrigger('call_santa');
              showToast('Le traîneau passe dans le ciel !');
            }}
          />
          <Note>
            Le Père Noël traverse le ciel en traîneau avec ses rennes et laisse tomber des cadeaux.
            Appuie sur la cloche ou la boule à neige à l&apos;endroit choisi sur l&apos;écran pour
            lancer son passage, ou sur un cadeau au sol pour le faire exploser en feu
            d&apos;artifice multicolore !
          </Note>
        </Card>

        {/* Bonhomme de neige */}
        <Card
          title="⛄ Le bonhomme de neige"
          open={!!openSections.snowman}
          onToggle={() => toggleSection('snowman')}
          status={settings.snowman_on ? 'Visible' : 'Masqué'}
          statusActive={settings.snowman_on}
        >
          <ToggleRow
            label="Bonhomme de neige visible"
            checked={settings.snowman_on}
            onChange={(v) => onUpdate('snowman_on', v)}
          />
          <p className="mt-2.5 mb-1 text-[14px] text-[#F3F7F4]">
            Position par rapport aux applications
          </p>
          <ChoiceGrid
            options={['Derrière les applications', 'Devant les applications']}
            value={settings.snowman_front ? 1 : 0}
            cols={2}
            onChange={(v) => onUpdate('snowman_front', v === 1)}
          />
          <p className="mt-2.5 mb-1 text-[14px] text-[#F3F7F4]">
            Choisir le bonhomme de neige à 3 boules (5 modèles)
          </p>
          <HorizontalPreviewCarousel
            kind="snowman"
            options={SNOWMAN_STYLE_OPTIONS}
            value={settings.snowman_style}
            onChange={(v) => onUpdate('snowman_style', v)}
          />
          <SliderRow
            label="Taille du bonhomme de neige"
            value={settings.size_snowman}
            max={100}
            format={(v) => `${50 + v} %`}
            onChange={(v) => onUpdate('size_snowman', v)}
          />
          <SliderRow
            label="Sensibilité aux chocs"
            value={settings.shake}
            max={100}
            onChange={(v) => onUpdate('shake', v)}
          />
          <ActionButton
            label="Secouer / faire tomber le bonhomme"
            color="#C62828"
            onClick={() => {
              onTrigger('call_shake');
              showToast('Secousse déclenchée !');
            }}
          />
          <Note>
            La nuit, il tient une lanterne dorée qui éclaire la neige ; le jour, il porte des
            lunettes de soleil. Déplace-le n&apos;importe où à l&apos;écran : il reste droit en
            s&apos;inclinant légèrement vers ton mouvement, retombe toujours droit au sol quand tu le
            lâches, et se casse puis se reconstruit si tu le lâches au-dessus de la moitié de
            l&apos;écran !
          </Note>
        </Card>

        {/* Inclinaison */}
        <Card
          title="📱 Inclinaison"
          open={!!openSections.tilt}
          onToggle={() => toggleSection('tilt')}
        >
          <ToggleRow
            label="La neige du sol glisse dans le coin"
            checked={settings.tilt_snow}
            onChange={(v) => onUpdate('tilt_snow', v)}
          />
          <ToggleRow
            label="Le bonhomme de neige roule dans le coin"
            checked={settings.tilt_man}
            onChange={(v) => onUpdate('tilt_man', v)}
          />
          <ToggleRow
            label="La neige des icônes glisse en poudreuse"
            checked={settings.tilt_ledge}
            onChange={(v) => onUpdate('tilt_ledge', v)}
          />
          <SliderRow
            label="Sensibilité à l'inclinaison"
            value={settings.tilt_sens}
            max={100}
            onChange={(v) => onUpdate('tilt_sens', v)}
          />
          <SliderRow
            label="Simuler l'inclinaison (bureau)"
            value={settings.sim_tilt}
            min={-100}
            max={100}
            format={(v) => (v === 0 ? 'plat (0 %)' : `${v > 0 ? '+' : ''}${v} %`)}
            onChange={(v) => onUpdate('sim_tilt', v)}
          />
          {settings.sim_tilt !== 0 && (
            <ActionButton
              label="Remettre à plat"
              color="#37474F"
              onClick={() => onUpdate('sim_tilt', 0)}
            />
          )}
          <Note>
            Penche vers la droite ou vers la gauche : la neige glisse et s&apos;entasse dans le
            coin le plus bas, et le bonhomme de neige roule.
          </Note>
        </Card>
      </div>
    </div>
  );
};
