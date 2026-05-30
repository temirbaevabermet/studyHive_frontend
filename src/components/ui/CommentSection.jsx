import React from "react"
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { commentApi } from '../../api/services'
import { useAuthStore } from '../../store/authStore'
import { Spinner, ErrorMessage } from './index'
import { format } from 'date-fns'
import { Send, Trash2, Edit2, Check, X } from 'lucide-react'

export default function CommentSection({ targetType, targetId }) {
  const { user } = useAuthStore()
  const qc = useQueryClient()
  const [text, setText] = useState('')
  const [editing, setEditing] = useState(null) // { id, text }

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ['comments', targetType, targetId],
    queryFn: () => commentApi.getAll(targetType, targetId),
  })

  const createMut = useMutation({
    mutationFn: (data) => commentApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries(['comments', targetType, targetId])
      setText('')
    },
  })

  const updateMut = useMutation({
    mutationFn: ({ id, text }) => commentApi.update(id, { text, targetType, targetId }),
    onSuccess: () => {
      qc.invalidateQueries(['comments', targetType, targetId])
      setEditing(null)
    },
  })

  const deleteMut = useMutation({
    mutationFn: (id) => commentApi.delete(id),
    onSuccess: () => qc.invalidateQueries(['comments', targetType, targetId]),
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    createMut.mutate({ text, targetType, targetId })
  }

  return (
    <div>
      <h3 className="font-display font-semibold text-purple-900 mb-4">
        Comments <span className="text-purple-300 font-body font-normal text-sm">({comments.length})</span>
      </h3>

      {/* Comment form */}
      <form onSubmit={handleSubmit} className="flex gap-3 mb-6">
        <div className="w-8 h-8 bg-purple-300 rounded-full flex items-center justify-center text-purple-900 text-xs font-display font-bold shrink-0 mt-1">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1 flex gap-2">
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Write a comment..."
            className="input-field flex-1 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={!text.trim() || createMut.isPending}
            className="btn-primary px-4 py-2.5"
          >
            {createMut.isPending ? <Spinner /> : <Send size={16} />}
          </button>
        </div>
      </form>

      {isLoading && <div className="text-center py-4"><Spinner /></div>}

      {/* Comments list */}
      <div className="space-y-4">
        {comments.map(c => (
          <div key={c.id} className="flex gap-3">
            <div className="w-8 h-8 bg-purple-200 rounded-full flex items-center justify-center text-purple-700 text-xs font-display font-bold shrink-0 mt-0.5">
              {c.user.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="font-display font-semibold text-sm text-purple-900">{c.user.name}</span>
                <span className="text-xs text-purple-300 font-mono">
                  {format(new Date(c.timestamp), 'MMM d, HH:mm')}
                </span>
              </div>
              {editing?.id === c.id ? (
                <div className="flex gap-2">
                  <input
                    value={editing.text}
                    onChange={e => setEditing({ ...editing, text: e.target.value })}
                    className="input-field flex-1 py-1.5 text-sm"
                    autoFocus
                  />
                  <button
                    onClick={() => updateMut.mutate({ id: c.id, text: editing.text })}
                    className="text-purple-600 hover:text-purple-900 transition-colors"
                  >
                    {updateMut.isPending ? <Spinner /> : <Check size={16} />}
                  </button>
                  <button onClick={() => setEditing(null)} className="text-purple-300 hover:text-purple-600 transition-colors">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <p className="text-purple-700 text-sm leading-relaxed">{c.text}</p>
              )}
            </div>
            {c.user.email === user?.email && editing?.id !== c.id && (
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => setEditing({ id: c.id, text: c.text })}
                  className="text-purple-300 hover:text-purple-600 p-1 transition-colors"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  onClick={() => deleteMut.mutate(c.id)}
                  className="text-purple-300 hover:text-red-500 p-1 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {createMut.isError && <ErrorMessage message="Failed to post comment" />}
    </div>
  )
}
