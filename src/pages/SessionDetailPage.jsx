import React from "react"
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { sessionApi, ratingApi } from '../api/services'
import { PageLoader, ErrorMessage, ConfirmDialog, StarRating } from '../components/ui'
import CommentSection from '../components/ui/CommentSection'
import { useAuthStore } from '../store/authStore'
import { ArrowLeft, MapPin, Calendar, UserPlus, LogOut, Trash2, Star } from 'lucide-react'
import { format } from 'date-fns'
import { useState } from 'react'

export default function SessionDetailPage() {
  const { id } = useParams()
  const { user } = useAuthStore()
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [showDelete, setShowDelete] = useState(false)

  const { data: session, isLoading } = useQuery({
    queryKey: ['session', id],
    queryFn: () => sessionApi.getById(id),
  })

  const { data: participants = [] } = useQuery({
    queryKey: ['session-participants', id],
    queryFn: () => sessionApi.getParticipants(id),
  })

  const { data: ratings = [] } = useQuery({
    queryKey: ['ratings', 'STUDY_SESSION', id],
    queryFn: () => ratingApi.getAll('STUDY_SESSION', id),
  })

  const { data: avgRating } = useQuery({
    queryKey: ['ratings-avg', 'STUDY_SESSION', id],
    queryFn: () => ratingApi.getAverage('STUDY_SESSION', id),
  })

  const myExistingRating = ratings.find(r => r.user.email === user?.email)

  const joinMut = useMutation({
    mutationFn: () => sessionApi.join(id),
    onSuccess: () => { qc.invalidateQueries(['session', id]); qc.invalidateQueries(['session-participants', id]) },
  })

  const leaveMut = useMutation({
    mutationFn: () => sessionApi.leave(id),
    onSuccess: () => { qc.invalidateQueries(['session', id]); qc.invalidateQueries(['session-participants', id]) },
  })

  const deleteMut = useMutation({
    mutationFn: () => sessionApi.delete(id),
    onSuccess: () => navigate('/sessions'),
  })

  const createRatingMut = useMutation({
    mutationFn: (score) => ratingApi.create({ score, targetType: 'STUDY_SESSION', targetId: Number(id) }),
    onSuccess: () => { qc.invalidateQueries(['ratings', 'STUDY_SESSION', id]); qc.invalidateQueries(['ratings-avg', 'STUDY_SESSION', id]) },
  })

  const updateRatingMut = useMutation({
    mutationFn: ({ ratingId, score }) => ratingApi.update(ratingId, { score, targetType: 'STUDY_SESSION', targetId: Number(id) }),
    onSuccess: () => { qc.invalidateQueries(['ratings', 'STUDY_SESSION', id]); qc.invalidateQueries(['ratings-avg', 'STUDY_SESSION', id]) },
  })

  const handleRate = (score) => {
    if (myExistingRating) {
      updateRatingMut.mutate({ ratingId: myExistingRating.id, score })
    } else {
      createRatingMut.mutate(score)
    }
  }

  if (isLoading) return <PageLoader />
  if (!session) return <ErrorMessage message="Session not found" />

  const isCreator = session.creator.email === user?.email
  const isParticipant = participants.some(p => p.email === user?.email)
  const isPast = new Date(session.date) < new Date()

  return (
    <div className="animate-fade-in max-w-2xl">
      <Link to="/sessions" className="inline-flex items-center gap-1 text-purple-400 hover:text-purple-700 text-sm mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Sessions
      </Link>

      <div className="card mb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-xl text-purple-950 mb-2">{session.subject}</h1>
            <div className="space-y-1.5 text-sm text-purple-500">
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-purple-400" />
                <span className="font-mono">{format(new Date(session.date), 'MMMM d, yyyy HH:mm')}</span>
                {isPast && <span className="badge bg-purple-100 text-purple-400 text-xs">Past</span>}
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-purple-400" />
                <span>{session.location}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-2 shrink-0">
            {isCreator ? (
              <button onClick={() => setShowDelete(true)} className="p-2 text-purple-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                <Trash2 size={18} />
              </button>
            ) : isParticipant ? (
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

        <div className="mt-4 pt-4 border-t border-purple-100 flex items-center gap-4">
          <div>
            <p className="text-xs text-purple-400 mb-1">Rate this session</p>
            <StarRating
              value={myExistingRating?.score ?? 0}
              onChange={handleRate}
              readonly={!isPast}
            />
            {!isPast && <p className="text-xs text-purple-300 mt-0.5">Available after session</p>}
          </div>
          {avgRating != null && (
            <div className="pl-4 border-l border-purple-100">
              <p className="text-xs text-purple-400 mb-0.5">Average</p>
              <div className="flex items-center gap-1">
                <Star size={14} className="text-purple-600 fill-purple-600" />
                <span className="font-display font-semibold text-purple-900">{Number(avgRating).toFixed(1)}</span>
              </div>
            </div>
          )}
          <div className="pl-4 border-l border-purple-100 ml-auto text-right">
            <p className="text-xs text-purple-400">Created by</p>
            <p className="font-display font-medium text-sm text-purple-700">{session.creator.name}</p>
          </div>
        </div>
      </div>

      {/* Participants */}
      <div className="card mb-6">
        <h2 className="font-display font-semibold text-purple-900 mb-4">
          Participants <span className="text-purple-300 font-body font-normal text-sm">({participants.length})</span>
        </h2>
        {participants.length === 0 ? (
          <p className="text-purple-300 text-sm">No participants yet</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {participants.map(p => (
              <div key={p.id} className="flex items-center gap-2 bg-purple-50 rounded-full px-3 py-1.5">
                <div className="w-5 h-5 bg-purple-300 rounded-full flex items-center justify-center text-purple-900 text-xs font-bold">
                  {p.name?.[0]?.toUpperCase()}
                </div>
                <span className="text-sm text-purple-700 font-body">{p.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Comments */}
      <div className="card">
        <CommentSection targetType="STUDY_SESSION" targetId={Number(id)} />
      </div>

      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={() => deleteMut.mutate()}
        title="Delete Session"
        description="This will permanently delete the session. This cannot be undone."
        loading={deleteMut.isPending}
      />
    </div>
  )
}
