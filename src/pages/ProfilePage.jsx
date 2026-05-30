import React from "react"
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { userApi } from '../api/services'
import { useAuthStore } from '../store/authStore'
import { PageHeader, ErrorMessage, Spinner } from '../components/ui'
import { Plus, X, Save } from 'lucide-react'

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore()
  const qc = useQueryClient()

  const { data: profile, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: userApi.getMe,
  })

  const [form, setForm] = useState(null)
  const [courseInput, setCourseInput] = useState('')
  const [saved, setSaved] = useState(false)

  const updateMut = useMutation({
    mutationFn: userApi.updateMe,
    onSuccess: (data) => {
      updateUser(data)
      qc.invalidateQueries(['me'])
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    },
  })

  const editing = form || (profile ? {
    name: profile.name,
    major: profile.major || '',
    courses: Array.from(profile.courses || []),
  } : null)

  const addCourse = () => {
    const c = courseInput.trim()
    if (c && editing && !editing.courses.includes(c)) {
      setForm({ ...editing, courses: [...editing.courses, c] })
      setCourseInput('')
    }
  }

  const removeCourse = (c) => {
    if (editing) setForm({ ...editing, courses: editing.courses.filter(x => x !== c) })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    updateMut.mutate(editing)
  }

  if (isLoading) return <div className="flex items-center justify-center h-40"><Spinner /></div>

  return (
    <div className="animate-fade-in max-w-lg">
      <PageHeader title="Profile" decoration="✨" subtitle="Manage your account" />

      <div className="card">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-purple-100">
          <div className="w-16 h-16 bg-purple-900 rounded-2xl flex items-center justify-center text-white font-display font-bold text-2xl">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-purple-950">{user?.name}</h2>
            <p className="text-purple-400 text-sm font-mono">{user?.email}</p>
          </div>
        </div>

        {editing && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Name</label>
              <input
                className="input-field"
                value={editing.name}
                onChange={e => setForm({ ...editing, name: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Major</label>
              <input
                className="input-field"
                placeholder="e.g. Computer Science"
                value={editing.major}
                onChange={e => setForm({ ...editing, major: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Courses</label>
              <div className="flex gap-2 mb-2">
                <input
                  className="input-field flex-1"
                  placeholder="Add a course..."
                  value={courseInput}
                  onChange={e => setCourseInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCourse() }}}
                />
                <button type="button" onClick={addCourse} className="btn-secondary px-3">
                  <Plus size={16} />
                </button>
              </div>
              {editing.courses.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {editing.courses.map(c => (
                    <span key={c} className="badge-purple flex items-center gap-1">
                      {c}
                      <button type="button" onClick={() => removeCourse(c)}>
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {updateMut.isError && <ErrorMessage message="Failed to update profile" />}

            <button
              type="submit"
              disabled={updateMut.isPending}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {updateMut.isPending ? <Spinner /> : saved ? '✓ Saved!' : <><Save size={16} /> Save Changes</>}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
