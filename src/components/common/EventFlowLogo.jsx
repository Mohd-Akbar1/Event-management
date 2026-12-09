import { cn } from '@/utils/cn'

export function EventFlowLogo({ variant = 'light', size = 'md', className }) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8'
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg'
  const textColor = variant === 'light' ? 'text-white' : 'text-[#202438]'

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          'flex items-center justify-center rounded-xl bg-[#6758E8] text-white shadow-sm',
          iconSize
        )}
      >
        <svg viewBox="0 0 24 24" className="h-4/6 w-4/6" fill="none">
          <path
            d="M5 7.5C5 6.119 6.119 5 7.5 5H16.5C17.881 5 19 6.119 19 7.5V9.5C17.619 9.5 16.5 10.619 16.5 12C16.5 13.381 17.619 14.5 19 14.5V16.5C19 17.881 17.881 19 16.5 19H7.5C6.119 19 5 17.881 5 16.5V14.5C6.381 14.5 7.5 13.381 7.5 12C7.5 10.619 6.381 9.5 5 9.5V7.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
      </div>
      <span className={cn('font-bold tracking-tight', textSize, textColor)}>
        Event<span className="text-[#6758E8]">Flow</span>
      </span>
    </div>
  )
}
