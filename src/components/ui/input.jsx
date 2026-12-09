import * as React from 'react'
import { cn } from '@/utils/cn'

const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        'flex h-9 w-full rounded-sm border border-gray-200 bg-white px-3 py-1.5 text-sm text-[#202438] shadow-2xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#777F91]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6758E8]/30 focus-visible:border-[#6758E8] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60',
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Input.displayName = 'Input'

export { Input }
