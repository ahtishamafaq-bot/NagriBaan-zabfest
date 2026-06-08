'use client'

import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import L from 'leaflet'
import { Report } from '@/types'
import { StatusBadge } from './StatusBadge'
import { timeAgo } from '@/lib/mockData'

const priorityColors: Record<string, string> = {
  emergency: '#dc2626',
  high: '#f97316',
  medium: '#eab308',
  low: '#22c55e',
}

function makeIcon(color: string) {
  return L.divIcon({
    className: '',
    html: `<div style="
      width:28px;height:28px;border-radius:50% 50% 50% 0;
      background:${color};border:2px solid white;
      transform:rotate(-45deg);box-shadow:0 2px 6px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -30],
  })
}

interface Props {
  reports: Report[]
  center?: [number, number]
  zoom?: number
  onSelect?: (report: Report) => void
}

export default function Map({ reports, center = [24.8607, 67.0011], zoom = 12, onSelect }: Props) {
  useEffect(() => {
    delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    })
  }, [])

  return (
    <MapContainer center={center} zoom={zoom} className="w-full h-full" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {reports.map(report => (
        <Marker
          key={report.id}
          position={[report.lat, report.lng]}
          icon={makeIcon(priorityColors[report.priority])}
          eventHandlers={{ click: () => onSelect?.(report) }}
        >
          {report.priority === 'emergency' && (
            <Circle
              center={[report.lat, report.lng]}
              radius={300}
              pathOptions={{ color: '#dc2626', fillColor: '#dc2626', fillOpacity: 0.1, weight: 1 }}
            />
          )}
          <Popup>
            <div className="min-w-[200px]">
              <p className="font-bold text-sm">{report.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">{report.address}</p>
              <div className="flex items-center gap-1 mt-2">
                <StatusBadge status={report.status} />
                <span className="text-xs text-gray-400 ml-auto">{timeAgo(report.created_at)}</span>
              </div>
              <p className="text-xs text-gray-600 mt-1 line-clamp-2">{report.description}</p>
              <p className="text-xs text-blue-600 mt-1 font-medium">👥 {report.verified_count} verified</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
