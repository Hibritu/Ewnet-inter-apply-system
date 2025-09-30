'use client';

import { useEffect, useState } from 'react';
import api, { setAuthToken } from './../../utils/api';
import { Button } from './../../components/button';
import { Download, RefreshCcw } from 'lucide-react';

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState([]);
  const [applications, setApplications] = useState([]); // To store user's applications
  const [selectedApplicationId, setSelectedApplicationId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Set auth token once on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      fetchApplications();
      fetchCertificates();
    }
  }, []);

  // Fetch current user's internship applications
  const fetchApplications = async () => {
    try {
      const res = await api.get('/applications/my');  // Your API to get current user's applications
      setApplications(res.data);
      if (res.data.length > 0) {
        setSelectedApplicationId(res.data[0].id); // select first application by default
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      setMessage('Failed to fetch applications.');
    }
  };

  // Fetch certificates for authenticated user
  const fetchCertificates = async () => {
    try {
      const res = await api.get('/certificates/my');
      setCertificates(res.data);
    } catch (error) {
      console.error('Error fetching certificates:', error);
      setMessage('Failed to fetch certificates.');
    }
  };

  // Generate certificate for selected application
  const handleGenerate = async () => {
    if (!selectedApplicationId) {
      setMessage('Please select an application first.');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      const res = await api.post(`/certificates/generate/${selectedApplicationId}`);
      setMessage(res.data.message);
      await fetchCertificates(); // Refresh certificates list
    } catch (error) {
      console.error('Error generating certificate:', error);
      setMessage(error.response?.data?.message || 'Failed to generate certificate.');
    } finally {
      setLoading(false);
    }
  };

  // Download certificate PDF by certificate ID
  const handleDownload = async (certificateId) => {
    setMessage('');
    try {
      const res = await api.get(`/certificates/${certificateId}/download`, {
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `internship_certificate_${certificateId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      if (error.response?.status === 403) {
        setMessage('Unauthorized: You do not have access to this certificate.');
      } else {
        setMessage('Download failed.');
      }
      console.error('Download failed:', error);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">🎓 My Internship Certificates</h1>

      {message && (
        <div className="bg-yellow-100 text-yellow-800 p-3 rounded mb-4">{message}</div>
      )}

      {/* Application selector */}
      {applications.length > 0 && (
        <div className="mb-4">
          <label htmlFor="application-select" className="block mb-1 font-semibold">
            Select Internship Application:
          </label>
          <select
            id="application-select"
            value={selectedApplicationId}
            onChange={(e) => setSelectedApplicationId(e.target.value)}
            className="border p-2 rounded w-full max-w-xs"
          >
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.category || 'Intern'} | From: {app.start_date} To: {app.end_date}
              </option>
            ))}
          </select>
        </div>
      )}

      <Button onClick={handleGenerate} disabled={loading || !selectedApplicationId} className="mb-6">
        {loading ? (
          <span className="flex items-center gap-2">
            <RefreshCcw className="animate-spin w-4 h-4" /> Generating...
          </span>
        ) : (
          'Generate Certificate'
        )}
      </Button>

      {certificates.length === 0 ? (
        <p className="text-gray-600">No certificates found.</p>
      ) : (
        <ul className="space-y-4">
          {certificates.map((cert) => (
            <li
              key={cert.id}
              className="p-4 bg-white border rounded shadow flex justify-between items-center"
            >
              <div>
                <p className="font-semibold text-gray-800">
                  From: {cert.start_date} — To: {cert.end_date}
                </p>
                <p className="text-gray-600 italic">Category: {cert.category || 'N/A'}</p>
                <p className="text-gray-600 italic">Name: {cert.name || 'N/A'}</p>
                <p className="text-gray-600 italic">Email: {cert.email || 'N/A'}</p>
              </div>
              <Button onClick={() => handleDownload(cert.id)} variant="secondary">
                <Download className="mr-2 h-4 w-4" /> Download
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
