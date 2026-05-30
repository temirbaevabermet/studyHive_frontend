import React from "react"
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import {
  LayoutDashboard, BookOpen, Users, Calendar,
  User, LogOut, Sparkles
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/notes', icon: BookOpen, label: 'Notes' },
  { to: '/groups', icon: Users, label: 'Groups' },
  { to: '/sessions', icon: Calendar, label: 'Sessions' },
]

export default function Layout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex bg-purple-50/40">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-purple-100 shadow-purple-sm fixed inset-y-0">
        {/* Logo */}
        <div className="px-6 py-6 border-b border-purple-100">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-purple-900 rounded-2xl flex items-center justify-center p-1.5">
                <img src="/bee.png" alt="logo" className="w-full h-full object-contain" style={{ filter: 'brightness(0) invert(1)' }} />
            </div>
            <span className="font-display font-bold text-xl text-purple-950">StudyHive</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-2xl font-body font-medium text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-purple-100 text-purple-900'
                    : 'text-purple-600 hover:bg-purple-50 hover:text-purple-900'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-purple-100 space-y-1">
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-2xl font-body font-medium text-sm transition-all ${
                isActive ? 'bg-purple-100 text-purple-900' : 'text-purple-600 hover:bg-purple-50 hover:text-purple-900'
              }`
            }
          >
            <div className="w-7 h-7 bg-purple-300 rounded-full flex items-center justify-center text-purple-900 text-xs font-display font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <span className="truncate">{user?.name}</span>
          </NavLink>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-body font-medium text-sm text-red-400 hover:bg-red-50 hover:text-red-600 transition-all"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-purple-100 flex justify-around py-2 z-50">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                isActive ? 'text-purple-900' : 'text-purple-400'
              }`
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              isActive ? 'text-purple-900' : 'text-purple-400'
            }`
          }
        >
          <User size={20} />
          Profile
        </NavLink>
      </nav>

      {/* Main */}
      <main className="flex-1 md:ml-64 pb-20 md:pb-0">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
