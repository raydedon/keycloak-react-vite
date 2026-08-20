import { createFileRoute } from '@tanstack/react-router'
import { LandingPage } from '@/pages/LandingPage'
import { auth } from '@/lib/auth'

export const Route = createFileRoute('/')({
  beforeLoad: async () => {
    if (!auth.state.isAuthenticated) {
      await auth.login()
    }
  },
  component: LandingPage,
})
