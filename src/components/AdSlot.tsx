export const SHOW_ADS = false;

interface AdSlotProps {
  variant: 'leaderboard' | 'rectangle';
  slotId: string;
  className?: string;
}

/**
 * Fixed-height AdSense-compliant container engineered for 0.00 CLS.
 * Strictly labeled "Advertisement" with explicit minimum dimensions.
 */
export function AdSlot({ variant, slotId, className = '' }: AdSlotProps) {
  if (!SHOW_ADS) {
    return null;
  }
  const dimensions =
    variant === 'leaderboard'
      ? 'min-h-[90px] h-[90px] w-full'
      : 'min-h-[250px] h-[250px] w-full';

  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot={slotId}
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-100/70 px-4 text-center dark:border-slate-800 dark:bg-slate-900/50 ${dimensions} ${className}`}
      style={{ contain: 'layout size' }}
    >
      <span className="text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
        Advertisement
      </span>
      <span className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
        {variant === 'leaderboard'
          ? 'Reserved 728×90 Leaderboard Slot (0.00 CLS)'
          : 'Reserved 300×250 Display Slot (0.00 CLS)'}
      </span>
    </aside>
  );
}
