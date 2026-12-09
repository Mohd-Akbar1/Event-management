import { cva } from 'class-variance-authority'
import { cn } from '@/utils/cn'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-[#6758E8]/10 text-[#6758E8]',
        secondary: 'border-transparent bg-[#EEF0F6] text-[#202438]',
        success: 'border-transparent bg-[#16A34A]/12 text-[#16A34A]',
        warning: 'border-transparent bg-[#F59E0B]/15 text-[#B45309]',
        destructive: 'border-transparent bg-[#EF4444]/12 text-[#EF4444]',
        outline: 'border-gray-200 text-[#777F91] bg-white',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
