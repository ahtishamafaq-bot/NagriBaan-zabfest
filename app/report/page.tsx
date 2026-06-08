'use client'

import { useState } from 'react'
import { useLang } from '@/lib/lang-context'
import { t } from '@/lib/i18n'
import { Category, Priority } from '@/types'
import { enqueueReport, isOnline } from '@/lib/offline'
import { MapPin, Camera, AlertTriangle, CheckCircle, Loader2, WifiOff } from 'lucide-react'

const CATEGORIES: Array<{ value: Category; label: string; icon: string; desc: string }> = [
  { value: 'infrastructure', label: 'Infrastructure', icon: '🏗️', desc: 'Potholes, streetlights, roads' },
  { value: 'safety', label: 'Public Safety', icon: '🛡️', desc: 'Harassment, unsafe zones, theft' },
  { value: 'utilities', label: 'Utilities', icon: '⚡', desc: 'Load shedding, water shortage' },
  { value: 'environment', label: 'Environment', icon: '🌿', desc: 'Garbage, pollution, flooding' },
  { value: 'transport', label: 'Transport', icon: '🚌', desc: 'Bus routes, traffic, road signs' },
]

const PRIORITIES: Array<{ value: Priority; label: string; color: string }> = [
  { value: 'low', label: 'Low — informational', color: 'border-green-300 bg-green-50 text-green-700' },
  { value: 'medium', label: 'Medium — needs attention', color: 'border-yellow-300 bg-yellow-50 text-yellow-700' },
  { value: 'high', label: 'High — urgent', color: 'border-orange-300 bg-orange-50 text-orange-700' },
  { value: 'emergency', label: '🚨 Emergency — immediate danger', color: 'border-red-400 bg-red-50 text-red-700 font-bold' },
]

type Step = 'category' | 'details' | 'location' | 'review'

export default function ReportPage() {
  const { lang } = useLang()
  const tx = t[lang]

  const [step, setStep] = useState<Step>('category')
  const [category, setCategory] = useState<Category | null>(null)
  const [priority, setPriority] = useState<Priority>('medium')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [address, setAddress] = useState('')
  const [lat, setLat] = useState<number | null>(null)
  const [lng, setLng] = useState<number | null>(null)
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [locating, setLocating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  function detectLocation() {
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLat(pos.coords.latitude)
        setLng(pos.coords.longitude)
        setAddress(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`)
        setLocating(false)
      },
      () => {
        setAddress('Location detection failed')
        setLocating(false)
      }
    )
  }

  async function handleSubmit() {
    if (!category) return
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 1000))

    enqueueReport({
      title,
      description,
      category,
      priority,
      lat: lat ?? 24.8607,
      lng: lng ?? 67.0011,
      address,
      is_anonymous: isAnonymous,
    })

    setSubmitting(false)
    setSubmitted(true)
  }

  function reset() {
    setStep('category')
    setCategory(null)
    setPriority('medium')
    setTitle('')
    setDescription('')
    setAddress('')
    setLat(null)
    setLng(null)
    setSubmitted(false)
  }

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto p-6 pt-12 text-center">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{tx.submitted}</h2>
        {!isOnline() && (
          <div className="flex items-center justify-center gap-2 bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-4 text-sm text-yellow-700">
            <WifiOff size={16} /> {tx.offlineNotice}
          </div>
        )}
        <p className="text-gray-500 mb-6">Your report has been queued and will be visible on the map after verification.</p>
        <button
          onClick={reset}
          className="bg-primary-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary-700 transition-colors"
        >
          Report Another Issue
        </button>
      </div>
    )
  }

  const steps: Step[] = ['category', 'details', 'location', 'review']
  const stepIdx = steps.indexOf(step)

  return (
    <div className="max-w-lg mx-auto p-4 pb-24 sm:pb-8">
      <h1 className="text-xl font-bold text-gray-900 mb-1">{tx.report}</h1>

      {!isOnline() && (
        <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-4 text-sm text-yellow-700">
          <WifiOff size={15} /> {tx.offlineNotice}
        </div>
      )}

      {/* Progress */}
      <div className="flex gap-1.5 mb-6">
        {steps.map((s, i) => (
          <div
            key={s}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i <= stepIdx ? 'bg-primary-600' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>

      {/* Step: Category */}
      {step === 'category' && (
        <div className="space-y-3">
          <h2 className="font-semibold text-gray-700 mb-3">1. What type of issue?</h2>
          {CATEGORIES.map(cat => (
            <button
              key={cat.value}
              onClick={() => { setCategory(cat.value); setStep('details') }}
              className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-gray-100 hover:border-primary-300 hover:bg-primary-50 transition-all text-left"
            >
              <span className="text-3xl">{cat.icon}</span>
              <div>
                <p className="font-semibold text-gray-900">{cat.label}</p>
                <p className="text-sm text-gray-500">{cat.desc}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Step: Details */}
      {step === 'details' && (
        <div className="space-y-4">
          <h2 className="font-semibold text-gray-700">2. Describe the issue</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{tx.title} *</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Large pothole on main road"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{tx.description} *</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Provide more details..."
              rows={4}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
            <div className="space-y-2">
              {PRIORITIES.map(p => (
                <label key={p.value} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${priority === p.value ? p.color + ' border-current' : 'border-gray-100 text-gray-600'}`}>
                  <input
                    type="radio"
                    name="priority"
                    value={p.value}
                    checked={priority === p.value}
                    onChange={() => setPriority(p.value)}
                    className="accent-primary-600"
                  />
                  {p.label}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{tx.photo}</label>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-colors">
              <Camera size={24} className="mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-500">Tap to take a photo or upload</p>
              <input type="file" accept="image/*" capture="environment" className="hidden" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="anon"
              checked={isAnonymous}
              onChange={e => setIsAnonymous(e.target.checked)}
              className="w-4 h-4 accent-primary-600"
            />
            <label htmlFor="anon" className="text-sm text-gray-600">{tx.anonymous}</label>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setStep('category')} className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50">Back</button>
            <button
              onClick={() => setStep('location')}
              disabled={!title || !description}
              className="flex-1 bg-primary-600 text-white py-3 rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Step: Location */}
      {step === 'location' && (
        <div className="space-y-4">
          <h2 className="font-semibold text-gray-700">3. Where is this issue?</h2>

          <button
            onClick={detectLocation}
            disabled={locating}
            className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white py-3 rounded-xl font-medium hover:bg-primary-700 disabled:opacity-60"
          >
            {locating ? <Loader2 size={18} className="animate-spin" /> : <MapPin size={18} />}
            {locating ? 'Detecting...' : tx.detectLocation}
          </button>

          {lat && lng && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-sm text-green-700 flex items-center gap-2">
              <CheckCircle size={16} /> Location detected: {lat.toFixed(4)}, {lng.toFixed(4)}
            </div>
          )}

          <div className="relative">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <MapPin size={16} className="text-gray-400" />
            </div>
            <input
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="Or enter address manually..."
              className="w-full border border-gray-300 rounded-xl pl-9 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setStep('details')} className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50">Back</button>
            <button
              onClick={() => setStep('review')}
              disabled={!address && !lat}
              className="flex-1 bg-primary-600 text-white py-3 rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50"
            >
              Review
            </button>
          </div>
        </div>
      )}

      {/* Step: Review */}
      {step === 'review' && (
        <div className="space-y-4">
          <h2 className="font-semibold text-gray-700">4. Review & Submit</h2>

          <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
            {[
              { label: 'Category', value: CATEGORIES.find(c => c.value === category)?.icon + ' ' + CATEGORIES.find(c => c.value === category)?.label },
              { label: 'Priority', value: priority.charAt(0).toUpperCase() + priority.slice(1) },
              { label: 'Title', value: title },
              { label: 'Description', value: description },
              { label: 'Location', value: address || `${lat?.toFixed(4)}, ${lng?.toFixed(4)}` },
              { label: 'Anonymous', value: isAnonymous ? 'Yes' : 'No' },
            ].map(({ label, value }) => (
              <div key={label} className="px-4 py-3 flex gap-4">
                <span className="text-sm font-medium text-gray-500 w-24 flex-shrink-0">{label}</span>
                <span className="text-sm text-gray-900">{value}</span>
              </div>
            ))}
          </div>

          {priority === 'emergency' && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
              <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
              For life-threatening emergencies, also use the Emergency SOS button for immediate response.
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => setStep('location')} className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50">Back</button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-primary-700 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting ? <><Loader2 size={16} className="animate-spin" /> {tx.submitting}</> : tx.submitReport}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
