import React from 'react';
import Image from 'next/image';
import type { Signatory } from '~types/natal';

export interface SignatureBlockProps {
  signatory: Signatory;
}

/**
 * Memoized signature block preserving legible alignment inside the 2-column endorsement sheet.
 */
export const SignatureBlock: React.FC<SignatureBlockProps> = React.memo(
  ({ signatory }) => {
    return (
      <div className="flex min-w-0 w-full flex-col items-center text-center">
        <p className="min-h-[32px] break-words text-xs font-bold leading-tight text-slate-800 sm:text-sm">
          {signatory.role}
        </p>
        {signatory.titleNote && (
          <p className="break-words text-[11px] text-slate-600 sm:text-xs">
            {signatory.titleNote}
          </p>
        )}
        <div className="relative my-1.5 flex h-14 w-full max-w-[145px] items-center justify-center sm:h-20 sm:max-w-[180px]">
          <Image
            src={signatory.signatureImage}
            alt={`Tanda tangan ${signatory.role} (${signatory.name})`}
            width={180}
            height={76}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="w-full max-w-[175px] border-t border-amber-700/45 pt-1.5">
          <p className="break-words text-xs font-bold leading-snug text-primary underline decoration-amber-500/45 underline-offset-2 sm:text-sm">
            {signatory.name}
          </p>
        </div>
      </div>
    );
  },
);

SignatureBlock.displayName = 'SignatureBlock';

export default SignatureBlock;
