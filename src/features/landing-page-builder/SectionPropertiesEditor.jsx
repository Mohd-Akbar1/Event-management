import { AlignCenter, AlignLeft, ImagePlus, Plus, Trash2 } from 'lucide-react'
import { generateId, readFileAsDataUrl } from '@/utils/formatters'
import { createAvatarPlaceholder, DEFAULT_BANNER_PRESETS } from '@/utils/placeholderImages'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const COLOR_SWATCHES = ['#111633', '#171C35', '#FFFFFF', '#F8F9FC', '#F3F1FE', '#0F172A']

export function SectionPropertiesEditor({ section, onChange }) {
  if (!section) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-xs text-[#777F91]">
        Select any section from the left panel or click directly inside the preview to customize
        its content and styling.
      </div>
    )
  }

  const updateStyle = (patch) => {
    onChange({ ...section, style: { ...section.style, ...patch } })
  }

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = await readFileAsDataUrl(file)
    onChange({ ...section, bannerImage: url })
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-200 px-4 py-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#6758E8]">
          Properties Editor
        </p>
        <p className="text-sm font-semibold text-[#202438] capitalize">
          {section.type} Section
        </p>
      </div>

      <Tabs defaultValue="content" className="flex-1 flex flex-col overflow-hidden">
        <div className="px-4 pt-3">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="design">Design &amp; Style</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent
          value="content"
          className="flex-1 overflow-y-auto px-4 pb-6 pt-2 space-y-4 mt-0"
        >
          <div className="space-y-1.5">
            <Label className="text-xs">Section Title</Label>
            <Input
              value={section.title}
              onChange={(e) => onChange({ ...section, title: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Eyebrow / Subtitle</Label>
            <Input
              value={section.subtitle}
              onChange={(e) => onChange({ ...section, subtitle: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Textarea
              value={section.description}
              onChange={(e) => onChange({ ...section, description: e.target.value })}
              className="min-h-[80px] text-xs"
            />
          </div>

          {section.type === 'hero' && (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs">CTA Button Text</Label>
                <Input
                  value={section.ctaText || ''}
                  onChange={(e) => onChange({ ...section, ctaText: e.target.value })}
                  placeholder="Register Now"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Hero Banner Image</Label>
                {section.bannerImage && (
                  <img
                    src={section.bannerImage}
                    alt="Hero banner"
                    className="h-24 w-full rounded-lg object-cover border border-gray-200"
                  />
                )}
                <div className="flex flex-wrap gap-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium hover:bg-gray-50">
                    <ImagePlus className="h-3.5 w-3.5 text-[#6758E8]" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleBannerUpload}
                    />
                  </label>
                  {DEFAULT_BANNER_PRESETS.slice(0, 2).map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => onChange({ ...section, bannerImage: p.url })}
                      className="rounded-md border border-gray-200 px-2 py-1 text-[11px] text-[#777F91] hover:border-[#6758E8] cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {section.type === 'about' && (
            <div className="space-y-2 border-t border-gray-100 pt-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Key Highlights</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs text-[#6758E8]"
                  onClick={() =>
                    onChange({
                      ...section,
                      highlights: [...(section.highlights || []), 'New event highlight'],
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </Button>
              </div>
              {(section.highlights || []).map((hl, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <Input
                    value={hl}
                    onChange={(e) => {
                      const next = [...(section.highlights || [])]
                      next[idx] = e.target.value
                      onChange({ ...section, highlights: next })
                    }}
                    className="h-8 text-xs"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-[#EF4444]"
                    onClick={() =>
                      onChange({
                        ...section,
                        highlights: (section.highlights || []).filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {section.type === 'speakers' && (
            <div className="space-y-2.5 border-t border-gray-100 pt-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Speakers</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs text-[#6758E8]"
                  onClick={() =>
                    onChange({
                      ...section,
                      speakers: [
                        ...(section.speakers || []),
                        {
                          id: generateId('spk'),
                          name: 'Guest Speaker',
                          role: 'Engineering Lead',
                          company: 'TechCorp',
                          avatarUrl: createAvatarPlaceholder('Guest Speaker'),
                        },
                      ],
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Add Speaker
                </Button>
              </div>
              {(section.speakers || []).map((spk, idx) => (
                <div
                  key={spk.id}
                  className="rounded-lg border border-gray-200 bg-[#F9FAFC] p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#777F91]">
                      Speaker #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...section,
                          speakers: (section.speakers || []).filter((s) => s.id !== spk.id),
                        })
                      }
                      className="text-[#EF4444] hover:opacity-75 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <Input
                    value={spk.name}
                    placeholder="Name"
                    className="h-8 text-xs"
                    onChange={(e) => {
                      const next = (section.speakers || []).map((s) =>
                        s.id === spk.id ? { ...s, name: e.target.value } : s
                      )
                      onChange({ ...section, speakers: next })
                    }}
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <Input
                      value={spk.role}
                      placeholder="Role"
                      className="h-8 text-xs"
                      onChange={(e) => {
                        const next = (section.speakers || []).map((s) =>
                          s.id === spk.id ? { ...s, role: e.target.value } : s
                        )
                        onChange({ ...section, speakers: next })
                      }}
                    />
                    <Input
                      value={spk.company}
                      placeholder="Company"
                      className="h-8 text-xs"
                      onChange={(e) => {
                        const next = (section.speakers || []).map((s) =>
                          s.id === spk.id ? { ...s, company: e.target.value } : s
                        )
                        onChange({ ...section, speakers: next })
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {section.type === 'schedule' && (
            <div className="space-y-2.5 border-t border-gray-100 pt-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Agenda Sessions</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs text-[#6758E8]"
                  onClick={() =>
                    onChange({
                      ...section,
                      scheduleItems: [
                        ...(section.scheduleItems || []),
                        {
                          id: generateId('sch'),
                          day: 'Day 01',
                          time: '04:00 PM – 05:00 PM',
                          title: 'New Session',
                          speaker: 'Speaker Name',
                          description: 'Session overview.',
                        },
                      ],
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Add Session
                </Button>
              </div>
              {(section.scheduleItems || []).map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-gray-200 bg-[#F9FAFC] p-2.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Input
                      value={item.day}
                      className="h-7 w-24 text-xs"
                      onChange={(e) => {
                        const next = (section.scheduleItems || []).map((i) =>
                          i.id === item.id ? { ...i, day: e.target.value } : i
                        )
                        onChange({ ...section, scheduleItems: next })
                      }}
                    />
                    <Input
                      value={item.time}
                      className="h-7 flex-1 text-xs"
                      onChange={(e) => {
                        const next = (section.scheduleItems || []).map((i) =>
                          i.id === item.id ? { ...i, time: e.target.value } : i
                        )
                        onChange({ ...section, scheduleItems: next })
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...section,
                          scheduleItems: (section.scheduleItems || []).filter(
                            (i) => i.id !== item.id
                          ),
                        })
                      }
                      className="text-[#EF4444] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <Input
                    value={item.title}
                    placeholder="Session Title"
                    className="h-8 text-xs"
                    onChange={(e) => {
                      const next = (section.scheduleItems || []).map((i) =>
                        i.id === item.id ? { ...i, title: e.target.value } : i
                      )
                      onChange({ ...section, scheduleItems: next })
                    }}
                  />
                  <Input
                    value={item.speaker}
                    placeholder="Speaker"
                    className="h-8 text-xs"
                    onChange={(e) => {
                      const next = (section.scheduleItems || []).map((i) =>
                        i.id === item.id ? { ...i, speaker: e.target.value } : i
                      )
                      onChange({ ...section, scheduleItems: next })
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {section.type === 'sponsors' && (
            <div className="space-y-2 border-t border-gray-100 pt-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Sponsors</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs text-[#6758E8]"
                  onClick={() =>
                    onChange({
                      ...section,
                      sponsors: [
                        ...(section.sponsors || []),
                        { id: generateId('sp'), name: 'New Partner', tier: 'Gold' },
                      ],
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </Button>
              </div>
              {(section.sponsors || []).map((sp) => (
                <div key={sp.id} className="flex items-center gap-1.5">
                  <Input
                    value={sp.name}
                    className="h-8 text-xs flex-1"
                    onChange={(e) =>
                      onChange({
                        ...section,
                        sponsors: (section.sponsors || []).map((s) =>
                          s.id === sp.id ? { ...s, name: e.target.value } : s
                        ),
                      })
                    }
                  />
                  <Select
                    value={sp.tier}
                    onValueChange={(tier) =>
                      onChange({
                        ...section,
                        sponsors: (section.sponsors || []).map((s) =>
                          s.id === sp.id ? { ...s, tier } : s
                        ),
                      })
                    }
                  >
                    <SelectTrigger className="h-8 w-24 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Platinum">Platinum</SelectItem>
                      <SelectItem value="Gold">Gold</SelectItem>
                      <SelectItem value="Silver">Silver</SelectItem>
                      <SelectItem value="Partner">Partner</SelectItem>
                    </SelectContent>
                  </Select>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...section,
                        sponsors: (section.sponsors || []).filter((s) => s.id !== sp.id),
                      })
                    }
                    className="text-[#EF4444] p-1 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {section.type === 'venue' && (
            <div className="space-y-2.5 border-t border-gray-100 pt-3">
              <div className="space-y-1">
                <Label className="text-xs">Venue Address</Label>
                <Input
                  value={section.venueDetails?.address || ''}
                  className="h-8 text-xs"
                  onChange={(e) =>
                    onChange({
                      ...section,
                      venueDetails: {
                        address: e.target.value,
                        city: section.venueDetails?.city || '',
                        directions: section.venueDetails?.directions || '',
                      },
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">City / Region</Label>
                <Input
                  value={section.venueDetails?.city || ''}
                  className="h-8 text-xs"
                  onChange={(e) =>
                    onChange({
                      ...section,
                      venueDetails: {
                        address: section.venueDetails?.address || '',
                        city: e.target.value,
                        directions: section.venueDetails?.directions || '',
                      },
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Arrival Directions</Label>
                <Textarea
                  value={section.venueDetails?.directions || ''}
                  className="min-h-[64px] text-xs"
                  onChange={(e) =>
                    onChange({
                      ...section,
                      venueDetails: {
                        address: section.venueDetails?.address || '',
                        city: section.venueDetails?.city || '',
                        directions: e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>
          )}

          {section.type === 'faqs' && (
            <div className="space-y-2.5 border-t border-gray-100 pt-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Questions</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs text-[#6758E8]"
                  onClick={() =>
                    onChange({
                      ...section,
                      faqs: [
                        ...(section.faqs || []),
                        {
                          id: generateId('faq'),
                          question: 'New question?',
                          answer: 'Helpful answer here.',
                        },
                      ],
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Add FAQ
                </Button>
              </div>
              {(section.faqs || []).map((faq) => (
                <div
                  key={faq.id}
                  className="rounded-lg border border-gray-200 bg-[#F9FAFC] p-2.5 space-y-1.5"
                >
                  <div className="flex items-center gap-1.5">
                    <Input
                      value={faq.question}
                      className="h-8 text-xs flex-1"
                      onChange={(e) =>
                        onChange({
                          ...section,
                          faqs: (section.faqs || []).map((f) =>
                            f.id === faq.id ? { ...f, question: e.target.value } : f
                          ),
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...section,
                          faqs: (section.faqs || []).filter((f) => f.id !== faq.id),
                        })
                      }
                      className="text-[#EF4444] p-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <Textarea
                    value={faq.answer}
                    className="min-h-[54px] text-xs"
                    onChange={(e) =>
                      onChange({
                        ...section,
                        faqs: (section.faqs || []).map((f) =>
                          f.id === faq.id ? { ...f, answer: e.target.value } : f
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {section.type === 'contact' && (
            <div className="space-y-2 border-t border-gray-100 pt-3">
              <div className="space-y-1">
                <Label className="text-xs">Contact Email</Label>
                <Input
                  value={section.contactInfo?.email || ''}
                  className="h-8 text-xs"
                  onChange={(e) =>
                    onChange({
                      ...section,
                      contactInfo: {
                        email: e.target.value,
                        phone: section.contactInfo?.phone || '',
                        website: section.contactInfo?.website || '',
                      },
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Phone</Label>
                <Input
                  value={section.contactInfo?.phone || ''}
                  className="h-8 text-xs"
                  onChange={(e) =>
                    onChange({
                      ...section,
                      contactInfo: {
                        email: section.contactInfo?.email || '',
                        phone: e.target.value,
                        website: section.contactInfo?.website || '',
                      },
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Website</Label>
                <Input
                  value={section.contactInfo?.website || ''}
                  className="h-8 text-xs"
                  onChange={(e) =>
                    onChange({
                      ...section,
                      contactInfo: {
                        email: section.contactInfo?.email || '',
                        phone: section.contactInfo?.phone || '',
                        website: e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent
          value="design"
          className="flex-1 overflow-y-auto px-4 pb-6 pt-2 space-y-5 mt-0"
        >
          <div className="space-y-2">
            <Label className="text-xs">Background Color</Label>
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => updateStyle({ backgroundColor: hex })}
                  className="h-6 w-6 rounded-md border border-gray-300 cursor-pointer"
                  style={{ backgroundColor: hex }}
                  aria-label={`Background ${hex}`}
                />
              ))}
              <input
                type="color"
                value={section.style.backgroundColor}
                onChange={(e) => updateStyle({ backgroundColor: e.target.value })}
                className="h-7 w-9 rounded border border-gray-200 cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Text Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={section.style.textColor}
                  onChange={(e) => updateStyle({ textColor: e.target.value })}
                  className="h-8 w-10 rounded border border-gray-200 cursor-pointer"
                />
                <Input
                  value={section.style.textColor}
                  onChange={(e) => updateStyle({ textColor: e.target.value })}
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Accent Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={section.style.accentColor}
                  onChange={(e) => updateStyle({ accentColor: e.target.value })}
                  className="h-8 w-10 rounded border border-gray-200 cursor-pointer"
                />
                <Input
                  value={section.style.accentColor}
                  onChange={(e) => updateStyle({ accentColor: e.target.value })}
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Typography Font</Label>
            <Select
              value={section.style.fontFamily}
              onValueChange={(v) => updateStyle({ fontFamily: v })}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Plus Jakarta Sans">Plus Jakarta Sans</SelectItem>
                <SelectItem value="Inter">Inter</SelectItem>
                <SelectItem value="Space Grotesk">Space Grotesk</SelectItem>
                <SelectItem value="Georgia">Georgia Serif</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Text Alignment</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                size="sm"
                variant={section.style.alignment === 'left' ? 'default' : 'outline'}
                onClick={() => updateStyle({ alignment: 'left' })}
                className="h-8 text-xs"
              >
                <AlignLeft className="h-3.5 w-3.5" /> Left
              </Button>
              <Button
                type="button"
                size="sm"
                variant={section.style.alignment === 'center' ? 'default' : 'outline'}
                onClick={() => updateStyle({ alignment: 'center' })}
                className="h-8 text-xs"
              >
                <AlignCenter className="h-3.5 w-3.5" /> Center
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Section Spacing</Label>
            <Select
              value={section.style.paddingY}
              onValueChange={(v) => updateStyle({ paddingY: v })}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="compact">Compact</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="spacious">Spacious</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
