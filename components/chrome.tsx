"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  ["Dashboard", "/"],
  ["Leads", "/leads"],
  ["Add Lead", "/leads/new"],
  ["Lead Assistant", "/assistant"],
  ["Pipeline", "/pipeline"],
  ["Follow-ups", "/followups"],
  ["Quotations", "/quotations"],
  ["Bookings", "/bookings"],
  ["Previous Customers", "/customers"],
  ["Reports", "/reports"],
  ["Templates", "/templates"],
  ["Settings", "/settings"]
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/login") return <>{children}</>;

  return (
    <div className="min-h-screen bg-road">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 lg:block">
        <Link href="/" className="block rounded-lg bg-ink px-4 py-4 text-white">
          <span className="text-xs uppercase tracking-wide text-marigold">Admin workspace</span>
          <span className="mt-1 block text-lg font-semibold">NexaLead CRM</span>
        </Link>
        <nav className="mt-6 space-y-1">
          {navItems.map(([label, href]) => (
            <Link key={href} href={href} className="block rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-road hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-5 left-4 right-4 rounded-lg bg-road p-3 text-xs text-slate-600">
          <div className="font-semibold text-ink">Administrator</div>
          <div className="mt-1">Secure session active</div>
          <form action="/api/auth/logout" method="post"><button className="mt-3 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-semibold text-ink hover:border-red-300 hover:text-red-700">Log out</button></form>
        </div>
      </aside>
      <main className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3"><div className="font-semibold">NexaLead CRM</div><form action="/api/auth/logout" method="post"><button className="text-xs font-semibold text-red-700">Log out</button></form></div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {navItems.map(([label, href]) => (
              <Link key={href} href={href} className="shrink-0 rounded-md bg-road px-3 py-2 text-xs font-medium">
                {label}
              </Link>
            ))}
          </div>
        </header>
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}

export function PageHeader({ title, eyebrow, action }: { title: string; eyebrow?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? <p className="text-sm font-semibold uppercase tracking-wide text-saffron">{eyebrow}</p> : null}
        <h1 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
      </div>
      {action}
    </div>
  );
}
