import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  AlignLeft,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Calendar,
  CheckSquare,
  ChevronDownSquare,
  CircleDot,
  Eye,
  Hash,
  Mail,
  Phone,
  Plus,
  Save,
  Settings2,
  Trash2,
  Type,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { eventService } from '@/services/eventService'
import { formBuilderService } from '@/services/formBuilderService'
import { generateId } from '@/utils/formatters'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/utils/cn'

const FIELD_PALETTE = [
  { type: 'short_text', label: 'Short Text', description: 'Single-line answer', icon: Type },
  { type: 'long_text', label: 'Long Text', description: 'Multi-line paragraph', icon: AlignLeft },
  { type: 'email', label: 'Email', description: 'Validated email address', icon: Mail },
  { type: 'phone', label: 'Phone', description: 'Contact phone number', icon: Phone },
  { type: 'number', label: 'Number', description: 'Numeric value / age', icon: Hash },
  { type: 'dropdown', label: 'Dropdown', description: 'Select one option', icon: ChevronDownSquare },
  { type: 'radio', label: 'Radio', description: 'Single-choice buttons', icon: CircleDot },
  { type: 'checkbox', label: 'Checkbox', description: 'Multiple selections', icon: CheckSquare },
  { type: 'date', label: 'Date', description: 'Date picker input', icon: Calendar },
]

export function FormBuilderPage() {
  const { id } = useParams()
  const { organization } = useAuth()
  const navigate = useNavigate()

  const [event, setEvent] = useState(null)
  const [formConfig, setFormConfig] = useState(null)
  const [selectedFieldId, setSelectedFieldId] = useState(null)
  const [previewMode, setPreviewMode] = useState('construct')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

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
      const form = await formBuilderService.getForm(evt.id)
      setEvent(evt)
      setFormConfig(form)
      setSelectedFieldId(form.fields[0]?.id || null)
      setLoading(false)
    }
    load()
  }, [id, organization, navigate])

  const handleAddField = (type) => {
    if (!formConfig) return
    const meta = FIELD_PALETTE.find((f) => f.type === type)
    const needsOptions = type === 'dropdown' || type === 'radio' || type === 'checkbox'
    const newField = {
      id: generateId('fld'),
      type,
      label: meta.label,
      name: `${type}_${Date.now().toString(36)}`,
      placeholder: needsOptions ? '' : `Enter ${meta.label.toLowerCase()}`,
      required: false,
      options: needsOptions ? ['Option 1', 'Option 2', 'Option 3'] : undefined,
      order: formConfig.fields.length,
    }
    setFormConfig({
      ...formConfig,
      fields: [...formConfig.fields, newField],
    })
    setSelectedFieldId(newField.id)
    setPreviewMode('construct')
    toast.success(`Added "${meta.label}" field`)
  }

  const updateField = (fieldId, patch) => {
    if (!formConfig) return
    setFormConfig({
      ...formConfig,
      fields: formConfig.fields.map((f) => {
        if (f.id !== fieldId) return f
        const next = { ...f, ...patch }
        if (patch.label) {
          next.name =
            patch.label
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '_')
              .replace(/^_|_$/g, '') || f.name
        }
        if (
          patch.type &&
          ['dropdown', 'radio', 'checkbox'].includes(patch.type) &&
          (!next.options || next.options.length === 0)
        ) {
          next.options = ['Option 1', 'Option 2']
        }
        return next
      }),
    })
  }

  const handleMoveField = (index, direction) => {
    if (!formConfig) return
    const target = index + direction
    if (target < 0 || target >= formConfig.fields.length) return
    const next = [...formConfig.fields]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    setFormConfig({
      ...formConfig,
      fields: next.map((f, idx) => ({ ...f, order: idx })),
    })
  }

  const handleRemoveField = (fieldId) => {
    if (!formConfig) return
    if (formConfig.fields.length <= 1) {
      toast.error('Registration form must contain at least one field.')
      return
    }
    const nextFields = formConfig.fields
      .filter((f) => f.id !== fieldId)
      .map((f, idx) => ({ ...f, order: idx }))
    setFormConfig({ ...formConfig, fields: nextFields })
    if (selectedFieldId === fieldId) {
      setSelectedFieldId(nextFields[0]?.id || null)
    }
  }

  const handleSaveForm = async () => {
    if (!event || !formConfig) return
    setSaving(true)
    const saved = await formBuilderService.saveForm(event.id, formConfig)
    setFormConfig(saved)
    setSaving(false)
    toast.success('Registration form saved and synced to public page!')
  }

  const renderFieldInputPreview = (field) => {
    switch (field.type) {
      case 'long_text':
        return (
          <Textarea
            placeholder={field.placeholder || 'Enter details...'}
            disabled={previewMode === 'construct'}
          />
        )
      case 'dropdown':
        return (
          <Select disabled={previewMode === 'construct'}>
            <SelectTrigger>
              <SelectValue placeholder={field.placeholder || 'Select an option'} />
            </SelectTrigger>
            <SelectContent>
              {(field.options || []).map((opt, i) => (
                <SelectItem key={i} value={opt || `opt_${i}`}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      case 'radio':
        return (
          <RadioGroup className="space-y-2 pt-1" disabled={previewMode === 'construct'}>
            {(field.options || []).map((opt, i) => (
              <label key={i} className="flex items-center gap-2 text-sm text-[#202438]">
                <RadioGroupItem value={opt} />
                <span>{opt}</span>
              </label>
            ))}
          </RadioGroup>
        )
      case 'checkbox':
        return (
          <div className="space-y-2 pt-1">
            {(field.options || []).map((opt, i) => (
              <label key={i} className="flex items-center gap-2 text-sm text-[#202438]">
                <Checkbox disabled={previewMode === 'construct'} />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        )
      case 'date':
        return <Input type="date" disabled={previewMode === 'construct'} />
      case 'number':
        return (
          <Input
            type="number"
            placeholder={field.placeholder || '0'}
            disabled={previewMode === 'construct'}
          />
        )
      case 'email':
        return (
          <Input
            type="email"
            placeholder={field.placeholder || 'email@example.com'}
            disabled={previewMode === 'construct'}
          />
        )
      case 'phone':
        return (
          <Input
            type="tel"
            placeholder={field.placeholder || '+1 (555) 000-0000'}
            disabled={previewMode === 'construct'}
          />
        )
      default:
        return (
          <Input
            type="text"
            placeholder={field.placeholder || 'Enter text...'}
            disabled={previewMode === 'construct'}
          />
        )
    }
  }

  if (loading || !event || !formConfig) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-14 rounded-xl" />
        <div className="grid grid-cols-12 gap-5">
          <Skeleton className="col-span-4 h-[600px] rounded-xl" />
          <Skeleton className="col-span-8 h-[600px] rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/events/${event.id}/registrations`)}
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="h-5 w-px bg-gray-200" />
          <div>
            <h1 className="text-base font-bold text-[#202438]">
              Dynamic Registration Form Builder
            </h1>
            <p className="text-xs text-[#777F91]">{event.name}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Tabs value={previewMode} onValueChange={setPreviewMode}>
            <TabsList>
              <TabsTrigger value="construct" className="gap-1.5 text-xs">
                <Settings2 className="h-3.5 w-3.5" />
                Construct &amp; Edit
              </TabsTrigger>
              <TabsTrigger value="visitor" className="gap-1.5 text-xs">
                <Eye className="h-3.5 w-3.5" />
                Live Form Preview
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Button onClick={handleSaveForm} disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Form'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        <Card className="lg:col-span-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-[#777F91]">
              Field Palette
            </CardTitle>
            <p className="text-xs text-[#777F91]">
              Click any field type to append it to your registration form.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {FIELD_PALETTE.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => handleAddField(item.type)}
                  className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-left transition-all hover:border-[#6758E8] hover:bg-[#6758E8]/5 cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F6FA] text-[#6758E8] group-hover:bg-[#6758E8] group-hover:text-white transition-colors">
                      <item.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#202438]">{item.label}</p>
                      <p className="text-[11px] text-[#777F91]">{item.description}</p>
                    </div>
                  </div>
                  <Plus className="h-4 w-4 text-[#777F91] group-hover:text-[#6758E8]" />
                </button>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#777F91]">
                Form Header
              </p>
              <div className="space-y-1.5">
                <Label className="text-xs">Form Title</Label>
                <Input
                  value={formConfig.title}
                  onChange={(e) => setFormConfig({ ...formConfig, title: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Form Subtitle</Label>
                <Textarea
                  value={formConfig.description}
                  onChange={(e) =>
                    setFormConfig({ ...formConfig, description: e.target.value })
                  }
                  className="min-h-[64px] text-xs"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader className="border-b border-gray-100 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-lg">{formConfig.title}</CardTitle>
                <p className="mt-1 text-xs text-[#777F91]">{formConfig.description}</p>
              </div>
              <Badge variant="secondary">{formConfig.fields.length} Fields</Badge>
            </div>
          </CardHeader>

          <CardContent className="p-5 space-y-4">
            {previewMode === 'visitor' ? (
              <div className="mx-auto max-w-xl space-y-4 py-2">
                {formConfig.fields.map((field) => (
                  <div key={field.id} className="space-y-1.5">
                    <Label className="text-sm font-medium text-[#202438]">
                      {field.label}
                      {field.required && <span className="ml-1 text-[#EF4444]">*</span>}
                    </Label>
                    {renderFieldInputPreview(field)}
                  </div>
                ))}
                <Button type="button" className="w-full mt-4" disabled>
                  Complete Free Registration (Preview)
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {formConfig.fields.map((field, index) => {
                  const isSelected = selectedFieldId === field.id
                  const hasOptions = ['dropdown', 'radio', 'checkbox'].includes(field.type)

                  return (
                    <div
                      key={field.id}
                      onClick={() => setSelectedFieldId(field.id)}
                      className={cn(
                        'rounded-xl border p-4 transition-all cursor-pointer',
                        isSelected
                          ? 'border-[#6758E8] bg-[#FBFBFF] shadow-xs'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded bg-[#EEF0F6] text-xs font-bold text-[#777F91]">
                            {index + 1}
                          </span>
                          <span className="text-sm font-semibold text-[#202438]">
                            {field.label}
                          </span>
                          {field.required && (
                            <Badge variant="destructive" className="text-[10px]">
                              Required
                            </Badge>
                          )}
                          <Badge variant="outline" className="text-[10px] capitalize">
                            {field.type.replace('_', ' ')}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            disabled={index === 0}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleMoveField(index, -1)
                            }}
                            title="Move up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            disabled={index === formConfig.fields.length - 1}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleMoveField(index, 1)
                            }}
                            title="Move down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-[#EF4444]"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleRemoveField(field.id)
                            }}
                            title="Delete field"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>

                      <div className="pointer-events-none opacity-85 mb-3">
                        {renderFieldInputPreview(field)}
                      </div>

                      {isSelected && (
                        <div
                          className="mt-4 border-t border-gray-200 pt-4 space-y-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="space-y-1">
                              <Label className="text-xs">Field Label</Label>
                              <Input
                                value={field.label}
                                className="h-8 text-xs"
                                onChange={(e) => updateField(field.id, { label: e.target.value })}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Placeholder</Label>
                              <Input
                                value={field.placeholder}
                                className="h-8 text-xs"
                                onChange={(e) =>
                                  updateField(field.id, { placeholder: e.target.value })
                                }
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Field Type</Label>
                              <Select
                                value={field.type}
                                onValueChange={(v) => updateField(field.id, { type: v })}
                              >
                                <SelectTrigger className="h-8 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {FIELD_PALETTE.map((p) => (
                                    <SelectItem key={p.type} value={p.type}>
                                      {p.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <label className="flex items-center gap-2 text-xs font-medium text-[#202438] cursor-pointer">
                              <Switch
                                checked={field.required}
                                onCheckedChange={(checked) =>
                                  updateField(field.id, { required: checked })
                                }
                              />
                              <span>Mandatory field</span>
                            </label>
                          </div>

                          {hasOptions && (
                            <div className="space-y-2 rounded-lg bg-[#F5F6FA] p-3">
                              <div className="flex items-center justify-between">
                                <Label className="text-xs">Custom Options</Label>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 text-xs text-[#6758E8]"
                                  onClick={() =>
                                    updateField(field.id, {
                                      options: [
                                        ...(field.options || []),
                                        `Option ${(field.options?.length || 0) + 1}`,
                                      ],
                                    })
                                  }
                                >
                                  <Plus className="h-3 w-3" /> Add Option
                                </Button>
                              </div>
                              <div className="space-y-1.5">
                                {(field.options || []).map((opt, optIdx) => (
                                  <div key={optIdx} className="flex items-center gap-1.5">
                                    <Input
                                      value={opt}
                                      className="h-7 text-xs bg-white"
                                      onChange={(e) => {
                                        const nextOpts = [...(field.options || [])]
                                        nextOpts[optIdx] = e.target.value
                                        updateField(field.id, { options: nextOpts })
                                      }}
                                    />
                                    <Button
                                      type="button"
                                      size="icon"
                                      variant="ghost"
                                      className="h-7 w-7 text-[#EF4444]"
                                      disabled={(field.options?.length || 0) <= 1}
                                      onClick={() =>
                                        updateField(field.id, {
                                          options: (field.options || []).filter(
                                            (_, i) => i !== optIdx
                                          ),
                                        })
                                      }
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
