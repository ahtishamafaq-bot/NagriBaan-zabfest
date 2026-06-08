import { Status, Priority } from '@/types'

const statusStyles: Record<Status, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  verified: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-orange-100 text-orange-800',
  resolved: 'bg-green-100 text-green-800',
}

const statusLabels: Record<Status, string> = {
  pending: 'Pending',
  verified: 'Verified',
  in_progress: 'In Progress',
  resolved: 'Resolved',
}

const priorityStyles: Record<Priority, string> = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  emergency: 'bg-red-100 text-red-800 font-bold',
}

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusStyles[status]}`}>
      {statusLabels[status]}
    </span>
  )
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${priorityStyles[priority]}`}>
      {priority === 'emergency' ? '🚨 ' : ''}{priority.charAt(0).toUpperCase() + priority.slice(1)}
    </span>
  )
}
