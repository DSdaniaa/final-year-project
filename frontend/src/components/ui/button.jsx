'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium tracking-wide transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'rounded-pill bg-ink-900 text-cream-50 shadow-pill hover:scale-[1.02] hover:shadow-lift active:scale-[0.98]',
        outline:
          'rounded-pill border border-sage-700 text-sage-700 bg-transparent hover:bg-sage-50',
        sage:
          'rounded-pill bg-sage-700 text-cream-50 hover:bg-sage-800 shadow-soft',
        blush:
          'rounded-pill bg-blush-300 text-ink-900 hover:bg-blush-400 shadow-soft',
        ghost: 'rounded-pill text-ink-700 hover:bg-cream-300/40',
        link: 'text-sage-700 underline-offset-4 hover:underline',
      },
      size: {
        default: 'px-8 py-4 min-h-[52px]',
        sm: 'px-5 py-2.5 text-sm min-h-[40px]',
        lg: 'px-10 py-5 text-lg min-h-[60px]',
        icon: 'h-11 w-11 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
