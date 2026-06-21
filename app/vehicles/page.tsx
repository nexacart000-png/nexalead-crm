import { PageHeader } from "@/components/chrome";
import { vehicles } from "@/lib/mock-data";

export default function VehiclesPage() {
  return (
    <>
      <PageHeader title="Vehicles" eyebrow="Fleet" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {vehicles.map((vehicle) => (
          <div key={vehicle.id} className="panel p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{vehicle.name}</h2>
                <p className="text-sm text-slate-500">{vehicle.registration}</p>
              </div>
              <span className="rounded-full bg-road px-2.5 py-1 text-xs font-semibold">{vehicle.status}</span>
            </div>
            <p className="mt-4 text-sm">{vehicle.type}</p>
            <p className="mt-1 text-sm text-slate-500">{vehicle.seats} seats</p>
            <p className="mt-4 text-sm font-medium">Next service: {new Date(vehicle.next_service).toLocaleDateString("en-IN")}</p>
          </div>
        ))}
      </div>
    </>
  );
}
