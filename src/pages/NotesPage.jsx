import React from "react"
import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { noteApi } from '../api/services'
import { PageHeader, PageLoader, EmptyState, Modal, ErrorMessage, SearchBar } from '../components/ui'
import { Upload, Download, Trash2, Plus, FileText, Star } from 'lucide-react'
import { format } from 'date-fns'
import { useAuthStore } from '../store/authStore'

function UploadModal({ open, onClose }) {
  const qc = useQueryClient()
  const [form, setForm] = useState({ title: '', course: '' })
  const [file, setFile] = useState(null)
  const fileRef = useRef()

  const mut = useMutation({
    mutationFn: () => {
      const fd = new FormData()
      fd.append('title', form.title)
      fd.append('course', form.course)
      fd.append('file', file)
      return noteApi.upload(fd)
    },
    onSuccess: () => {
      qc.invalidateQueries(['notes'])
      onClose()
      setForm({ title: '', course: '' })
      setFile(null)
    },
  })

  return (
    <Modal open={open} onClose={onClose} title="Upload Note">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Title</label>
          <input className="input-field" placeholder="e.g. Week 3 Lecture Notes" value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })} required />
        </div>
        <div>
          <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">Course</label>
          <input className="input-field" placeholder="e.g. CS301" value={form.course}
            onChange={e => setForm({ ...form, course: e.target.value })} required />
        </div>
        <div>
          <label className="block text-sm font-display font-medium text-purple-700 mb-1.5">File</label>
          <div
            onClick={() => fileRef.current.click()}
            className="border-2 border-dashed border-purple-200 rounded-2xl p-6 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-all"
          >
            {file ? (
              <p className="text-purple-700 text-sm font-medium">{file.name}</p>
            ) : (
              <>
                <Upload size={24} className="mx-auto mb-2 text-purple-300" />
                <p className="text-purple-400 text-sm">Click to select file (max 10MB)</p>
              </>
            )}
            <input ref={fileRef} type="file" className="hidden" onChange={e => setFile(e.target.files[0])} />
          </div>
        </div>
        {mut.isError && <ErrorMessage message="Upload failed. Please try again." />}
        <div className="flex gap-3 justify-end pt-2">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button
            onClick={() => mut.mutate()}
            disabled={!form.title || !form.course || !file || mut.isPending}
            className="btn-primary flex items-center gap-2"
          >
            {mut.isPending ? <span className="animate-spin">⟳</span> : <Upload size={16} />}
            Upload
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default function NotesPage() {
  const { user } = useAuthStore()
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [showUpload, setShowUpload] = useState(false)

  const { data: notes = [], isLoading } = useQuery({
    queryKey: ['notes'],
    queryFn: () => noteApi.getAll(),
  })

  const deleteMut = useMutation({
    mutationFn: noteApi.delete,
    onSuccess: () => qc.invalidateQueries(['notes']),
  })

  const filtered = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.course.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Notes"
        decoration={<FileText size={24} className="text-purple-600" />}
        subtitle="Browse and share study materials"
        action={
          <button onClick={() => setShowUpload(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Upload Note
          </button>
        }
      />

      <div className="mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by title or course..." />
      </div>

      {isLoading ? <PageLoader /> : filtered.length === 0 ? (
        <EmptyState
          icon={<FileText size={40} className="text-purple-300" />}
          title="No notes found"
          description={search ? 'Try a different search term' : 'Be the first to upload study materials!'}
          action={!search && <button onClick={() => setShowUpload(true)} className="btn-primary flex items-center gap-2 mx-auto"><Plus size={16} /> Upload Note</button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(note => (
            <div key={note.id} className="card group relative">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 bg-purple-100 rounded-2xl flex items-center justify-center shrink-0">
                  <FileText size={18} className="text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/notes/${note.id}`}>
                    <h3 className="font-display font-semibold text-purple-900 text-sm leading-snug hover:text-purple-600 transition-colors line-clamp-2">{note.title}</h3>
                  </Link>
                  <span className="badge-light text-xs mt-1">{note.course}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-purple-400">
                <span className="font-body">{note.uploader.name}</span>
                <span className="font-mono">{format(new Date(note.createdAt), 'MMM d')}</span>
              </div>

              {note.averageRating != null && (
                <div className="flex items-center gap-1 mt-2">
                  <Star size={12} className="text-purple-500 fill-purple-500" />
                  <span className="text-xs text-purple-500 font-mono">{note.averageRating.toFixed(1)}</span>
                </div>
              )}

              <div className="flex gap-2 mt-4 pt-3 border-t border-purple-100">
                <a
                  href={noteApi.downloadUrl(note.id)}
                  download
                  className="btn-secondary flex-1 flex items-center justify-center gap-1 py-2 text-sm"
                >
                  <Download size={14} /> Download
                </a>
                {note.uploader.email === user?.email && (
                  <button
                    onClick={() => deleteMut.mutate(note.id)}
                    className="p-2 text-purple-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <UploadModal open={showUpload} onClose={() => setShowUpload(false)} />
    </div>
  )
}