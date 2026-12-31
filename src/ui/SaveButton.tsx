import * as Dialog from '@radix-ui/react-dialog';
import { Camera } from 'lucide-react';
import { useState } from 'react';

interface Props {
  /** Make the picture, as a data URL. */
  take: () => string;
  /** What the picture shows. */
  alt: string;
  /** Room for the desktop layout, where there is a mouse to save with. */
  wide: boolean;
}

/** The camera, and the picture it takes, ready to be saved. */
export function SaveButton({ take, alt, wide }: Props) {
  const [shot, setShot] = useState('');
  return (
    <Dialog.Root open={!!shot} onOpenChange={(open) => !open && setShot('')}>
      <button
        type="button"
        className="icon-button camera"
        aria-label="保存图片"
        onClick={() => setShot(take())}
      >
        <Camera size={24} strokeWidth={1.4} aria-hidden />
      </button>
      <Dialog.Portal>
        <Dialog.Content className="save" aria-describedby={undefined}>
          <Dialog.Title>{wide ? '右键点图片，另存为' : '长按图片保存'}</Dialog.Title>
          {shot && <img src={shot} alt={alt} />}
          <Dialog.Close className="button">返回</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
