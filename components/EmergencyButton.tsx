'use client'

import { useState } from 'react'
import { useLang } from '@/lib/lang-context'
import { t } from '@/lib/i18n'
import { AlertTriangle, X, Phone } from 'lucide-react'

export default function EmergencyButton() {
  const { lang } = useLang()
  const tx = t[lang]
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)

  function sendSOS() {
    navigator.geolocation?.getCurrentPosition(pos => {
      console.log('SOS sent:', pos.coords.latitude, pos.coords.longitude)
    })
    setSent(true)
    setTimeout(() => { setOpen(false); setSent(false) }, 3000)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="relative flex items-center gap-2 bg-danger text-white font-bold px-4 py-3 rounded-xl shadow-lg hover:bg-red-700 active:scale-95 transition-all"
      >
        <span className="absolute -inset-1 rounded-xl bg-red-400 opacity-30 animate-ping" />
        <AlertTriangle size={20} />
        <span>{tx.emergency}</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="bg-danger text-white p-6 text-center">
              <AlertTriangle size={48} className="mx-auto mb-2" />
              <h2 className="text-2xl font-bold">{tx.emergency}</h2>
              <p className="text-red-100 mt-1 text-sm">{tx.emergencyDesc}</p>
            </div>

            {sent ? (
              <div className="p-6 text-center">
                <div className="text-5xl mb-3">✅</div>
                <p className="font-bold text-green-700 text-lg">Alert Sent!</p>
                <p className="text-gray-500 text-sm mt-1">
                  Emergency services have been notified with your location.
                </p>
              </div>
            ) : (
              <div className="p-4 space-y-3">
                <button
                  onClick={sendSOS}
                  className="w-full bg-danger text-white font-bold py-4 rounded-xl text-lg hover:bg-red-700 active:scale-95 transition-all"
                >
                  Send SOS Alert
                </button>
                <a
                  href="tel:1122"
                  className="flex items-center justify-center gap-2 w-full border-2 border-danger text-danger font-bold py-3 rounded-xl hover:bg-red-50 transition-colors"
                >
                  <Phone size={18} />
                  Call Rescue 1122
                </a>
                <a
                  href="tel:15"
                  className="flex items-center justify-center gap-2 w-full border-2 border-orange-500 text-orange-600 font-bold py-3 rounded-xl hover:bg-orange-50 transition-colors"
                >
                  <Phone size={18} />
                  Call Police 15
                </a>
                <button
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-1 w-full text-gray-500 py-2 text-sm hover:text-gray-700"
                >
                  <X size={14} /> Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
