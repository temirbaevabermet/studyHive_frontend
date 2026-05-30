import React from "react"
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { noteApi, ratingApi } from '../api/services'
import { PageLoader, ErrorMessage, StarRating } from '../components/ui'
import CommentSection from '../components/ui/CommentSection'
import { useAuthStore } from '../store/authStore'
import { Download, ArrowLeft, Star,FileText} from 'lucide-react'
import { format } from 'date-fns'
import { useState } from 'react'

export default function NoteDetailPage() {
  const { id } = useParams()
  const { user } = useAuthStore()
  const qc = useQueryClient()
  const [myRating, setMyRating] = useState(0)

  const { data: note, isLoading } = useQuery({
    queryKey: ['note', id],
    queryFn: () => noteApi.getById(id),
  })

  const { data: ratings = [] } = useQuery({
    queryKey: ['ratings', 'NOTE', id],
    queryFn: () => ratingApi.getAll('NOTE', id),
  })

  const myExistingRating = ratings.find(r => r.user.email === user?.email)

  const createRatingMut = useMutation({
    mutationFn: (score) => ratingApi.create({ score, targetType: 'NOTE', targetId: Number(id) }),
    onSuccess: () => {
      qc.invalidateQueries(['ratings', 'NOTE', id])
      qc.invalidateQueries(['note', id])
    },
  })

  const updateRatingMut = useMutation({
    mutationFn: ({ ratingId, score }) => ratingApi.update(ratingId, { score, targetType: 'NOTE', targetId: Number(id) }),
    onSuccess: () => {
      qc.invalidateQueries(['ratings', 'NOTE', id])
      qc.invalidateQueries(['note', id])
    },
  })

  const handleRate = (score) => {
    if (myExistingRating) {
      updateRatingMut.mutate({ ratingId: myExistingRating.id, score })
    } else {
      createRatingMut.mutate(score)
    }
  }

  if (isLoading) return <PageLoader />
  if (!note) return <ErrorMessage message="Note not found" />

  return (
    <div className="animate-fade-in max-w-2xl">
      <Link to="/notes" className="inline-flex items-center gap-1 text-purple-400 hover:text-purple-700 text-sm mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Notes
      </Link>

      <div className="card mb-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center shrink-0">
            <FileText size={24} className="text-purple-600" />
          </div>
          <div className="flex-1">
            <h1 className="font-display font-bold text-xl text-purple-950 mb-1">{note.title}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-purple-400">
              <span className="badge-light">{note.course}</span>
              <span>by <strong className="text-purple-700">{note.uploader.name}</strong></span>
              <span className="font-mono">{format(new Date(note.createdAt), 'MMM d, yyyy')}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-purple-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-xs text-purple-400 mb-1">Your rating</p>
              <StarRating
                value={myExistingRating?.score ?? myRating}
                onChange={(score) => { setMyRating(score); handleRate(score) }}
              />
            </div>
            {note.averageRating != null && (
              <div className="pl-3 border-l border-purple-100">
                <p className="text-xs text-purple-400 mb-0.5">Average</p>
                <div className="flex items-center gap-1">
                  <Star size={14} className="text-purple-600 fill-purple-600" />
                  <span className="font-display font-semibold text-purple-900">{note.averageRating.toFixed(1)}</span>
                  <span className="text-xs text-purple-400">({ratings.length})</span>
                </div>
              </div>
            )}
          </div>

          <a
            href={noteApi.downloadUrl(note.id)}
            download
            className="btn-primary flex items-center gap-2"
          >
            <Download size={16} /> Download
          </a>
        </div>
      </div>

      <div className="card">
        <CommentSection targetType="NOTE" targetId={Number(id)} />
      </div>
    </div>
  )
}
