import { Badge } from '@/components/ui/badge'

const STATUS_CONFIG = {
  published: { label: 'Published', variant: 'success', dot: 'bg-[#16A34A]' },
  draft: { label: 'Draft', variant: 'warning', dot: 'bg-[#F59E0B]' },
  closed: { label: 'Closed', variant: 'secondary', dot: 'bg-[#777F91]' },
  cancelled: { label: 'Cancelled', variant: 'destructive', dot: 'bg-[#EF4444]' },
}

export function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.draft
  return (
    <Badge variant={cfg.variant} className="gap-1.5">
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </Badge>
  )
}
