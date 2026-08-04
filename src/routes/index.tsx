import { createFileRoute, redirect } from '@tanstack/react-router'
import { LandingPage } from '@/pages/LandingPage'
import { auth } from '@/lib/auth'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    if (!auth.state.isAuthenticated) {
      throw redirect({ to: '/login' })
    }
  },
  component: LandingPage,
})
