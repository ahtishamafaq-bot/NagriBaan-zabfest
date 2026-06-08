'use client'

import { Report } from '@/types'
import { StatusBadge, PriorityBadge } from './StatusBadge'
import { timeAgo } from '@/lib/mockData'
import { MapPin, CheckCircle, Users } from 'lucide-react'
import { useState } from 'react'

const categoryIcons: Record<string, string> = {
  infrastructure: '🏗️',
  safety: '🛡️',
  utilities: '⚡',
  environment: '🌿',
  transport: '🚌',
}

interface Props {
  report: Report
  onVerify?: (id: string) => void
  onSelect?: (report: Report) => void
}

export default function IssueCard({ report, onVerify, onSelect }: Props) {
  const [verified, setVerified] = useState(false)
  const [count, setCount] = useState(report.verified_count)

  function handleVerify() {
    if (verified) return
    setVerified(true)
    setCount(c => c + 1)
    onVerify?.(report.id)
  }

  return (
    <div onClick={() => onSelect?.(report)} className={`bg-white rounded-xl shadow-sm border ${onSelect ? 'cursor-pointer' : ''} ${
      report.priority === 'emergency' ? 'border-red-300' : 'border-gray-100'
    } p-4 hover:shadow-md transition-shadow`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <span className="text-2xl flex-shrink-0">{categoryIcons[report.category]}</span>
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-900 leading-tight truncate">{report.title}</h3>
            <div className="flex items-center gap-1 mt-0.5 text-xs text-gray-500">
              <MapPin size={11} />
              <span className="truncate">{report.address}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <StatusBadge status={report.status} />
          <PriorityBadge priority={report.priority} />
        </div>
      </div>

      <p className="mt-2 text-sm text-gray-600 line-clamp-2">{report.description}</p>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <Users size={12} />
            {count} verified
          </span>
          <span>{timeAgo(report.created_at)}</span>
          {report.is_anonymous && <span className="italic">Anonymous</span>}
        </div>

        {report.status !== 'resolved' && (
          <button
            onClick={handleVerify}
            disabled={verified}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              verified
                ? 'bg-green-100 text-green-700 cursor-default'
                : 'bg-primary-600 text-white hover:bg-primary-700 active:scale-95'
            }`}
          >
            <CheckCircle size={13} />
            {verified ? 'Verified!' : 'Verify'}
          </button>
        )}
      </div>
    </div>
  )
}
