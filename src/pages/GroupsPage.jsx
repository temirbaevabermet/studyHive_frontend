import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { groupApi } from '../api/services'
import { PageHeader, PageLoader, EmptyState, Modal, ErrorMessage, SearchBar } from '../components/ui'
import { Plus, Users } from 'lucide-react'

function GroupFormModal({ open, onClose, initial, onSubmit, loading, error }) {
  const [form, setForm] = useState(initial || { groupName: '', subject: '', description: '' })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit Group' : 'Create Group'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Group Name</label>
          <input className="input-field" placeholder="e.g. Algorithms Study Crew" required value={form.groupName}
            onChange={e => setForm({ ...form, groupName: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Subject</label>
          <input className="input-field" placeholder="e.g. Computer Science" required value={form.subject}
            onChange={e => setForm({ ...form, subject: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Description</label>
          <textarea className="input-field resize-none" rows={3} placeholder="What will you study together?"
            value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        </div>
        {error && <ErrorMessage message="Failed to save group" />}
        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? '...' : <Plus size={16} />}
            {initial ? 'Save' : 'Create'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function GroupsPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)

  const { data: groups = [], isLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupApi.getAll(),
  })

  const createMut = useMutation({
    mutationFn: groupApi.create,
    onSuccess: () => { qc.invalidateQueries(['groups']); setShowCreate(false) },
  })

  const joinMut = useMutation({
    mutationFn: groupApi.join,
    onSuccess: () => qc.invalidateQueries(['groups']),
  })

  const filtered = groups.filter(g =>
    g.groupName.toLowerCase().includes(search.toLowerCase()) ||
    g.subject.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Study Groups"
        decoration={<Users size={24} className="text-purple-600" />}
        subtitle="Find your study crew"
        action={
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> New Group
          </button>
        }
      />

      <div className="mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by name or subject..." />
      </div>

      {isLoading ? <PageLoader /> : filtered.length === 0 ? (
        <EmptyState
          icon={<Users size={40} className="text-purple-300" />}
          title="No groups found"
          description={search ? 'Try a different search term' : 'Create the first study group!'}
          action={!search && <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2 mx-auto"><Plus size={16} />Create Group</button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(group => (
            <div key={group.id} className="card group hover:shadow-card-hover transition-all">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-11 h-11 bg-purple-900 rounded-2xl flex items-center justify-center text-white font-display font-bold text-lg shrink-0">
                  {group.groupName?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/groups/${group.id}`}>
                    <h3 className="font-display font-semibold text-purple-900 hover:text-purple-600 transition-colors leading-snug">{group.groupName}</h3>
                  </Link>
                  <span className="text-xs text-purple-400 font-mono">{group.subject}</span>
                </div>
              </div>

              {group.description && (
                <p className="text-sm text-purple-500 font-body line-clamp-2 mb-3">{group.description}</p>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-purple-100">
                <div className="flex items-center gap-1 text-xs text-purple-400">
                  <Users size={12} />
                  <span>{group.memberCount} members</span>
                </div>
                <button
                  onClick={() => joinMut.mutate(group.id)}
                  className="btn-secondary text-xs py-1.5 px-3"
                >
                  Join
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <GroupFormModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={createMut.mutate}
        loading={createMut.isPending}
        error={createMut.isError}
      />
    </div>
  )
}