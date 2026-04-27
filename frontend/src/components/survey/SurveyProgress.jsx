import { cn } from '@/lib/utils';

export default function SurveyProgress({ current, total }) {
  return (
    <div className="flex items-center justify-center gap-2">
      {Array.from({ length: total }).map((_, i) => {
        const active = i === current;
        const done = i < current;
        return (
          <span
            key={i}
            className={cn(
              'h-1.5 rounded-pill transition-all',
              active && 'w-8 bg-sage-700',
              done && 'w-4 bg-sage-400',
              !active && !done && 'w-4 bg-sage-200'
            )}
          />
        );
      })}
    </div>
  );
}
