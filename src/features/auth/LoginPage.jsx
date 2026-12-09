import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean(),
})

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'demo@eventflow.io',
      password: 'Password123!',
      rememberMe: true,
    },
  })

  const rememberMe = watch('rememberMe')

  const onSubmit = async (values) => {
    setServerError(null)
    try {
      await login(values)
      toast.success('Welcome back to EventFlow!')
      navigate('/dashboard')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in'
      setServerError(msg)
      toast.error(msg)
    }
  }

  const fillDemo = () => {
    setValue('email', 'demo@eventflow.io')
    setValue('password', 'Password123!')
    setValue('rememberMe', true)
    setServerError(null)
  }

  return (
    <Card className="border-gray-200/90 shadow-md">
      <CardHeader className="space-y-1.5 pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl font-bold text-[#202438]">Sign in</CardTitle>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={fillDemo}
            className="text-xs text-[#6758E8] hover:text-[#5747D6] hover:bg-[#6758E8]/10"
          >
            
          </Button>
        </div>
        <CardDescription>
          Access your organization workspace to manage events and registrations.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs font-medium text-[#EF4444]">
              {serverError}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email">Work Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F91]" />
              <Input
                id="email"
                type="email"
                placeholder="you@organization.com"
                className="pl-9"
                {...register('email')}
              />
            </div>
            {errors.email && <p className="text-xs text-[#EF4444]">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F91]" />
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                className="pl-9 pr-10"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777F91] hover:text-[#202438] cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-[#EF4444]">{errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 text-sm text-[#777F91] cursor-pointer">
              <Checkbox
                checked={rememberMe}
                onCheckedChange={(checked) => setValue('rememberMe', Boolean(checked))}
              />
              <span>Remember me for 30 days</span>
            </label>
          </div>

          <Button type="submit" className="w-full h-10" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign in to Dashboard'}
          </Button>

          <div className="rounded-lg bg-[#F5F6FA] px-3.5 py-2.5 text-xs text-[#777F91]">
            Demo credentials: <strong className="text-[#202438]">demo@eventflow.io</strong> /{' '}
            <strong className="text-[#202438]">Password123!</strong>
          </div>

          <p className="text-center text-sm text-[#777F91] pt-2">
            New organization?{' '}
            <Link to="/register" className="font-semibold text-[#6758E8] hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
