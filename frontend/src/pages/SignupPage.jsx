import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { signup as apiSignup, login as apiLogin, getMe } from '../services/auth'
import useStore from '../store/useStore'

const SignupPage = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const navigate = useNavigate()
  const { login, setToken } = useStore()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      return setError('PASSPHRASE_MISMATCH: Validation failed.')
    }

    setLoading(true)
    setError('')

    try {
      await apiSignup(email, password)
      // Auto-login after signup
      const data = await apiLogin(email, password)
      setToken(data.access_token) // Set token first
      const user = await getMe()   // Now fetch user info
      login(user, data.access_token)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.detail || 'REGISTRATION_ERROR: Matrix rejection.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="CREATE_IDENTITY" subtitle="Initialize New Operative Protocol">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-[10px] font-mono text-white/40 uppercase tracking-widest mb-2 ml-1">Email_Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-neon-green/50 focus:ring-1 focus:ring-neon-green/20 transition-all font-mono"
            placeholder="user@matrix.net"
          />
        </div>

        <div>
          <label className="block text-[10px] font-mono text-white/40 uppercase tracking-widest mb-2 ml-1">Secure_Passphrase</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-neon-green/50 focus:ring-1 focus:ring-neon-green/20 transition-all font-mono"
            placeholder="••••••••"
          />
        </div>

        <div>
          <label className="block text-[10px] font-mono text-white/40 uppercase tracking-widest mb-2 ml-1">Verify_Passphrase</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-neon-green/50 focus:ring-1 focus:ring-neon-green/20 transition-all font-mono"
            placeholder="••••••••"
          />
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-mono p-3 rounded-xl flex items-center gap-2 animate-shake">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            {error.toUpperCase()}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-neon-green text-black font-display font-black py-4 rounded-xl shadow-[0_0_20px_rgba(0,255,156,0.3)] hover:shadow-[0_0_30px_rgba(0,255,156,0.5)] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-[-20deg]" />
          {loading ? 'UPLOADING_DATA...' : 'INITIALIZE_PROTOCOL'}
        </button>

        <div className="text-center mt-6">
          <p className="text-[10px] font-mono text-white/30 uppercase tracking-tighter">
            Already registered? <Link to="/login" className="text-neon-green hover:underline">Access_Node</Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  )
}

export default SignupPage
