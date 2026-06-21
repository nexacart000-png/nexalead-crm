import { PageHeader } from "@/components/chrome";
import { drivers } from "@/lib/mock-data";

export default function DriversPage() {
  return (
    <>
      <PageHeader title="Drivers" eyebrow="Team" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {drivers.map((driver) => (
          <div key={driver.id} className="panel p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{driver.name}</h2>
                <p className="text-sm text-slate-500">{driver.phone}</p>
              </div>
              <span className="rounded-full bg-road px-2.5 py-1 text-xs font-semibold">{driver.status}</span>
            </div>
            <p className="mt-4 text-sm">Assigned: {driver.assigned_vehicle}</p>
            <p className="mt-2 text-sm font-semibold">Rating {driver.rating}/5</p>
          </div>
        ))}
      </div>
    </>
  );
}
