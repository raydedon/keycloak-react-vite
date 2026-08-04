/* eslint-disable react-refresh/only-export-components */
import { createRootRoute, Link, Outlet, useNavigate } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { Button } from '@/components/ui/button'
import { auth, useAuth } from '@/lib/auth'

const RootLayout = () => {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()

  function handleLogout() {
    auth.logout()
    navigate({ to: '/login' })
  }

  return (
    <>
      <div className="p-2 flex items-center gap-2">
        {isAuthenticated ? (
          <Link to="/" className="[&.active]:font-bold">
            Home
          </Link>
        ) : null}
        <Link to="/about" className="[&.active]:font-bold">
          About
        </Link>

        <div className="ml-auto flex items-center gap-3 text-sm text-muted-foreground">
          {isAuthenticated ? (
            <>
              <span>
                Signed in as <strong className="text-foreground">{user}</strong>
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <Link to="/login" className="[&.active]:font-bold">
              Login
            </Link>
          )}
        </div>
      </div>
      <hr />
      <Outlet />
      <TanStackRouterDevtools />
    </>
  )
}

export const Route = createRootRoute({ component: RootLayout })