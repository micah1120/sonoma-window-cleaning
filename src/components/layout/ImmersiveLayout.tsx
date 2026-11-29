import { Outlet } from 'react-router-dom'

export function ImmersiveLayout() {
  return (
    <div className="min-h-svh bg-[var(--oasis-canvas)] text-oasis-ink">
      <Outlet />
    </div>
  )
}