'use client'

import { mockReports, mockStats } from '@/lib/mockData'
import IssueCard from '@/components/IssueCard'
import { useLang } from '@/lib/lang-context'
import { t } from '@/lib/i18n'
import { useState } from 'react'
import { Category, Status } from '@/types'
import { TrendingUp, CheckCircle, AlertTriangle, Activity } from 'lucide-react'

const categoryColors: Record<string, string> = {
  infrastructure: 'bg-blue-500',
  safety: 'bg-purple-500',
  utilities: 'bg-yellow-500',
  environment: 'bg-green-500',
  transport: 'bg-indigo-500',
}

const categoryEmojis: Record<string, string> = {
  infrastructure: '🏗️',
  safety: '🛡️',
  utilities: '⚡',
  environment: '🌿',
  transport: '🚌',
}

export default function DashboardPage() {
  const { lang } = useLang()
  const tx = t[lang]
  const [statusFilter, setStatusFilter] = useState<Status | 'all'>('all')

  const filtered = statusFilter === 'all'
    ? mockReports
    : mockReports.filter(r => r.status === statusFilter)

  const resolutionRate = Math.round((mockStats.resolved / mockStats.total) * 100)
  const verificationRate = Math.round(
    (mockReports.filter(r => r.status !== 'pending').length / mockStats.total) * 100
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-24 sm:pb-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{tx.dashboard}</h1>
        <p className="text-gray-500 text-sm mt-1">Public transparency — all data is real-time</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          icon={<Activity size={20} className="text-blue-600" />}
          label={tx.totalReports}
          value={mockStats.total}
          bg="bg-blue-50"
        />
        <StatCard
          icon={<CheckCircle size={20} className="text-green-600" />}
          label={tx.resolvedToday}
          value={mockStats.resolved}
          bg="bg-green-50"
          suffix={`${resolutionRate}%`}
        />
        <StatCard
          icon={<AlertTriangle size={20} className="text-red-600" />}
          label={tx.activeEmergencies}
          value={mockStats.emergency}
          bg="bg-red-50"
          highlight={mockStats.emergency > 0}
        />
        <StatCard
          icon={<TrendingUp size={20} className="text-purple-600" />}
          label={tx.verificationRate}
          value={`${verificationRate}%`}
          bg="bg-purple-50"
        />
      </div>

      {/* Category breakdown */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h2 className="font-bold text-gray-800 mb-4">Issues by Category</h2>
        <div className="space-y-3">
          {Object.entries(mockStats.by_category).map(([cat, count]) => {
            const pct = Math.round((count / mockStats.total) * 100)
            return (
              <div key={cat}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-700 flex items-center gap-1.5">
                    {categoryEmojis[cat]} {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </span>
                  <span className="text-sm font-medium text-gray-600">{count} ({pct}%)</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${categoryColors[cat]} rounded-full transition-all`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Status pipeline */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h2 className="font-bold text-gray-800 mb-4">Resolution Pipeline</h2>
        <div className="flex items-center gap-1 sm:gap-2">
          {[
            { status: 'pending', label: 'Pending', color: 'bg-yellow-400', count: mockStats.pending },
            { status: 'verified', label: 'Verified', color: 'bg-blue-500', count: mockStats.verified },
            { status: 'in_progress', label: 'In Progress', color: 'bg-orange-400', count: mockStats.in_progress },
            { status: 'resolved', label: 'Resolved', color: 'bg-green-500', count: mockStats.resolved },
          ].map(({ status, label, color, count }, i, arr) => (
            <div key={status} className="flex items-center flex-1 min-w-0">
              <div className={`flex-1 text-center py-3 px-2 rounded-lg ${color} text-white min-w-0`}>
                <p className="font-bold text-lg leading-none">{count}</p>
                <p className="text-xs mt-1 opacity-90 truncate">{label}</p>
              </div>
              {i < arr.length - 1 && (
                <div className="text-gray-300 text-lg mx-1 flex-shrink-0">→</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Issue list */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-gray-800">Recent Issues</h2>
          <div className="flex gap-1">
            {(['all', 'pending', 'verified', 'in_progress', 'resolved'] as const).map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {s === 'all' ? 'All' : s.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          {filtered.map(r => <IssueCard key={r.id} report={r} />)}
        </div>
      </div>
    </div>
  )
}

function StatCard({
  icon, label, value, bg, suffix, highlight,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  bg: string
  suffix?: string
  highlight?: boolean
}) {
  return (
    <div className={`${bg} rounded-2xl p-4 ${highlight ? 'ring-2 ring-red-300 animate-pulse' : ''}`}>
      <div className="flex items-center gap-2 mb-2">{icon}</div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {suffix && <p className="text-xs font-medium text-gray-500 -mt-0.5">{suffix} resolved</p>}
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  )
}
