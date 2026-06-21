import { PageHeader } from "@/components/chrome";
import { Money } from "@/components/badges";
import { payments } from "@/lib/mock-data";

export default function PaymentsPage() {
  return (
    <>
      <PageHeader title="Payments" eyebrow="Receivables" />
      <div className="grid gap-4 lg:grid-cols-3">
        {payments.map((payment) => {
          const balance = payment.total_amount - payment.paid_amount;
          return (
            <div key={payment.id} className="panel p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{payment.customer_name}</h2>
                  <p className="text-sm text-slate-500">{payment.booking_id}</p>
                </div>
                <span className="rounded-full bg-road px-2.5 py-1 text-xs font-semibold">{payment.status}</span>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <p>Total: <strong><Money amount={payment.total_amount} /></strong></p>
                <p>Paid: <strong><Money amount={payment.paid_amount} /></strong></p>
                <p>Balance: <strong className="text-neem"><Money amount={balance} /></strong></p>
                <p>Due: {new Date(payment.due_date).toLocaleDateString("en-IN")}</p>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
