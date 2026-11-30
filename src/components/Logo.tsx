import { cn } from '@/lib/utils';

export default function Logo({ className = "w-8 h-8", hideText = false }: { className?: string, hideText?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <img
        src="/brand/floraxen-mark.png"
        alt="Floraxen Labs"
        width={505}
        height={512}
        className={cn(className, "object-contain shrink-0 aspect-square")}
      />
      {!hideText && (
        <span className="font-bold text-xl tracking-tight text-heading">
          Floraxen<span className="text-primary">Labs</span>
        </span>
      )}
    </div>
  );
}
