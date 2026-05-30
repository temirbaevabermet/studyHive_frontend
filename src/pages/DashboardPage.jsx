import React from "react"
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '../store/authStore'
import { noteApi, groupApi, sessionApi } from '../api/services'
import { Link } from 'react-router-dom'
import { BookOpen, Users, Calendar, ArrowRight, FileText, TrendingUp, Sparkles } from 'lucide-react'
import { PageLoader } from '../components/ui'
import { format } from 'date-fns'

function StatCard({ icon, label, value, color }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>{icon}</div>
      <div>
        <p className="text-purple-400 text-sm font-body">{label}</p>
        <p className="font-display font-bold text-2xl text-purple-950">{value}</p>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuthStore()

  const { data: notes = [], isLoading: nl } = useQuery({ queryKey: ['notes'], queryFn: () => noteApi.getAll() })
  const { data: groups = [], isLoading: gl } = useQuery({ queryKey: ['groups'], queryFn: () => groupApi.getAll() })
  const { data: sessions = [], isLoading: sl } = useQuery({ queryKey: ['sessions'], queryFn: () => sessionApi.getAll() })

  const isLoading = nl || gl || sl

  const recentNotes = [...notes].slice(0, 3)
  const upcomingSessions = [...sessions]
    .filter(s => new Date(s.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3)

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <img src="/bee.png" alt="bee" className="w-8 h-8 object-contain animate-float" style={{ filter: 'invert(35%) sepia(50%) saturate(500%) hue-rotate(220deg) brightness(90%)' }} />
          <h1 className="font-display font-bold text-2xl md:text-3xl text-purple-950">
            Hey, {user?.name?.split(' ')[0]}!
          </h1>
        </div>
        <p className="text-purple-400 font-body text-sm">Ready to study? Here's what's happening.</p>
      </div>

      {isLoading ? <PageLoader /> : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard icon={<FileText size={20} className="text-purple-700" />} label="Notes" value={notes.length} color="bg-purple-100" />
            <StatCard icon={<Users size={20} className="text-purple-700" />} label="Groups" value={groups.length} color="bg-purple-100" />
            <StatCard icon={<Calendar size={20} className="text-purple-700" />} label="Sessions" value={sessions.length} color="bg-purple-100" />
            <StatCard icon={<TrendingUp size={20} className="text-purple-700" />} label="Upcoming" value={upcomingSessions.length} color="bg-purple-100" />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-semibold text-purple-900 flex items-center gap-2">
                  <BookOpen size={18} className="text-purple-600" /> Recent Notes
                </h2>
                <Link to="/notes" className="text-purple-500 text-sm hover:text-purple-900 flex items-center gap-1 transition-colors">
                  All <ArrowRight size={14} />
                </Link>
              </div>
              {recentNotes.length === 0 ? (
                <p className="text-purple-300 text-sm text-center py-6">No notes yet</p>
              ) : (
                <div className="space-y-3">
                  {recentNotes.map(n => (
                    <Link key={n.id} to={`/notes/${n.id}`} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-purple-50 transition-colors group">
                      <div className="w-8 h-8 bg-purple-100 rounded-xl flex items-center justify-center shrink-0">
                        <FileText size={15} className="text-purple-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-display font-medium text-sm text-purple-900 truncate group-hover:text-purple-600 transition-colors">{n.title}</p>
                        <p className="text-xs text-purple-300 font-mono">{n.course}</p>
                      </div>
                      {n.averageRating && (
                        <span className="text-xs text-purple-400 font-mono">★ {n.averageRating.toFixed(1)}</span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-semibold text-purple-900 flex items-center gap-2">
                  <Calendar size={18} className="text-purple-600" /> Upcoming Sessions
                </h2>
                <Link to="/sessions" className="text-purple-500 text-sm hover:text-purple-900 flex items-center gap-1 transition-colors">
                  All <ArrowRight size={14} />
                </Link>
              </div>
              {upcomingSessions.length === 0 ? (
                <p className="text-purple-300 text-sm text-center py-6">No upcoming sessions</p>
              ) : (
                <div className="space-y-3">
                  {upcomingSessions.map(s => (
                    <Link key={s.id} to={`/sessions/${s.id}`} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-purple-50 transition-colors group">
                      <div className="w-8 h-8 bg-purple-100 rounded-xl flex items-center justify-center shrink-0">
                        <Calendar size={15} className="text-purple-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-display font-medium text-sm text-purple-900 truncate group-hover:text-purple-600 transition-colors">{s.subject}</p>
                        <p className="text-xs text-purple-300 font-mono">{format(new Date(s.date), 'MMM d, HH:mm')} · {s.location}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="card md:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-semibold text-purple-900 flex items-center gap-2">
                  <Users size={18} className="text-purple-600" /> Study Groups
                </h2>
                <Link to="/groups" className="text-purple-500 text-sm hover:text-purple-900 flex items-center gap-1 transition-colors">
                  All <ArrowRight size={14} />
                </Link>
              </div>
              {groups.length === 0 ? (
                <p className="text-purple-300 text-sm text-center py-6">No groups yet</p>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {groups.slice(0, 6).map(g => (
                    <Link key={g.id} to={`/groups/${g.id}`} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-purple-50 border border-purple-100 transition-all hover:border-purple-200 group">
                      <div className="w-9 h-9 bg-purple-900 rounded-xl flex items-center justify-center text-white text-sm font-display font-bold shrink-0">
                        {g.groupName?.[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display font-medium text-sm text-purple-900 truncate">{g.groupName}</p>
                        <p className="text-xs text-purple-400">{g.memberCount} members</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}