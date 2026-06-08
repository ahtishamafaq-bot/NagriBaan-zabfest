import { Report } from '@/types'

const QUEUE_KEY = 'nagribaan_offline_queue'

export function enqueueReport(report: Omit<Report, 'id' | 'created_at' | 'verified_count' | 'status'>): void {
  const queue = getQueue()
  const entry = {
    ...report,
    id: `offline_${Date.now()}`,
    created_at: new Date().toISOString(),
    verified_count: 0,
    status: 'pending' as const,
  }
  queue.push(entry)
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue))
}

export function getQueue(): Report[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]')
  } catch {
    return []
  }
}

export function clearQueue(): void {
  localStorage.removeItem(QUEUE_KEY)
}

export function isOnline(): boolean {
  if (typeof window === 'undefined') return true
  return navigator.onLine
}
