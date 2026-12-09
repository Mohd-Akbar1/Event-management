import { cn } from '@/utils/cn'

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-white px-6 py-12 text-center',
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#6758E8]/10 text-[#6758E8]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-[#202438]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-[#777F91]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
