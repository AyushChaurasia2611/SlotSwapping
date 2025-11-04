import React, { useState, useEffect } from 'react';
import { swapAPI, eventsAPI } from '../api';
import Navbar from '../components/Navbar';

const Marketplace = () => {
  const [swappableSlots, setSwappableSlots] = useState([]);
  const [mySwappableSlots, setMySwappableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedMySlot, setSelectedMySlot] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [slotsRes, myEventsRes] = await Promise.all([
        swapAPI.getSwappableSlots(),
        eventsAPI.getAll(),
      ]);
      setSwappableSlots(slotsRes.data);
      setMySwappableSlots(myEventsRes.data.filter((e) => e.status === 'SWAPPABLE'));
    } catch (err) {
      console.error('Failed to fetch data:', err);
    }
  };

  const handleRequestSwap = (slot) => {
    setSelectedSlot(slot);
    setShowModal(true);
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    try {
      await swapAPI.createSwapRequest({
        my_slot_id: parseInt(selectedMySlot),
        their_slot_id: selectedSlot.id,
      });
      alert('Swap request sent successfully!');
      setShowModal(false);
      setSelectedMySlot('');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to send swap request');
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <>
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Marketplace</h1>
        <p className="text-gray-600 mb-6">
          Browse available time slots from other users and request a swap
        </p>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {swappableSlots.map((slot) => (
            <div key={slot.id} className="bg-white p-6 rounded-lg shadow-md border">
              <h3 className="text-xl font-semibold mb-2">{slot.title}</h3>
              <p className="text-gray-600 text-sm mb-1">
                <strong>Owner:</strong> {slot.owner.name}
              </p>
              <p className="text-gray-600 text-sm mb-1">
                <strong>Start:</strong> {formatDateTime(slot.start_time)}
              </p>
              <p className="text-gray-600 text-sm mb-4">
                <strong>End:</strong> {formatDateTime(slot.end_time)}
              </p>
              <button
                onClick={() => handleRequestSwap(slot)}
                disabled={mySwappableSlots.length === 0}
                className={`w-full px-4 py-2 rounded-lg text-white ${
                  mySwappableSlots.length === 0
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {mySwappableSlots.length === 0 ? 'No Swappable Slots' : 'Request Swap'}
              </button>
            </div>
          ))}
        </div>

        {swappableSlots.length === 0 && (
          <div className="text-center text-gray-500 mt-12">
            No swappable slots available at the moment.
          </div>
        )}

        {/* Swap Request Modal */}
        {showModal && selectedSlot && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-xl max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4">Request Swap</h2>
              <div className="mb-4 p-4 bg-gray-50 rounded">
                <h3 className="font-semibold mb-2">Their Slot:</h3>
                <p className="text-sm"><strong>{selectedSlot.title}</strong></p>
                <p className="text-sm text-gray-600">
                  {formatDateTime(selectedSlot.start_time)} - {formatDateTime(selectedSlot.end_time)}
                </p>
              </div>
              <form onSubmit={handleSubmitRequest}>
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">
                    Select your slot to offer:
                  </label>
                  <select
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={selectedMySlot}
                    onChange={(e) => setSelectedMySlot(e.target.value)}
                  >
                    <option value="">-- Select a slot --</option>
                    {mySwappableSlots.map((slot) => (
                      <option key={slot.id} value={slot.id}>
                        {slot.title} ({formatDateTime(slot.start_time)})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex space-x-3">
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
                  >
                    Send Request
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setSelectedMySlot('');
                    }}
                    className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Marketplace;
