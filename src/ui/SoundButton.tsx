import { Volume2, VolumeX } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { sound } from '../audio/player';

/** Turns the sound on and off. It is off until the visitor asks for it. */
export function SoundButton() {
  const on = useSyncExternalStore(sound.subscribe, sound.isOn);
  const Icon = on ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      className="icon-button sound"
      aria-label="声音"
      aria-pressed={on}
      title={on ? '关掉声音' : '打开声音'}
      onClick={() => sound.set(!on)}
    >
      <Icon size={24} strokeWidth={1.4} aria-hidden />
    </button>
  );
}
