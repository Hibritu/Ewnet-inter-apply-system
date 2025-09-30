'use client';

import { Bell } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api, { setAuthToken } from './../../utils/api';
import { useEffect, useState, useRef } from 'react';

export default function NotificationsPage() {
  const queryClient = useQueryClient();
  const [showList, setShowList] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setAuthToken(token);
  }, []);

  const { data = [], error, isLoading } = useQuery('notifications', async () => {
    const res = await api.get('/notifications');
    return res.data;
  });

  const mutation = useMutation(
    (id) => api.post(`/notifications/read/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('notifications');
      },
    }
  );

  // Close dropdown if clicked outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowList(false);
      }
    }
    if (showList) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showList]);

  if (isLoading) return <p>Loading notifications...</p>;
  if (error) return <p>Error loading notifications.</p>;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setShowList((prev) => !prev)}
        aria-label="Toggle notifications"
        className="relative focus:outline-none"
      >
        <Bell className="w-6 h-6 text-gray-700 hover:text-black" />
        {/* Optional unread badge */}
        {data.some(n => n.read_at === null) && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-semibold px-1.5 py-0.5 rounded-full">
            {data.filter(n => n.read_at === null).length}
          </span>
        )}
      </button>

      {showList && (
        <div className="absolute right-0 mt-2 w-72 max-h-80 overflow-y-auto bg-white border border-gray-300 rounded shadow-lg z-50">
          <h2 className="text-lg font-semibold p-3 border-b border-gray-200">Notifications</h2>
          {data.length === 0 ? (
            <p className="p-3 text-gray-500">No new notifications.</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {data.map((notif) => (
                <li key={notif.id} className="flex items-center justify-between p-3">
                  <span className="flex-1">{notif.data.message}</span>
                  {!notif.read_at && (
                    <button
                      onClick={() => mutation.mutate(notif.id)}
                      disabled={mutation.isLoading}
                      className="ml-4 px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                      {mutation.isLoading ? 'Marking...' : 'Mark as read'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
