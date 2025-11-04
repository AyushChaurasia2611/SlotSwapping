import React, { useState, useEffect } from 'react';
import { swapAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const Requests = () => {
  const [swapRequests, setSwapRequests] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await swapAPI.getSwapRequests();
      setSwapRequests(res.data);
    } catch (err) {
      console.error('Failed to fetch swap requests:', err);
    }
  };

  const handleResponse = async (requestId, accept) => {
    try {
      await swapAPI.respondToSwap(requestId, accept);
      alert(accept ? 'Swap accepted!' : 'Swap rejected!');
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to process request');
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const incomingRequests = swapRequests.filter((req) => req.responder_id === user?.id);
  const outgoingRequests = swapRequests.filter((req) => req.requester_id === user?.id);

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      ACCEPTED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-sm ${styles[status]}`}>
        {status}
      </span>
    );
  };

  return (
    <>
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Swap Requests</h1>

        {/* Incoming Requests */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Incoming Requests</h2>
          {incomingRequests.length === 0 ? (
            <p className="text-gray-500">No incoming requests</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {incomingRequests.map((request) => (
                <div key={request.id} className="bg-white p-6 rounded-lg shadow-md border">
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg">
                        From: {request.requester.name}
                      </h3>
                      {getStatusBadge(request.status)}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3 bg-blue-50 rounded">
                      <p className="text-xs text-gray-600 mb-1">They offer:</p>
                      <p className="font-medium">{request.my_slot.title}</p>
                      <p className="text-sm text-gray-600">
                        {formatDateTime(request.my_slot.start_time)} -{' '}
                        {formatDateTime(request.my_slot.end_time)}
                      </p>
                    </div>

                    <div className="p-3 bg-green-50 rounded">
                      <p className="text-xs text-gray-600 mb-1">For your slot:</p>
                      <p className="font-medium">{request.their_slot.title}</p>
                      <p className="text-sm text-gray-600">
                        {formatDateTime(request.their_slot.start_time)} -{' '}
                        {formatDateTime(request.their_slot.end_time)}
                      </p>
                    </div>
                  </div>

                  {request.status === 'PENDING' && (
                    <div className="flex space-x-3 mt-4">
                      <button
                        onClick={() => handleResponse(request.id, true)}
                        className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleResponse(request.id, false)}
                        className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Outgoing Requests */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">Outgoing Requests</h2>
          {outgoingRequests.length === 0 ? (
            <p className="text-gray-500">No outgoing requests</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {outgoingRequests.map((request) => (
                <div key={request.id} className="bg-white p-6 rounded-lg shadow-md border">
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg">
                        To: {request.responder.name}
                      </h3>
                      {getStatusBadge(request.status)}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3 bg-blue-50 rounded">
                      <p className="text-xs text-gray-600 mb-1">You offered:</p>
                      <p className="font-medium">{request.my_slot.title}</p>
                      <p className="text-sm text-gray-600">
                        {formatDateTime(request.my_slot.start_time)} -{' '}
                        {formatDateTime(request.my_slot.end_time)}
                      </p>
                    </div>

                    <div className="p-3 bg-green-50 rounded">
                      <p className="text-xs text-gray-600 mb-1">Requesting:</p>
                      <p className="font-medium">{request.their_slot.title}</p>
                      <p className="text-sm text-gray-600">
                        {formatDateTime(request.their_slot.start_time)} -{' '}
                        {formatDateTime(request.their_slot.end_time)}
                      </p>
                    </div>
                  </div>

                  {request.status === 'PENDING' && (
                    <p className="text-sm text-gray-500 mt-4 text-center">
                      Waiting for response...
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Requests;
