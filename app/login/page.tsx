export default function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-4 py-10">
      <div className="w-full max-w-md rounded-lg bg-white p-7 shadow-2xl">
        <div className="mb-7">
          <p className="text-sm font-semibold uppercase text-saffron">Admin access</p>
          <h1 className="mt-1 text-3xl font-bold">NexaLead CRM</h1>
          <p className="mt-2 text-sm text-slate-500">Sign in to manage leads, follow-ups and customers.</p>
        </div>
        {searchParams.error ? <div className="mb-4 rounded-md bg-red-50 p-3 text-sm font-medium text-red-700">Incorrect email or password.</div> : null}
        <form action="/api/auth/login" method="post" className="space-y-4">
          <label className="block text-sm font-medium">Admin email<input className="field mt-1" type="email" name="email" required autoComplete="username" /></label>
          <label className="block text-sm font-medium">Password<input className="field mt-1" type="password" name="password" required minLength={6} autoComplete="current-password" /></label>
          <button className="w-full rounded-md bg-neem px-4 py-2.5 text-sm font-semibold text-white">Sign in</button>
        </form>
      </div>
    </main>
  );
}
