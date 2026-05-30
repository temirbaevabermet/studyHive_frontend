import React from "react"
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { authApi } from '../api/services'
import { useAuthStore } from '../store/authStore'
import { Spinner, ErrorMessage } from '../components/ui'
import { Plus, X } from 'lucide-react'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [form, setForm] = useState({ name: '', email: '', password: '', major: '', courses: [] })
  const [courseInput, setCourseInput] = useState('')

  const mutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      setAuth(data.token, { id: data.userId, name: data.name, email: data.email })
      navigate('/dashboard')
    },
  })

  const addCourse = () => {
    const c = courseInput.trim()
    if (c && !form.courses.includes(c)) {
      setForm({ ...form, courses: [...form.courses, c] })
      setCourseInput('')
    }
  }

  const removeCourse = (c) => setForm({ ...form, courses: form.courses.filter(x => x !== c) })

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate(form)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-white flex items-center justify-center p-4 py-8">
      <div className="absolute top-20 right-16 text-5xl opacity-10 animate-float">✦</div>
      <div className="absolute bottom-24 left-20 text-4xl opacity-10 animate-sparkle">⬡</div>

      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-900 rounded-3xl mb-4 shadow-purple-md p-3">
            <img src="/bee.png" alt="logo" className="w-full h-full object-contain" style={{ filter: 'brightness(0) invert(1)' }} />
          </div>
          <h1 className="font-display font-bold text-3xl text-purple-950">StudyHive</h1>
          <p className="text-purple-400 mt-1 font-body text-sm">Join the hive today</p>
        </div>

        <div className="card shadow-purple-md">
          <h2 className="font-display font-semibold text-xl text-purple-950 mb-6">Create an account</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                className="input-field"
                placeholder="Jane Smith"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>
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
                minLength={6}
                className="input-field"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Major <span className="text-purple-300 font-normal">(optional)</span></label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Computer Science"
                value={form.major}
                onChange={e => setForm({ ...form, major: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Courses <span className="text-purple-300 font-normal">(optional)</span></label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  className="input-field flex-1"
                  placeholder="e.g. CS101"
                  value={courseInput}
                  onChange={e => setCourseInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCourse() }}}
                />
                <button type="button" onClick={addCourse} className="btn-secondary px-3">
                  <Plus size={16} />
                </button>
              </div>
              {form.courses.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.courses.map(c => (
                    <span key={c} className="badge-purple flex items-center gap-1">
                      {c}
                      <button type="button" onClick={() => removeCourse(c)} className="hover:text-purple-900">
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {mutation.isError && (
              <ErrorMessage message={mutation.error?.response?.data?.message || 'Registration failed'} />
            )}

            <button type="submit" disabled={mutation.isPending} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {mutation.isPending && <Spinner />}
              Create Account
            </button>
          </form>

          <p className="text-center text-sm text-purple-400 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-700 font-medium hover:text-purple-900 transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
