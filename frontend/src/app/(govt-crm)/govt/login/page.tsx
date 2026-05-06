'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useGovtCRMStore } from '@/lib/store/govtcrm'
import { govtCRMApi } from '@/lib/govtcrm-api'
import { Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()docker compose exec backend python -m app.pipelines.batch.seed_dev_data

  const { setUser, setToken, setAuthenticated } = useGovtCRMStore()

  const [email, setEmail] = useState('admin@bharatsangam.ai')
  const [password, setPassword] = useState('Admin@1234')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      // Step 1: Authenticate user
      const response = await govtCRMApi.login({ email, password })
      setToken(response.access_token)
      setUser(response.user)
      setAuthenticated(true)

      // Step 2: Fetch intelligence data after login
      try {
        const alerts = await govtCRMApi.getAlerts(response.access_token)
        const heatmap = await govtCRMApi.getHeatmap(response.access_token)
        console.log('✅ Intelligence data loaded:', { alerts, heatmap })
      } catch (intelErr) {
        console.warn('⚠️ Intelligence fetch failed:', intelErr)
        // Don't fail login if intel fetch fails
      }

      // Step 3: Redirect to intelligence dashboard
      router.push('/govt/dashboard')
    } catch (err: unknown) {
      setError( 'Login failed. Please check credentials.')
    } finally {
      setIsLoading(false)
    }

  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-center px-4">
      {/* Background effects */}
      <div className="fixed inset-0 opacity-10">
        <div className="absolute top-0 left-1/3 w-96 h-96 bg-orange-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/3 w-96 h-96 bg-blue-600 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center font-bold">
              ಭ
            </div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
              SangamAI
            </h1>
          </div>
          <p className="text-slate-400">Government CRM Portal</p>
        </div>

        {/* Login Card */}
        <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-2xl p-8">
          <h2 className="text-2xl font-bold mb-2">Analyst Access</h2>
          <p className="text-slate-400 text-sm mb-6">Enter your credentials to access the government intelligence dashboard</p>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition"
                placeholder="your@email.com"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition"
                  placeholder="••••••••"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" disabled={isLoading} />
                <span className="text-slate-400">Remember me</span>
              </label>
              <a href="#" className="text-orange-400 hover:text-orange-300">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:from-slate-600 disabled:to-slate-600 rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Demo credentials notice */}
          <div className="mt-6 p-3 bg-slate-700/30 border border-slate-600 rounded-lg text-xs text-slate-400">
            <p className="font-semibold text-slate-300 mb-1">Demo Credentials:</p>
            <p>Email: admin@bharatsangam.ai</p>
            <p>Password: Admin@1234</p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-slate-500 text-xs mt-8">
          <p>© 2026 SangamAI. Made in India. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}
