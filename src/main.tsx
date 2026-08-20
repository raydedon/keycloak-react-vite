import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterProvider, createRouter } from '@tanstack/react-router'

// Import the generated route tree
import { routeTree } from './routeTree.gen'
import { auth } from './lib/auth'
import { RealmErrorPage } from './pages/RealmErrorPage'

// Create a new router instance
const router = createRouter({ routeTree })

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

const rootElement = document.getElementById('root')!

// Route guards read auth.state synchronously, so wait for the realm to be
// resolved/validated and Keycloak's SSO check to resolve before the router
// does its first match.
auth.init().then((result) => {
  createRoot(rootElement).render(
    <StrictMode>
      {result.ok ? <RouterProvider router={router} /> : <RealmErrorPage message={result.message} />}
    </StrictMode>,
  )
})
