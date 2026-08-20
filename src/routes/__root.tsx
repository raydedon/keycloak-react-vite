/* eslint-disable react-refresh/only-export-components */
import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { Button } from '@/components/ui/button'
import { auth, useAuth } from '@/lib/auth'

const RootLayout = () => {
  const { isAuthenticated, user } = useAuth()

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
              <Button variant="outline" size="sm" onClick={() => auth.logout()}>
                Log out
              </Button>
            </>
          ) : (
            <Button variant="outline" size="sm" onClick={() => auth.login()}>
              Login
            </Button>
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