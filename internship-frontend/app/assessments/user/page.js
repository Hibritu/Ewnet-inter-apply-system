'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import api, { setAuthToken } from './../../utils/api';

export default function UserAssessment() {
  const searchParams = useSearchParams();
  const applicationId = searchParams.get('applicationId') || '';

  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setAuthToken(token);

    if (applicationId) {
      fetchAssessment();
    }
  }, [applicationId]);

  const fetchAssessment = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.get(`/user/applications/${applicationId}/assessment`);
      if (res.data.assessment) {
        setAssessment(res.data.assessment);
      } else {
        setAssessment(null);
      }
    } catch (error) {
      if (error.response?.status === 404) {
        setAssessment(null);
      } else {
        setErrorMsg('Failed to fetch assessment data.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!applicationId) {
    return (
      <div className="p-6 max-w-xl mx-auto text-center text-red-500">
        Application ID is missing from URL.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6 max-w-xl mx-auto text-center">
        Loading assessment...
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="p-6 max-w-xl mx-auto text-center text-red-500">
        {errorMsg}
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="p-6 max-w-xl mx-auto text-center text-gray-500">
        No assessment found for application #{applicationId}.
      </div>
    );
  }

  return (
    <div className="p-6 max-w-xl mx-auto bg-gray-900 text-gray-100 rounded shadow space-y-4">
      <h1 className="text-2xl font-bold">Assessment Details</h1>
      <p><strong>Title:</strong> {assessment.title}</p>
      <p><strong>Instructions:</strong></p>
      <p className="whitespace-pre-line">{assessment.instructions || 'No instructions provided.'}</p>
    </div>
  );
}
