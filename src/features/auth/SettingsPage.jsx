import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Building2, Check, ImagePlus, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { readFileAsDataUrl } from '@/utils/formatters'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'

const settingsSchema = z.object({
  name: z.string().min(2, 'Organization name is required'),
  phone: z.string().min(7, 'Valid phone number is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
})

export function SettingsPage() {
  const { organization, updateProfile } = useAuth()
  const [logoUrl, setLogoUrl] = useState(organization?.logoUrl || '')
  const [resetOpen, setResetOpen] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name: organization?.name || '',
      phone: organization?.phone || '',
      description: organization?.description || '',
    },
  })

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const dataUrl = await readFileAsDataUrl(file)
    setLogoUrl(dataUrl)
  }

  const onSubmit = async (values) => {
    await updateProfile({ ...values, logoUrl })
    toast.success('Organization settings saved')
  }

  const handleResetDemoData = () => {
    localStorage.clear()
    toast.success('Demo workspace reset. Reloading...')
    setTimeout(() => window.location.assign('/login'), 500)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#202438]">Organization Settings</h1>
        <p className="mt-1 text-sm text-[#777F91]">
          Manage your public organization profile and local workspace data.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#6758E8]" />
            Organization Profile
          </CardTitle>
          <CardDescription>
            Displayed across your events and public registration pages.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={logoUrl || organization?.logoUrl}
                alt={organization?.name}
                className="h-16 w-16 rounded-xl border border-gray-200 object-cover"
              />
              <div>
                <Label htmlFor="settings-logo" className="text-xs font-medium">
                  Update Organization Logo
                </Label>
                <div className="mt-1 flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-[#202438] hover:bg-gray-50">
                    <ImagePlus className="h-3.5 w-3.5 text-[#6758E8]" />
                    Choose image
                    <input
                      id="settings-logo"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleLogoUpload}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="orgName">Organization Name</Label>
                <Input id="orgName" {...register('name')} />
                {errors.name && <p className="text-xs text-[#EF4444]">{errors.name.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="orgPhone">Contact Phone</Label>
                <Input id="orgPhone" {...register('phone')} />
                {errors.phone && <p className="text-xs text-[#EF4444]">{errors.phone.message}</p>}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="orgEmail">Account Email</Label>
              <Input id="orgEmail" value={organization?.email || ''} disabled />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="orgDesc">Description</Label>
              <Textarea id="orgDesc" {...register('description')} />
              {errors.description && (
                <p className="text-xs text-[#EF4444]">{errors.description.message}</p>
              )}
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting}>
                <Check className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-amber-200/70">
        <CardHeader>
          <CardTitle className="text-base">Demo Data Management</CardTitle>
          <CardDescription>
            Restore all sample events, landing pages, forms, and registrations to their initial state.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <p className="text-xs text-[#777F91]">
            All data is persisted locally in your browser&apos;s localStorage.
          </p>
          <Button variant="outline" onClick={() => setResetOpen(true)}>
            <RotateCcw className="h-4 w-4" />
            Reset Demo Workspace
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset demo workspace?"
        description="This will clear any custom events or registrations you created and restore the initial EventFlow sample dataset."
        confirmLabel="Reset Workspace"
        onConfirm={handleResetDemoData}
      />
    </div>
  )
}
