import { LeadStatus, Priority } from "@/lib/types";

const statusClasses: Record<LeadStatus, string> = {
  New: "bg-blue-100 text-blue-800",
  Contacted: "bg-cyan-100 text-cyan-800",
  "Follow-up": "bg-amber-100 text-amber-800",
  Hot: "bg-red-100 text-red-800",
  "Quotation Sent": "bg-purple-100 text-purple-800",
  Converted: "bg-emerald-100 text-emerald-800",
  "Trip Completed": "bg-teal-100 text-teal-800",
  Lost: "bg-red-100 text-red-700"
};

const priorityClasses: Record<Priority, string> = {
  Low: "bg-slate-100 text-slate-600",
  Medium: "bg-sky-100 text-sky-700",
  High: "bg-orange-100 text-orange-700",
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[status]}`}>{status}</span>;
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <span className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${priorityClasses[priority]}`}>{priority}</span>;
}

export function Money({ amount }: { amount: number }) {
  return <>{amount.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })}</>;
}
