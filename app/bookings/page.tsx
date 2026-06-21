import { PageHeader } from "@/components/chrome";
import { Money } from "@/components/badges";
import { bookings } from "@/lib/mock-data";

export default function BookingsPage() {
  return (
    <>
      <PageHeader title="Bookings" eyebrow="Confirmed trips" />
      <div className="panel overflow-hidden">
        <div className="divide-y divide-slate-100">
          {bookings.map((booking) => (
            <div key={booking.id} className="grid gap-3 px-5 py-4 md:grid-cols-[1fr_1fr_150px_150px] md:items-center">
              <div>
                <h2 className="font-semibold">{booking.customer_name}</h2>
                <p className="text-sm text-slate-500">{booking.route}</p>
              </div>
              <div className="text-sm">
                <div>{booking.vehicle_type}</div>
                <div className="text-slate-500">Driver: {booking.driver_name}</div>
              </div>
              <div className="text-sm font-semibold">{new Date(booking.trip_date).toLocaleDateString("en-IN")}</div>
              <div className="font-semibold text-neem"><Money amount={booking.amount} /></div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
