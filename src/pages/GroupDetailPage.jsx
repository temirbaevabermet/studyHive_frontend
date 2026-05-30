import React from "react"
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { groupApi } from '../api/services'
import { PageLoader, ErrorMessage, ConfirmDialog } from '../components/ui'
import CommentSection from '../components/ui/CommentSection'
import { useAuthStore } from '../store/authStore'
import { ArrowLeft, UserPlus, LogOut, Trash2, Crown, User } from 'lucide-react'
import { useState } from 'react'

export default function GroupDetailPage() {
  const { id } = useParams()
  const { user } = useAuthStore()
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [showDelete, setShowDelete] = useState(false)

  const { data: group, isLoading } = useQuery({
    queryKey: ['group', id],
    queryFn: () => groupApi.getById(id),
  })

  const { data: members = [] } = useQuery({
    queryKey: ['group-members', id],
    queryFn: () => groupApi.getMembers(id),
  })

  const joinMut = useMutation({
    mutationFn: () => groupApi.join(id),
    onSuccess: () => { qc.invalidateQueries(['group', id]); qc.invalidateQueries(['group-members', id]) },
  })

  const leaveMut = useMutation({
    mutationFn: () => groupApi.leave(id),
    onSuccess: () => { qc.invalidateQueries(['group', id]); qc.invalidateQueries(['group-members', id]) },
  })

  const deleteMut = useMutation({
    mutationFn: () => groupApi.delete(id),
    onSuccess: () => navigate('/groups'),
  })

  if (isLoading) return <PageLoader />
  if (!group) return <ErrorMessage message="Group not found" />

  const isCreator = group.creator.email === user?.email
  const isMember = members.some(m => m.user.email === user?.email)

  return (
    <div className="animate-fade-in max-w-2xl">
      <Link to="/groups" className="inline-flex items-center gap-1 text-purple-400 hover:text-purple-700 text-sm mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Groups
      </Link>

      <div className="card mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-purple-900 rounded-2xl flex items-center justify-center text-white font-display font-bold text-2xl shrink-0">
              {group.groupName?.[0]?.toUpperCase()}
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-purple-950">{group.groupName}</h1>
              <p className="text-purple-400 text-sm font-mono">{group.subject}</p>
              {group.description && <p className="text-purple-600 text-sm mt-2 font-body">{group.description}</p>}
            </div>
          </div>

          <div className="flex gap-2 shrink-0">
            {isCreator ? (
              <button onClick={() => setShowDelete(true)} className="p-2 text-purple-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                <Trash2 size={18} />
              </button>
            ) : isMember ? (
              <button onClick={() => leaveMut.mutate()} className="btn-secondary flex items-center gap-2 text-sm">
                <LogOut size={14} /> Leave
              </button>
            ) : (
              <button onClick={() => joinMut.mutate()} className="btn-primary flex items-center gap-2 text-sm">
                <UserPlus size={14} /> Join
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-purple-100 flex gap-4 text-sm">
          <div className="flex items-center gap-1.5 text-purple-500">
            <User size={14} />
            <span>{group.memberCount} members</span>
          </div>
          <div className="text-purple-400">
            Created by <strong className="text-purple-700">{group.creator.name}</strong>
          </div>
        </div>
      </div>

      {/* Members */}
      <div className="card mb-6">
        <h2 className="font-display font-semibold text-purple-900 mb-4">Members</h2>
        <div className="space-y-2">
          {members.map(m => (
            <div key={m.user.id} className="flex items-center gap-3 py-2">
              <div className="w-8 h-8 bg-purple-200 rounded-full flex items-center justify-center text-purple-900 text-xs font-display font-bold">
                {m.user.name?.[0]?.toUpperCase()}
              </div>
              <span className="font-body text-sm text-purple-800 flex-1">{m.user.name}</span>
              {m.role === 'ADMIN' && (
                <span className="badge-purple flex items-center gap-1 text-xs">
                  <Crown size={10} /> Admin
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Comments */}
      <div className="card">
        <CommentSection targetType="STUDY_GROUP" targetId={Number(id)} />
      </div>

      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={() => deleteMut.mutate()}
        title="Delete Group"
        description="This will permanently delete the group and all its data. This cannot be undone."
        loading={deleteMut.isPending}
      />
    </div>
  )
}
