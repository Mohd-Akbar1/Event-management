import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  Globe,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { eventService } from '@/services/eventService'
import { builderService } from '@/services/builderService'
import { createSectionPreset } from '@/services/mockData'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/utils/cn'
import { LandingPageRenderer } from './LandingPageRenderer'
import { SectionPropertiesEditor } from './SectionPropertiesEditor'

const AVAILABLE_SECTIONS = [
  { type: 'hero', label: 'Hero Banner' },
  { type: 'about', label: 'About the Event' },
  { type: 'schedule', label: 'Event Schedule' },
  { type: 'speakers', label: 'Speakers & Guests' },
  { type: 'sponsors', label: 'Sponsors' },
  { type: 'venue', label: 'Venue Details' },
  { type: 'faqs', label: 'FAQs' },
  { type: 'contact', label: 'Contact Information' },
]

export function LandingPageBuilderPage() {
  const { id } = useParams()
  const { organization } = useAuth()
  const navigate = useNavigate()

  const [event, setEvent] = useState(null)
  const [config, setConfig] = useState(null)
  const [selectedSectionId, setSelectedSectionId] = useState(null)
  const [device, setDevice] = useState('desktop')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)

  useEffect(() => {
    if (!id || !organization) return
    async function load() {
      setLoading(true)
      const evt = await eventService.getById(id, organization.id)
      if (!evt) {
        toast.error('Event not found')
        navigate('/events')
        return
      }
      const cfg = await builderService.getConfig(evt.id, evt)
      setEvent(evt)
      setConfig(cfg)
      setSelectedSectionId(cfg.sections[0]?.id || null)
      setLoading(false)
    }
    load()
  }, [id, organization, navigate])

  const selectedSection = config?.sections.find((s) => s.id === selectedSectionId) || null

  const updateSection = (updated) => {
    if (!config) return
    setConfig({
      ...config,
      sections: config.sections.map((s) => (s.id === updated.id ? updated : s)),
    })
  }

  const handleAddSection = (type) => {
    if (!config || !event) return
    const nextSection = createSectionPreset(type, event, config.sections.length)
    setConfig({
      ...config,
      sections: [...config.sections, nextSection],
    })
    setSelectedSectionId(nextSection.id)
    toast.success(`Added ${type} section`)
  }

  const handleRemoveSection = (sectionId) => {
    if (!config) return
    if (config.sections.length <= 1) {
      toast.error('Your landing page needs at least one section.')
      return
    }
    const nextSections = config.sections
      .filter((s) => s.id !== sectionId)
      .map((s, idx) => ({ ...s, order: idx }))
    setConfig({ ...config, sections: nextSections })
    if (selectedSectionId === sectionId) {
      setSelectedSectionId(nextSections[0]?.id || null)
    }
  }

  const handleMoveSection = (index, direction) => {
    if (!config) return
    const target = index + direction
    if (target < 0 || target >= config.sections.length) return
    const next = [...config.sections]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    setConfig({
      ...config,
      sections: next.map((s, idx) => ({ ...s, order: idx })),
    })
  }

  const handleTemplateChange = (template) => {
    if (!config) return
    const primaryColor =
      template === 'editorial-summit'
        ? '#4F46E5'
        : template === 'minimal-clean'
          ? '#0F172A'
          : '#6758E8'
    setConfig({
      ...config,
      template,
      primaryColor,
      sections: config.sections.map((s) => ({
        ...s,
        style: { ...s.style, accentColor: primaryColor },
      })),
    })
    toast.success(`Switched theme to ${template.replace('-', ' ')}`)
  }

  const handleSave = async (publishAfter = false) => {
    if (!event || !config) return
    setSaving(true)
    const saved = await builderService.saveConfig(event.id, config)
    setConfig(saved)
    if (publishAfter) {
      const updatedEvt = await eventService.updateStatus(event.id, 'published')
      setEvent(updatedEvt)
      toast.success(`Landing page saved & published at /event/${updatedEvt.slug}`)
    } else {
      toast.success('Landing page changes saved')
    }
    setSaving(false)
  }

  if (loading || !event || !config) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-14 rounded-xl" />
        <div className="grid grid-cols-12 gap-4">
          <Skeleton className="col-span-3 h-[640px] rounded-xl" />
          <Skeleton className="col-span-6 h-[640px] rounded-xl" />
          <Skeleton className="col-span-3 h-[640px] rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="-m-4 sm:-m-6 lg:-m-8 flex h-[calc(100vh-4rem)] flex-col bg-[#F5F6FA]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/events/${event.id}/registrations`)}
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="h-5 w-px bg-gray-200 hidden sm:block" />
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-[#202438]">{event.name}</h1>
            <p className="text-[11px] text-[#777F91]">Landing Page Builder</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-gray-200 bg-[#F5F6FA] p-0.5">
            <button
              type="button"
              onClick={() => setDevice('desktop')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer',
                device === 'desktop'
                  ? 'bg-white text-[#6758E8] shadow-2xs'
                  : 'text-[#777F91] hover:text-[#202438]'
              )}
              title="Desktop preview"
            >
              <Monitor className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer',
                device === 'mobile'
                  ? 'bg-white text-[#6758E8] shadow-2xs'
                  : 'text-[#777F91] hover:text-[#202438]'
              )}
              title="Mobile preview"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Mobile</span>
            </button>
          </div>

          <Select value={config.template} onValueChange={handleTemplateChange}>
            <SelectTrigger className="h-8 w-40 text-xs hidden sm:flex">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="modern-tech">Modern Tech</SelectItem>
              <SelectItem value="editorial-summit">Editorial Summit</SelectItem>
              <SelectItem value="minimal-clean">Minimal Clean</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setPreviewOpen(true)}>
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => handleSave(false)}
          >
            <Save className="h-3.5 w-3.5" />
            Save
          </Button>
          <Button type="button" size="sm" disabled={saving} onClick={() => handleSave(true)}>
            <Globe className="h-3.5 w-3.5" />
            {event.status === 'published' ? 'Update Live' : 'Publish'}
          </Button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        <aside className="lg:col-span-3 border-r border-gray-200 bg-white flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#777F91]">Sections</p>
              <p className="text-[11px] text-[#777F91]">
                {config.sections.filter((s) => s.enabled).length} active of {config.sections.length}
              </p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="outline" className="h-8 text-xs">
                  <Plus className="h-3.5 w-3.5 text-[#6758E8]" />
                  Add Section
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {AVAILABLE_SECTIONS.map((item) => (
                  <DropdownMenuItem key={item.type} onClick={() => handleAddSection(item.type)}>
                    <Plus className="h-3.5 w-3.5 text-[#6758E8]" />
                    <span>{item.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {config.sections.map((section, idx) => {
              const isSelected = section.id === selectedSectionId
              return (
                <div
                  key={section.id}
                  onClick={() => setSelectedSectionId(section.id)}
                  className={cn(
                    'rounded-xl border p-3 transition-all cursor-pointer',
                    isSelected
                      ? 'border-[#6758E8] bg-[#6758E8]/6 shadow-2xs'
                      : 'border-gray-200 bg-white hover:border-gray-300',
                    !section.enabled && 'opacity-55'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#6758E8]">
                        {section.type}
                      </span>
                      <p className="truncate text-xs font-semibold text-[#202438]">
                        {section.title}
                      </p>
                    </div>
                    <Switch
                      checked={section.enabled}
                      onClick={(e) => e.stopPropagation()}
                      onCheckedChange={(checked) => updateSection({ ...section, enabled: checked })}
                      aria-label={`Toggle ${section.title}`}
                    />
                  </div>

                  <div className="mt-2.5 flex items-center justify-between border-t border-gray-100 pt-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleMoveSection(idx, -1)
                        }}
                        className="rounded p-1 text-[#777F91] hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                        title="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === config.sections.length - 1}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleMoveSection(idx, 1)
                        }}
                        className="rounded p-1 text-[#777F91] hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                        title="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemoveSection(section.id)
                      }}
                      className="rounded p-1 text-[#EF4444] hover:bg-red-50 cursor-pointer"
                      title="Remove section"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </aside>

        <section className="lg:col-span-6 overflow-y-auto bg-[#E9ECF4] p-4 sm:p-6">
          <div
            className={cn(
              'mx-auto overflow-hidden rounded-2xl border border-gray-300/80 bg-white shadow-xl transition-all duration-200',
              device === 'mobile' ? 'max-w-[390px]' : 'w-full'
            )}
          >
            <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-4 py-2 text-[11px] text-[#777F91]">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="truncate font-mono text-[10px]">
                eventflow.app/event/{event.slug}
              </span>
              <span className="text-[10px] uppercase font-semibold">{device}</span>
            </div>

            <LandingPageRenderer
              event={event}
              config={config}
              isBuilderPreview
              isMobilePreview={device === 'mobile'}
              selectedSectionId={selectedSectionId}
              onSelectSection={setSelectedSectionId}
            />
          </div>
        </section>

        <aside className="lg:col-span-3 border-l border-gray-200 bg-white overflow-hidden">
          <SectionPropertiesEditor section={selectedSection} onChange={updateSection} />
        </aside>
      </div>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto p-0">
          <DialogHeader className="border-b border-gray-200 px-6 py-4">
            <DialogTitle className="flex items-center justify-between pr-8">
              <span>Live Page Preview — {event.name}</span>
              {event.status === 'published' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.open(`/event/${event.slug}`, '_blank')}
                >
                  Open Public URL
                </Button>
              )}
            </DialogTitle>
          </DialogHeader>
          <LandingPageRenderer event={event} config={config} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
