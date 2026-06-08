export type Category =
  | 'infrastructure'
  | 'safety'
  | 'utilities'
  | 'environment'
  | 'transport'

export type Status = 'pending' | 'verified' | 'in_progress' | 'resolved'

export type Priority = 'low' | 'medium' | 'high' | 'emergency'

export interface Report {
  id: string
  title: string
  description: string
  category: Category
  status: Status
  priority: Priority
  lat: number
  lng: number
  address?: string
  photo_url?: string
  verified_count: number
  created_at: string
  user_id?: string
  is_anonymous: boolean
}

export interface EmergencyAlert {
  id: string
  type: string
  lat: number
  lng: number
  description: string
  created_at: string
  status: 'active' | 'responded' | 'resolved'
}

export interface AdminStats {
  total: number
  pending: number
  verified: number
  in_progress: number
  resolved: number
  emergency: number
  by_category: Record<Category, number>
}
