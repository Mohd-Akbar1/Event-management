import { DayPicker } from 'react-day-picker'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utils/cn'

function Calendar({ className, classNames, showOutsideDays = true, ...props }) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-2', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row gap-4',
        month: 'space-y-3',
        month_caption: 'flex justify-center pt-1 relative items-center',
        caption_label: 'text-sm font-semibold text-[#202438]',
        nav: 'space-x-1 flex items-center',
        button_previous:
          'absolute left-1 h-7 w-7 bg-transparent p-0 opacity-70 hover:opacity-100 inline-flex items-center justify-center rounded-md border border-gray-200 hover:bg-gray-50 cursor-pointer',
        button_next:
          'absolute right-1 h-7 w-7 bg-transparent p-0 opacity-70 hover:opacity-100 inline-flex items-center justify-center rounded-md border border-gray-200 hover:bg-gray-50 cursor-pointer',
        month_grid: 'w-full border-collapse space-y-1',
        weekdays: 'flex',
        weekday: 'text-[#777F91] rounded-md w-8 font-normal text-[0.75rem]',
        week: 'flex w-full mt-1.5',
        day: 'h-8 w-8 text-center text-sm p-0 relative focus-within:relative focus-within:z-20',
        day_button:
          'h-8 w-8 p-0 font-normal rounded-md hover:bg-[#6758E8]/10 hover:text-[#6758E8] inline-flex items-center justify-center cursor-pointer',
        selected:
          'bg-[#6758E8] text-white hover:bg-[#6758E8] hover:text-white rounded-md',
        today: 'bg-[#EEF0F6] text-[#202438] font-semibold rounded-md',
        outside: 'text-gray-300 opacity-50',
        disabled: 'text-gray-300 opacity-50',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === 'left' ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          ),
      }}
      {...props}
    />
  )
}
Calendar.displayName = 'Calendar'

export { Calendar }
