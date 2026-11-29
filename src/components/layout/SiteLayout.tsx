import { Outlet, useLocation } from 'react-router-dom'

import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'

export function SiteLayout() {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <main key={pathname} className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}