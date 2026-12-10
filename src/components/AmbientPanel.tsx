import { useEffect, useRef, useState } from 'react';
import { CloudRain, Coffee, Headphones, Waves } from 'lucide-react';
import type { ReactNode } from 'react';
import { useI18n } from '../i18n';
import type { Key } from '../i18n';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { AmbientEngine } from '../lib/ambient';
import type { Ambience } from '../lib/ambient';

const OPTIONS: { id: Ambience; label: Key; icon: ReactNode }[] = [
  { id: 'rain', label: 'ambRain', icon: <CloudRain className="h-4 w-4" /> },
  { id: 'brown', label: 'ambBrown', icon: <Waves className="h-4 w-4" /> },
  { id: 'cafe', label: 'ambCafe', icon: <Coffee className="h-4 w-4" /> },
];

interface Pref {
  kind: Ambience;
  volume: number;
}

export default function AmbientPanel() {
  const { t } = useI18n();
  const [pref, setPref] = useLocalStorage<Pref>('fp.ambient', { kind: 'rain', volume: 0.5 });
  const [on, setOn] = useState(false);
  const engine = useRef<AmbientEngine | null>(null);
  const supported = AmbientEngine.supported();

  const get = () => (engine.current ??= new AmbientEngine());

  // Sayfa kapanırken veya bileşen kaldırılırken AudioContext serbest bırakılır.
  useEffect(() => {
    const release = () => {
      engine.current?.dispose();
      engine.current = null;
    };
    window.addEventListener('pagehide', release);
    return () => {
      window.removeEventListener('pagehide', release);
      release();
    };
  }, []);

  function toggle() {
    if (on) {
      setOn(false);
      engine.current?.stop();
    } else {
      setOn(true);
      void get().play(pref.kind, pref.volume);
    }
  }

  function choose(kind: Ambience) {
    setPref((p) => ({ ...p, kind }));
    if (on) void get().play(kind, pref.volume);
  }

  function volume(v: number) {
    setPref((p) => ({ ...p, volume: v }));
    engine.current?.setVolume(v);
  }

  return (
    <section className="card space-y-3 p-4" aria-label={t('ambientTitle')}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
          <Headphones className="h-4 w-4 text-sage-600 dark:text-sage-400" aria-hidden />
          {t('ambientTitle')}
        </h2>
        <button
          role="switch"
          aria-checked={on}
          aria-label={t('ambientToggle')}
          title={t('ambientToggle')}
          disabled={!supported}
          onClick={toggle}
          className={`relative h-6 w-11 shrink-0 rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 disabled:opacity-50 ${
            on ? 'bg-sage-600 dark:bg-sage-400' : 'bg-paper-300 dark:bg-ink-600'
          }`}
        >
          <span
            className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform dark:bg-ink-950 ${
              on ? 'translate-x-5 dark:bg-ink-950' : 'dark:bg-paper-100'
            }`}
          />
        </button>
      </div>

      {!supported ? (
        <p className="muted text-sm">{t('ambientUnsupported')}</p>
      ) : (
        <>
          <div role="group" aria-label={t('ambientTitle')} className="grid grid-cols-3 gap-1.5">
            {OPTIONS.map((o) => (
              <button
                key={o.id}
                onClick={() => choose(o.id)}
                aria-pressed={pref.kind === o.id}
                className={`chip flex flex-col items-center gap-1 !rounded-xl !px-1 !py-2 text-xs ${pref.kind === o.id ? 'chip-on' : ''}`}
              >
                {o.icon}
                <span className="leading-tight">{t(o.label)}</span>
              </button>
            ))}
          </div>
          <label className="block space-y-1">
            <span className="muted text-xs">{t('ambientVolume')}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(pref.volume * 100)}
              onChange={(e) => volume(Number(e.target.value) / 100)}
              className="w-full accent-sage-600 dark:accent-sage-400"
            />
          </label>
        </>
      )}
    </section>
  );
}
