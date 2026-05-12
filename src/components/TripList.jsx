export default function TripList({ trips, onDelete }) {
  return (
    <div className="mt-8">
      <h3 className="text-2xl font-bold mb-4">Saved Trips</h3>

      <div className="space-y-4">
        {trips.map((trip) => (
          <div key={trip.id} className="bg-white p-4 rounded-xl shadow">
            <h4 className="font-bold text-lg">{trip.city}</h4>
            <p>{trip.startDate} → {trip.endDate}</p>
            <p className="text-gray-600">{trip.notes}</p>
            <button
              onClick={() => onDelete(trip.id)}
              className="mt-2 text-red-600"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}