import { useState } from 'react';

export default function TripForm({ onAddTrip, city }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    const trip = {
      id: Date.now(),
      city,
      startDate,
      endDate,
      notes,
    };

    onAddTrip(trip);
    setStartDate('');
    setEndDate('');
    setNotes('');
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow mt-6">
      <h3 className="text-xl font-bold mb-4">Plan Your Trip</h3>

      <input
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
        className="w-full border p-3 rounded mb-3"
      />

      <input
        type="date"
        value={endDate}
        onChange={(e) => setEndDate(e.target.value)}
        className="w-full border p-3 rounded mb-3"
      />

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Notes"
        className="w-full border p-3 rounded mb-3"
      />

      <button className="bg-green-600 text-white px-6 py-3 rounded-xl">
        Save Trip
      </button>
    </form>
  );
}