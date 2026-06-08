'use client'

import { LangProvider, useLang } from '@/lib/lang-context'
import Navbar from '@/components/Navbar'

function Inner({ children }: { children: React.ReactNode }) {
  const { lang } = useLang()
  return (
    <div lang={lang} dir={lang === 'ur' ? 'rtl' : 'ltr'} className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">{children}</main>
    </div>
  )
}

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <LangProvider>
      <Inner>{children}</Inner>
    </LangProvider>
  )
}
