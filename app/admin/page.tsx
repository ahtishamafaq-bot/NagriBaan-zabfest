'use client'

import { useState } from 'react'
import { mockReports } from '@/lib/mockData'
import { Report, Status } from '@/types'
import { StatusBadge, PriorityBadge } from '@/components/StatusBadge'
import { timeAgo } from '@/lib/mockData'
import { CheckCircle, Clock, Wrench, AlertTriangle, MapPin, Lock, Eye, EyeOff } from 'lucide-react'

const ADMIN_PASSWORD = 'nagribaan@admin'

function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [show, setShow] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem('admin_auth', '1')
      onLogin()
    } else {
      setError(true)
      setPassword('')
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock size={28} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">Admin Access</h1>
          <p className="text-sm text-gray-500 mt-1">Enter your password to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type={show ? 'text' : 'password'}
              value={password}
              onChange={e => { setPassword(e.target.value); setError(false) }}
              placeholder="Password"
              autoFocus
              className={`w-full border rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                error ? 'border-red-400 bg-red-50' : 'border-gray-300'
              }`}
            />
            <button
              type="button"
              onClick={() => setShow(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && (
            <p className="text-sm text-red-600 text-center">Incorrect password. Try again.</p>
          )}

          <button
            type="submit"
            className="w-full bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-primary-700 transition-colors"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  )
}

const STATUS_TRANSITIONS: Record<Status, Status[]> = {
  pending: ['verified', 'in_progress'],
  verified: ['in_progress'],
  in_progress: ['resolved'],
  resolved: [],
}

const STATUS_ICONS: Record<Status, React.ReactNode> = {
  pending: <Clock size={14} />,
  verified: <CheckCircle size={14} />,
  in_progress: <Wrench size={14} />,
  resolved: <CheckCircle size={14} />,
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(() =>
    typeof window !== 'undefined' && sessionStorage.getItem('admin_auth') === '1'
  )
  const [reports, setReports] = useState<Report[]>(mockReports)
  const [filter, setFilter] = useState<Status | 'all' | 'emergency'>('all')
  const [selected, setSelected] = useState<Report | null>(null)

  if (!authed) return <AdminLogin onLogin={() => setAuthed(true)} />

  function updateStatus(id: string, status: Status) {
    setReports(r => r.map(rep => rep.id === id ? { ...rep, status } : rep))
    setSelected(s => s?.id === id ? { ...s, status } : s)
  }

  const filtered = reports.filter(r => {
    if (filter === 'all') return true
    if (filter === 'emergency') return r.priority === 'emergency'
    return r.status === filter
  })

  const counts = {
    all: reports.length,
    emergency: reports.filter(r => r.priority === 'emergency').length,
    pending: reports.filter(r => r.status === 'pending').length,
    verified: reports.filter(r => r.status === 'verified').length,
    in_progress: reports.filter(r => r.status === 'in_progress').length,
    resolved: reports.filter(r => r.status === 'resolved').length,
  }

  return (
    <div className="flex h-[calc(100vh-56px)] sm:h-[calc(100vh-60px)] overflow-hidden">
      {/* Sidebar */}
      <div className={`${selected ? 'hidden sm:flex' : 'flex'} flex-col w-full sm:w-96 border-r border-gray-200 bg-white`}>
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h1 className="font-bold text-gray-900 text-lg">Authority Dashboard</h1>
            <p className="text-xs text-gray-500 mt-0.5">Manage & resolve citizen reports</p>
          </div>
          <button
            onClick={() => { sessionStorage.removeItem('admin_auth'); setAuthed(false) }}
            className="text-xs text-gray-400 hover:text-red-500 transition-colors"
          >
            Logout
          </button>
        </div>

        {/* Filter tabs */}
        <div className="px-3 py-2 flex gap-1 overflow-x-auto border-b border-gray-100">
          {([
            { key: 'all', label: 'All', color: 'bg-gray-600' },
            { key: 'emergency', label: '🚨 Emergency', color: 'bg-red-600' },
            { key: 'pending', label: 'Pending', color: 'bg-yellow-500' },
            { key: 'verified', label: 'Verified', color: 'bg-blue-500' },
            { key: 'in_progress', label: 'In Progress', color: 'bg-orange-500' },
            { key: 'resolved', label: 'Resolved', color: 'bg-green-600' },
          ] as const).map(({ key, label, color }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                filter === key ? `${color} text-white` : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {label}
              <span className={`ml-1 rounded-full px-1.5 ${filter === key ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'}`}>
                {counts[key]}
              </span>
            </button>
          ))}
        </div>

        {/* Report list */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {filtered.map(report => (
            <button
              key={report.id}
              onClick={() => setSelected(report)}
              className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${
                selected?.id === report.id ? 'bg-primary-50 border-l-2 border-primary-500' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 text-sm truncate">{report.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                    <MapPin size={10} /> {report.address}
                  </p>
                </div>
                {report.priority === 'emergency' && (
                  <AlertTriangle size={16} className="text-red-500 flex-shrink-0 animate-pulse" />
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                <StatusBadge status={report.status} />
                <PriorityBadge priority={report.priority} />
                <span className="ml-auto text-xs text-gray-400">{timeAgo(report.created_at)}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Detail panel */}
      <div className={`${selected ? 'flex' : 'hidden sm:flex'} flex-col flex-1 bg-gray-50`}>
        {selected ? (
          <>
            <div className="flex items-center gap-3 p-4 bg-white border-b border-gray-100">
              <button
                onClick={() => setSelected(null)}
                className="sm:hidden text-gray-500 hover:text-gray-700"
              >
                ← Back
              </button>
              <div className="flex-1 min-w-0">
                <h2 className="font-bold text-gray-900 truncate">{selected.title}</h2>
                <p className="text-xs text-gray-500">{selected.address}</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Status + priority */}
              <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <StatusBadge status={selected.status} />
                  <PriorityBadge priority={selected.priority} />
                  <span className="ml-auto text-xs text-gray-400">{timeAgo(selected.created_at)}</span>
                </div>
                <p className="text-sm text-gray-700">{selected.description}</p>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span>👥 {selected.verified_count} citizens verified</span>
                  <span>{selected.is_anonymous ? '🔒 Anonymous' : '👤 Identified'}</span>
                  <span>📍 {selected.lat.toFixed(4)}, {selected.lng.toFixed(4)}</span>
                </div>
              </div>

              {/* Action buttons */}
              {STATUS_TRANSITIONS[selected.status].length > 0 && (
                <div className="bg-white rounded-xl border border-gray-100 p-4">
                  <h3 className="font-semibold text-gray-700 text-sm mb-3">Update Status</h3>
                  <div className="space-y-2">
                    {STATUS_TRANSITIONS[selected.status].map(nextStatus => (
                      <button
                        key={nextStatus}
                        onClick={() => updateStatus(selected.id, nextStatus)}
                        className={`w-full flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
                          nextStatus === 'resolved'
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : nextStatus === 'in_progress'
                            ? 'bg-orange-500 text-white hover:bg-orange-600'
                            : 'bg-blue-500 text-white hover:bg-blue-600'
                        }`}
                      >
                        {STATUS_ICONS[nextStatus]}
                        Mark as {nextStatus.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selected.status === 'resolved' && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                  <CheckCircle size={32} className="mx-auto text-green-600 mb-2" />
                  <p className="font-bold text-green-700">Issue Resolved</p>
                  <p className="text-sm text-green-600 mt-1">This issue has been successfully addressed.</p>
                </div>
              )}

              {/* Notes */}
              <div className="bg-white rounded-xl border border-gray-100 p-4">
                <h3 className="font-semibold text-gray-700 text-sm mb-2">Authority Notes</h3>
                <textarea
                  placeholder="Add internal notes about action taken..."
                  rows={3}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                />
                <button className="mt-2 text-sm text-primary-600 font-medium hover:text-primary-700">Save Note</button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center p-8">
            <div>
              <div className="text-5xl mb-4">📋</div>
              <p className="font-semibold text-gray-600">Select an issue to review</p>
              <p className="text-sm text-gray-400 mt-1">Choose from the list on the left</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}