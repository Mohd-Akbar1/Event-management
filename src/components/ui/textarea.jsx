import * as React from 'react'
import { cn } from '@/utils/cn'

const Textarea = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        'flex min-h-[84px] w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-[#202438] shadow-2xs placeholder:text-[#777F91]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6758E8]/30 focus-visible:border-[#6758E8] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60',
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = 'Textarea'

export { Textarea }
