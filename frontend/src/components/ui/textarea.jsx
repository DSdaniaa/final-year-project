import * as React from 'react';
import { cn } from '@/lib/utils';

const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'flex min-h-[100px] w-full rounded-2xl bg-cream-100 dark:bg-sage-800 px-5 py-4',
      'font-sans text-base text-ink-700 dark:text-cream-100',
      'placeholder:text-ink-500/50',
      'border border-transparent transition-all resize-none',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-400/40 focus-visible:bg-cream-50',
      'disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export { Textarea };
