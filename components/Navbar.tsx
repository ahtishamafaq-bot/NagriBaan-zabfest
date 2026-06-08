'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLang } from '@/lib/lang-context'
import { t } from '@/lib/i18n'
import { Map, Plus, BarChart2, ShieldAlert, Globe } from 'lucide-react'

export default function Navbar() {
  const { lang, setLang } = useLang()
  const pathname = usePathname()
  const tx = t[lang]

  const links = [
    { href: '/', label: tx.home, icon: Map },
    { href: '/report', label: tx.report, icon: Plus },
    { href: '/dashboard', label: tx.dashboard, icon: BarChart2 },
    { href: '/admin', label: tx.admin, icon: ShieldAlert },
  ]

  return (
    <>
      {/* Top bar (desktop) */}
      <nav className="hidden sm:flex items-center justify-between bg-primary-600 text-white px-4 py-3 shadow-lg">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏙️</span>
          <div>
            <span className="font-bold text-lg leading-none block">{tx.appName}</span>
            <span className="text-primary-100 text-xs">{tx.tagline}</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname === href
                  ? 'bg-white text-primary-700'
                  : 'hover:bg-primary-700 text-white'
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
          <button
            onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
            className="ml-2 flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 border border-primary-400"
          >
            <Globe size={16} />
            {lang === 'en' ? 'اردو' : 'English'}
          </button>
        </div>
      </nav>

      {/* Bottom nav (mobile) */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 flex">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex-1 flex flex-col items-center justify-center py-2 text-xs font-medium ${
              pathname === href ? 'text-primary-600' : 'text-gray-500'
            }`}
          >
            <Icon size={20} className={pathname === href ? 'text-primary-600' : 'text-gray-400'} />
            <span className="mt-0.5 truncate max-w-[60px] text-center">{label}</span>
          </Link>
        ))}
        <button
          onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
          className="flex-1 flex flex-col items-center justify-center py-2 text-xs font-medium text-gray-500"
        >
          <Globe size={20} className="text-gray-400" />
          <span className="mt-0.5">{lang === 'en' ? 'اردو' : 'EN'}</span>
        </button>
      </nav>

      {/* Mobile top bar */}
      <div className="sm:hidden bg-primary-600 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🏙️</span>
          <span className="font-bold">{tx.appName}</span>
        </div>
        <span className="text-primary-100 text-xs">{tx.tagline}</span>
      </div>
    </>
  )
}
