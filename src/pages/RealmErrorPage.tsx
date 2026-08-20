export function RealmErrorPage({ message }: { message: string }) {
  return (
    <section className="flex min-h-svh flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-2xl font-medium text-foreground">Unable to determine realm</h1>
      <p className="max-w-md text-sm text-muted-foreground">{message}</p>
    </section>
  )
}
