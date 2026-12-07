import { ArrowDown } from 'lucide-react';

interface ScrollIndicatorProps {
  onClick: () => void;
}

export function ScrollIndicator({ onClick }: ScrollIndicatorProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Gulir ke bagian koleksi undangan"
      className="group inline-flex flex-col items-center gap-2 text-[#FBF9F2]/85 hover:text-white transition-colors duration-200 focus-visible:rounded-full p-2"
    >
      <span className="text-[11px] tracking-[0.22em] uppercase font-medium">
        Gulir
      </span>
      <span className="scroll-cue-anim inline-flex items-center justify-center w-8 h-8 rounded-full border border-white/30 group-hover:border-white/70 transition-colors">
        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
      </span>
    </button>
  );
}
