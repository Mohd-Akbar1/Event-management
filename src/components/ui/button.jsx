import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva } from 'class-variance-authority'
import { cn } from '@/utils/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6758E8]/40 disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-[#6758E8] text-white shadow-xs hover:bg-[#5747D6]',
        destructive: 'bg-[#EF4444] text-white shadow-xs hover:bg-[#DC2626]',
        outline:
          'border border-gray-200 bg-white text-[#202438] shadow-xs hover:bg-gray-50 hover:text-[#202438]',
        secondary: 'bg-[#EEF0F6] text-[#202438] hover:bg-[#E2E5EF]',
        ghost: 'text-[#202438] hover:bg-gray-100',
        link: 'text-[#6758E8] underline-offset-4 hover:underline',
        success: 'bg-[#16A34A] text-white shadow-xs hover:bg-[#15803D]',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-sm px-3 text-xs',
        lg: 'h-11 rounded-sm px-6 text-sm',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
