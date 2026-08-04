import { createFileRoute, redirect } from '@tanstack/react-router'
import { LoginPage } from '@/pages/LoginPage'
import { auth } from '@/lib/auth'

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    if (auth.state.isAuthenticated) {
      throw redirect({ to: '/' })
    }
  },
  component: LoginPage,
})
