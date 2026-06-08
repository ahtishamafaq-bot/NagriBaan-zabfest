'use client'

import dynamic from 'next/dynamic'
import { useState, useMemo } from 'react'
import { mockReports } from '@/lib/mockData'
import { Report, Category, Status } from '@/types'
import IssueCard from '@/components/IssueCard'
import EmergencyButton from '@/components/EmergencyButton'
import { useLang } from '@/lib/lang-context'
import { t } from '@/lib/i18n'
import { Filter, X } from 'lucide-react'

const Map = dynamic(() => import('@/components/Map'), { ssr: false, loading: () => (
  <div className="w-full h-full bg-gray-100 flex items-center justify-center">
    <div className="text-center text-gray-400">
      <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
      Loading map...
    </div>
  </div>
) })

const CATEGORIES: Array<{ value: Category | 'all'; label: string; icon: string }> = [
  { value: 'all', label: 'All', icon: '📍' },
  { value: 'infrastructure', label: 'Infrastructure', icon: '🏗️' },
  { value: 'safety', label: 'Safety', icon: '🛡️' },
  { value: 'utilities', label: 'Utilities', icon: '⚡' },
  { value: 'environment', label: 'Environment', icon: '🌿' },
  { value: 'transport', label: 'Transport', icon: '🚌' },
]

export default function HomePage() {
  const { lang } = useLang()
  const tx = t[lang]
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all')
  const [selectedStatus, setSelectedStatus] = useState<Status | 'all'>('all')
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [showList, setShowList] = useState(false)

  const filtered = useMemo(() => {
    return mockReports.filter(r => {
      if (selectedCategory !== 'all' && r.category !== selectedCategory) return false
      if (selectedStatus !== 'all' && r.status !== selectedStatus) return false
      return true
    })
  }, [selectedCategory, selectedStatus])

  return (
    <div className="relative h-[calc(100vh-56px)] sm:h-[calc(100vh-60px)] pb-16 sm:pb-0">
      {/* Map full screen */}
      <div className="absolute inset-0">
        <Map reports={filtered} onSelect={setSelectedReport} />
      </div>

      {/* Filter bar */}
      <div className="absolute top-3 left-3 right-3 z-10 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <div className="flex gap-1.5 bg-white/90 backdrop-blur rounded-xl p-1.5 shadow-lg flex-nowrap">
          {CATEGORIES.map(cat => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value as Category | 'all')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat.value
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-3 z-10 bg-white/90 backdrop-blur rounded-xl p-3 shadow-lg text-xs space-y-1">
        <p className="font-semibold text-gray-700 mb-1.5">Priority</p>
        {[
          { color: 'bg-red-500', label: 'Emergency' },
          { color: 'bg-orange-500', label: 'High' },
          { color: 'bg-yellow-400', label: 'Medium' },
          { color: 'bg-green-500', label: 'Low' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${color}`} />
            <span className="text-gray-600">{label}</span>
          </div>
        ))}
        <p className="text-gray-400 pt-1">{filtered.length} issues shown</p>
      </div>

      {/* Emergency button */}
      <div className="absolute top-3 right-3 z-10 sm:hidden">
        <EmergencyButton />
      </div>
      <div className="absolute bottom-4 right-3 z-10 hidden sm:block">
        <EmergencyButton />
      </div>

      {/* Toggle list */}
      <button
        onClick={() => setShowList(v => !v)}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 bg-white shadow-lg rounded-full px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 sm:hidden"
      >
        <Filter size={14} /> {showList ? 'Hide' : 'Show'} List ({filtered.length})
      </button>

      {/* Issue detail popup */}
      {selectedReport && (
        <div className="absolute bottom-20 sm:bottom-4 left-3 right-3 sm:left-auto sm:right-4 sm:w-80 z-20">
          <div className="bg-white rounded-xl shadow-xl">
            <button
              onClick={() => setSelectedReport(null)}
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
            >
              <X size={18} />
            </button>
            <div className="p-4">
              <IssueCard report={selectedReport} />
            </div>
          </div>
        </div>
      )}

      {/* Sliding list panel */}
      {showList && (
        <div className="absolute inset-x-0 bottom-16 z-20 max-h-[60vh] overflow-y-auto bg-gray-50 rounded-t-2xl shadow-2xl sm:hidden p-3 space-y-2">
          <div className="sticky top-0 bg-gray-50 pb-2 flex items-center justify-between">
            <h2 className="font-bold text-gray-800">Issues ({filtered.length})</h2>
            <button onClick={() => setShowList(false)}><X size={18} /></button>
          </div>
          {filtered.map(r => <IssueCard key={r.id} report={r} onSelect={setSelectedReport} />)}
        </div>
      )}
    </div>
  )
}
