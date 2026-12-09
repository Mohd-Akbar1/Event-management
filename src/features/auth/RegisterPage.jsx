import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Building2, ImagePlus, Lock, Mail, Phone } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { readFileAsDataUrl } from '@/utils/formatters'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const registerSchema = z.object({
  name: z.string().min(2, 'Organization name must be at least 2 characters'),
  email: z.string().email('Enter a valid organization email'),
  phone: z
    .string()
    .min(7, 'Enter a valid contact phone number')
    .regex(/^[+\d\s()-]{7,20}$/, 'Invalid phone format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  description: z.string().min(10, 'Provide a brief description (at least 10 characters)'),
})

export function RegisterPage() {
  const { register: registerOrg } = useAuth()
  const navigate = useNavigate()
  const [logoPreview, setLogoPreview] = useState('')
  const [serverError, setServerError] = useState(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      description: '',
    },
  })

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Logo image must be under 2MB')
      return
    }
    const url = await readFileAsDataUrl(file)
    setLogoPreview(url)
  }

  const onSubmit = async (values) => {
    setServerError(null)
    try {
      await registerOrg({
        ...values,
        logoUrl: logoPreview || undefined,
      })
      toast.success('Organization account created!')
      navigate('/dashboard')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed'
      setServerError(msg)
      toast.error(msg)
    }
  }

  return (
    <Card className="border-gray-200/90 shadow-md">
      <CardHeader className="space-y-1.5 pb-4">
        <CardTitle className="text-2xl font-bold text-[#202438]">
          Register Organization
        </CardTitle>
        <CardDescription>
          Create your EventFlow organization workspace to publish events in minutes.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs font-medium text-[#EF4444]">
              {serverError}
            </div>
          )}

          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-gray-300 bg-[#F5F6FA]">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo preview" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus className="h-5 w-5 text-[#777F91]" />
              )}
            </div>
            <div className="flex-1">
              <Label htmlFor="org-logo" className="text-xs font-medium text-[#202438]">
                Organization Logo (Optional)
              </Label>
              <Input
                id="org-logo"
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="mt-1 h-8 text-xs file:mr-3 file:rounded file:bg-[#6758E8]/10 file:px-2 file:py-0.5 file:text-xs file:text-[#6758E8]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name">Organization Name</Label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F91]" />
              <Input
                id="name"
                placeholder="e.g., Horizon Tech Community"
                className="pl-9"
                {...register('name')}
              />
            </div>
            {errors.name && <p className="text-xs text-[#EF4444]">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F91]" />
                <Input
                  id="email"
                  type="email"
                  placeholder="team@org.com"
                  className="pl-9"
                  {...register('email')}
                />
              </div>
              {errors.email && <p className="text-xs text-[#EF4444]">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F91]" />
                <Input
                  id="phone"
                  placeholder="+1 (415) 555-0190"
                  className="pl-9"
                  {...register('phone')}
                />
              </div>
              {errors.phone && <p className="text-xs text-[#EF4444]">{errors.phone.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F91]" />
              <Input
                id="password"
                type="password"
                placeholder="Minimum 6 characters"
                className="pl-9"
                {...register('password')}
              />
            </div>
            {errors.password && (
              <p className="text-xs text-[#EF4444]">{errors.password.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Organization Description</Label>
            <Textarea
              id="description"
              placeholder="Briefly describe the type of events your organization hosts..."
              className="min-h-[76px]"
              {...register('description')}
            />
            {errors.description && (
              <p className="text-xs text-[#EF4444]">{errors.description.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full h-10" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Create Organization Account'}
          </Button>

          <p className="text-center text-sm text-[#777F91] pt-1">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#6758E8] hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
