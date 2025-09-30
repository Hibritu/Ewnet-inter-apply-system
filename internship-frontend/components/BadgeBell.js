'use client';

import { Bell } from 'lucide-react';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api, { setAuthToken } from '../app/utils/api';
import Link from 'next/link';

export default function BadgeBell() {
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
    }
  }, []);

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ['applications-badge'],
    queryFn: async () => {
      const res = await api.get('/admin/applications');
      return res.data.applications;
    },
    staleTime: 1000 * 60, // 1 minute
  });

  // Count applications not yet viewed by admin
  const newApplicationsCount = applications.filter(
    app => app.viewed_by_admin === false
  ).length;

  return (
    <Link href="/dashboard/applications" className="relative cursor-pointer">
      <Bell className="w-6 h-6 text-gray-700 hover:text-black" />
      {!isLoading && newApplicationsCount > 0 && (
        <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-xs font-semibold px-1.5 py-0.5 rounded-full">
          {newApplicationsCount}
        </span>
      )}
    </Link>
  );
}
