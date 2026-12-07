'use client';

/**
 * Instant Grievance ID Lookup Bar (UI/UX designed by Suraj).
 * Uses useState for controlled uppercase ID input and useRouter for client-side navigation to /track/[id].
 */
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function QuickTrackForm() {
  const [complaintId, setComplaintId] = useState('');
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = complaintId.trim().toUpperCase();
    if (trimmed) {
      router.push(`/track/${trimmed}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-md mx-auto mt-6 gap-2">
      <input
        type="text"
        placeholder="Enter Grievance ID (e.g. NS-2FE89943)"
        value={complaintId}
        onChange={(e) => setComplaintId(e.target.value)}
        className="flex-1 px-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white shadow-sm"
      />
      <button
        type="submit"
        className="px-5 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-black transition-colors"
      >
        Track
      </button>
    </form>
  );
}
