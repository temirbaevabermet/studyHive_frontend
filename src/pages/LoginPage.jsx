import React from "react"
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { authApi } from '../api/services'
import { useAuthStore } from '../store/authStore'
import { Spinner, ErrorMessage } from '../components/ui'

export default function LoginPage() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [form, setForm] = useState({ email: '', password: '' })

  const mutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      setAuth(data.token, { id: data.userId, name: data.name, email: data.email })
      navigate('/dashboard')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate(form)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-white flex items-center justify-center p-4">
      {/* Decorations */}
      <div className="absolute top-20 left-20 text-6xl opacity-10 animate-float">✦</div>
      <div className="absolute bottom-32 right-24 text-5xl opacity-10 animate-float" style={{animationDelay:'1s'}}>✦</div>
      <div className="absolute top-1/3 right-16 text-4xl opacity-10 animate-sparkle">⬡</div>

      <div className="w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-900 rounded-3xl mb-4 shadow-purple-md p-3">
            <img src="/bee.png" alt="logo" className="w-full h-full object-contain" style={{ filter: 'brightness(0) invert(1)' }} />
          </div>
          <h1 className="font-display font-bold text-3xl text-purple-950">StudyHive</h1>
          <p className="text-purple-400 mt-1 font-body text-sm">Learn together, grow together</p>
        </div>

        <div className="card shadow-purple-md">
          <h2 className="font-display font-semibold text-xl text-purple-950 mb-6">Welcome back</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Email</label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="you@university.edu"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                className="input-field"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
              />
            </div>

            {mutation.isError && (
              <ErrorMessage message={mutation.error?.response?.data?.message || 'Invalid email or password'} />
            )}

            <button
              type="submit"
              disabled={mutation.isPending}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
            >
              {mutation.isPending && <Spinner />}
              Sign In
            </button>
          </form>

          <p className="text-center text-sm text-purple-400 mt-5">
            New to StudyHive?{' '}
            <Link to="/register" className="text-purple-700 font-medium hover:text-purple-900 transition-colors">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
