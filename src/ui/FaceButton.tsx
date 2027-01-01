import * as Dialog from '@radix-ui/react-dialog';
import { Type } from 'lucide-react';
import { useRef } from 'react';
import { FACES } from '../engine/fonts';
import { setFace, useFace } from './useFace';

interface Props {
  /** A line of the poem, to show each typeface with. */
  sample: string;
  /** Room for the desktop layout: a panel under the button instead of a sheet at the bottom. */
  wide: boolean;
}

/** 字体: choose the typeface of the poems. The poem stays in view and changes at once. */
export function FaceButton({ sample, wide }: Props) {
  const face = useFace();
  const list = useRef<HTMLDivElement>(null);
  return (
    <Dialog.Root>
      <Dialog.Trigger className="icon-button face-button" aria-label="字体，换一种字体读诗" title="字体">
        <Type size={24} strokeWidth={1.4} aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        {/* Takes the tap that closes the sheet, so it does not also stir the picture. */}
        <Dialog.Overlay className="faces-overlay" />
        <Dialog.Content
          className={wide ? 'faces panel' : 'faces'}
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            list.current?.querySelector<HTMLInputElement>('input:checked')?.focus();
          }}
        >
          <header>
            <Dialog.Title>字体</Dialog.Title>
            <Dialog.Close className="text-button">完成</Dialog.Close>
          </header>
          <div role="radiogroup" aria-label="诗的字体" ref={list}>
            {FACES.map((f) => (
              <label key={f.id}>
                <input
                  type="radio"
                  name="face"
                  aria-label={f.name}
                  checked={f === face}
                  onChange={() => setFace(f)}
                />
                <span
                  className="face-sample"
                  aria-hidden
                  style={{
                    fontFamily: f.css,
                    fontWeight: f.weight,
                    fontSize: Math.round(23 * Math.min(f.scale, 1.35)),
                  }}
                >
                  {sample}
                </span>
                <span className="face-name">{f.name}</span>
              </label>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
