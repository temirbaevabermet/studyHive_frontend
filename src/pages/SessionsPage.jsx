import React from "react"
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { sessionApi } from '../api/services'
import { PageHeader, PageLoader, EmptyState, Modal, ErrorMessage, SearchBar } from '../components/ui'
import { Plus, MapPin, Calendar, Users, Sparkles } from 'lucide-react'
import { format } from 'date-fns'

function SessionFormModal({ open, onClose, onSubmit, loading, error }) {
  const [form, setForm] = useState({ subject: '', date: '', location: '' })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <Modal open={open} onClose={onClose} title="Create Session">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Subject</label>
          <input className="input-field" placeholder="e.g. Linear Algebra Review" required
            value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Date & Time</label>
          <input type="datetime-local" className="input-field" required
            value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Location</label>
          <input className="input-field" placeholder="e.g. Library Room 204" required
            value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
        </div>
        {error && <ErrorMessage message="Failed to create session" />}
        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? '...' : <Plus size={16} />}
            Create
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function SessionsPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => sessionApi.getAll(),
  })

  const createMut = useMutation({
    mutationFn: sessionApi.create,
    onSuccess: () => { qc.invalidateQueries(['sessions']); setShowCreate(false) },
  })

  const joinMut = useMutation({
    mutationFn: sessionApi.join,
    onSuccess: () => qc.invalidateQueries(['sessions']),
  })

  const filtered = sessions.filter(s =>
    s.subject.toLowerCase().includes(search.toLowerCase()) ||
    s.location.toLowerCase().includes(search.toLowerCase())
  )

  const upcoming = filtered.filter(s => new Date(s.date) >= new Date()).sort((a, b) => new Date(a.date) - new Date(b.date))
  const past = filtered.filter(s => new Date(s.date) < new Date()).sort((a, b) => new Date(b.date) - new Date(a.date))

  const SessionCard = ({ session }) => (
    <div className="card group hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <Link to={`/sessions/${session.id}`}>
            <h3 className="font-display font-semibold text-purple-900 hover:text-purple-600 transition-colors leading-snug">{session.subject}</h3>
          </Link>
          <span className="text-xs text-purple-400 font-body">by {session.creator.name}</span>
        </div>
        <div className="w-10 h-10 bg-purple-100 rounded-2xl flex items-center justify-center shrink-0">
          <Calendar size={18} className="text-purple-600" />
        </div>
      </div>

      <div className="space-y-1.5 mb-4 text-sm text-purple-500">
        <div className="flex items-center gap-1.5">
          <Calendar size={13} className="text-purple-400" />
          <span className="font-mono">{format(new Date(session.date), 'MMM d, yyyy HH:mm')}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin size={13} className="text-purple-400" />
          <span>{session.location}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users size={13} className="text-purple-400" />
          <span>{session.participantCount} participants</span>
        </div>
      </div>

      <button onClick={() => joinMut.mutate(session.id)} className="btn-secondary w-full text-sm py-2">
        Join Session
      </button>
    </div>
  )

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Study Sessions"
        decoration={<Calendar size={24} className="text-purple-600" />}
        subtitle="Schedule and join study sessions"
        action={
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> New Session
          </button>
        }
      />

      <div className="mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by subject or location..." />
      </div>

      {isLoading ? <PageLoader /> : (
        <>
          {upcoming.length > 0 && (
            <div className="mb-8">
              <h2 className="font-display font-semibold text-purple-700 mb-4 flex items-center gap-2">
                <Sparkles size={16} className="text-purple-500" /> Upcoming
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcoming.map(s => <SessionCard key={s.id} session={s} />)}
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <h2 className="font-display font-semibold text-purple-300 mb-4">Past Sessions</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 opacity-60">
                {past.map(s => <SessionCard key={s.id} session={s} />)}
              </div>
            </div>
          )}

          {filtered.length === 0 && (
            <EmptyState
              icon={<Calendar size={40} className="text-purple-300" />}
              title="No sessions found"
              description="Create the first study session!"
              action={<button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2 mx-auto"><Plus size={16} />Create Session</button>}
            />
          )}
        </>
      )}

      <SessionFormModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={createMut.mutate}
        loading={createMut.isPending}
        error={createMut.isError}
      />
    </div>
  )
}