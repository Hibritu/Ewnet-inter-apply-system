'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import api, { setAuthToken } from './../../utils/api';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { BsGlobe } from 'react-icons/bs';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import {
  Badge,
  Card,
  Group,
  Stack,
  Text,
  Title,
  Divider,
} from '@mantine/core';

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export default function AdminDashboard() {
  const [statusUpdate, setStatusUpdate] = useState({ applicationId: '', status: '' });
  const [tokenLoaded, setTokenLoaded] = useState(false);
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      api.get('/user')
        .then((res) => {
          setUser(res.data);
          setTokenLoaded(true);
        })
        .catch(() => {
          setUser(null);
          setTokenLoaded(true);
        });
    } else {
      setTokenLoaded(true);
    }
    setAuthChecked(true);
  }, []);

  const {
    data: applications = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['applications', user?.role],
    enabled: tokenLoaded && !!user,
    queryFn: async () => {
      if (user?.role === 'admin') {
        const res = await api.get('/admin/applications');
        return res.data?.applications || [];
      } else if (user?.role === 'user') {
        const res = await api.get('/applications/my');
        return res.data ? [res.data] : [];
      }
      return [];
    },
  });

  const deleteApplication = useMutation({
    mutationFn: (id) => api.delete(`/applications/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['applications', user?.role]);
      alert('Application deleted successfully');
    },
    onError: () => alert('Failed to delete application'),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => api.post(`/admin/application/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries(['applications', user?.role]);
      alert('Status updated');
      setStatusUpdate({ applicationId: '', status: '' });
    },
    onError: () => alert('Failed to update status'),
  });

  const handleStatusSubmit = (appId) => {
    if (!statusUpdate.status) return alert('Please select a status');
    updateStatus.mutate({ id: appId, status: statusUpdate.status });
  };

  if (!authChecked || !tokenLoaded) {
    return <p className="text-center mt-10 text-gray-600">Loading...</p>;
  }

  if (!user) {
    return <p className="text-center mt-10 text-red-600">🚫 Please log in to access applications.</p>;
  }

  if (!isLoading && applications.length === 0) {
    return <p className="text-center mt-10 text-gray-500">No applications found.</p>;
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-4xl font-extrabold text-center mb-12 text-gray-900 dark:text-white">
        📋 Internship Applications
      </h1>

      {isLoading ? (
        <p className="text-center text-gray-500">Loading applications...</p>
      ) : isError ? (
        <p className="text-center text-red-600">
          {error?.response?.data?.message || error?.message || 'Error loading applications'}
        </p>
      ) : (
        <div className="space-y-10">
          {applications.map((app) => {
            const skills = app.skills?.split(',').map((skill) => skill.trim()) || [];

            return (
              <Card key={app.id} shadow="sm" padding="lg" radius="md" withBorder>
                <div className="flex flex-col md:flex-row gap-8">
                  {/* Right Side: User Info */}
                  <div className="md:w-2/3">
                    <Stack spacing="sm">
                      <Group>
                        {app.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={app.image_url.startsWith('http') ? app.image_url : baseUrl + app.image_url}
                            alt={`${app.username} avatar`}
                            className="w-24 h-24 rounded-full object-cover border-2 border-indigo-500"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = '/placeholder-avatar.png';
                            }}
                          />
                        ) : (
                          <div className="w-24 h-24 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 font-semibold">
                            No Image
                          </div>
                        )}
                      </Group>

                      <Title order={4}>{app.username}</Title>
                      <Text size="sm" color="dimmed">{app.education_Institution || 'N/A'}</Text>
                      <Text size="sm" color="dimmed">{app.category || 'N/A'}</Text>

                      <div className="mt-6">
                        {app.cv_url ? (
                          <a
                            href={app.cv_url.startsWith('http') ? app.cv_url : `${baseUrl}${app.cv_url}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-indigo-300 hover:bg-indigo-400 text-gray-700 py-2 px-4 rounded"
                          >
                            View Resume
                          </a>
                        ) : (
                          <span className="text-gray-500 py-2 px-4 border border-gray-300 rounded">
                            Resume Not Uploaded
                          </span>
                        )}
                      </div>

                      <div className="flex flex-row items-center space-x-3 mt-2">
                        {app.github_link && (
                          <a href={app.github_link} target="_blank" rel="noopener noreferrer" className="text-gray-700 hover:text-black">
                            <FaGithub size={20} />
                          </a>
                        )}
                        {app.portfolio_link && (
                          <a href={app.portfolio_link} target="_blank" rel="noopener noreferrer" className="text-gray-700 hover:text-black">
                            <BsGlobe size={20} />
                          </a>
                        )}
                        {app.linkedin_link && (
                          <a href={app.linkedin_link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                            <FaLinkedin size={20} />
                          </a>
                        )}
                      </div>

                      <Text>{app.email}</Text>
                      <Text>{app.contact}</Text>

                      <div>
                        <Title order={5} mb="xs">Skills</Title>
                        <Group spacing="xs">
                          {skills.length > 0 ? (
                            skills.map((skill, idx) => (
                              <Badge key={idx} color="blue" variant="light">{skill}</Badge>
                            ))
                          ) : (
                            <Text color="dimmed">N/A</Text>
                          )}
                        </Group>
                      </div>

                      <div>
                        <Title order={5} mb="xs">Cover Letter</Title>
                        <Card withBorder padding="md" radius="sm" bg="gray.0">
                          <Text style={{ whiteSpace: 'pre-line' }}>{app.cover_letter || 'N/A'}</Text>
                        </Card>
                      </div>

                      <Text><strong>Status:</strong> <span className="capitalize text-indigo-600 font-semibold">{app.status}</span></Text>

                      {user.role === 'user' && app.status === 'accepted' && (
                        <Card shadow="md" padding="lg" radius="md" className="bg-green-50" withBorder>
                          <Text size="lg" weight={700} mb="md" color="teal.8">
                            Hello <span className="capitalize">{app.username}</span>,
                          </Text>
                          <Text size="md" mb="lg" style={{ whiteSpace: 'pre-line', lineHeight: 1.6, color: '#2f4f4f' }}>
                           
                            Congratulations! We are pleased to accept you for the internship program with us.

                            {'\n\n'}
                            To ensure a smooth start, we recommend familiarizing yourself with <strong>Laravel</strong> or <strong>NestJS</strong> for the backend and <strong>Vue/Nuxt</strong> for the frontend.

                            {'\n\n'}
                            We appreciate your enthusiasm and look forward to working with you. Welcome aboard!

                            {'\n\n'}
                            Best regards,
                            {'\n'}
                            <Text component="span" weight={600} color="teal.7">Samuel Abera</Text>
                            {'\n\n'}
                            CTO
                          </Text>
                        </Card>
                      )}
                    </Stack>
                  </div>

                  {/* Admin Actions Below */}
                  {user.role === 'admin' && (
                    <div className="w-full mt-6 md:mt-0 md:w-1/3">
                      <Stack spacing="sm">
                        <Select
                          value={statusUpdate.applicationId === app.id ? statusUpdate.status : ''}
                          onValueChange={(value) => setStatusUpdate({ applicationId: app.id, status: value })}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="under_review">Under Review</SelectItem>
                            <SelectItem value="accepted">Accepted</SelectItem>
                            <SelectItem value="offer_sent">Offer Sent</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="rejected">Rejected</SelectItem>
                          </SelectContent>
                        </Select>

                        <Button onClick={() => handleStatusSubmit(app.id)}>
                          {updateStatus.isLoading && statusUpdate.applicationId === app.id ? 'Updating...' : 'Update Status'}
                        </Button>

                        <Button variant="destructive" onClick={() => deleteApplication.mutate(app.id)}>
                          {deleteApplication.isLoading ? 'Deleting...' : 'Delete'}
                        </Button>
                      </Stack>
                    </div>
                  )}

                  {user.role === 'user' && app.status === 'completed' && !app.certificate_generated && (
                    <div className="w-full mt-4">
                      <Card shadow="md" padding="lg" radius="md" className="bg-green-50" withBorder>
                          <Text size="lg" weight={700} mb="md" color="teal.8">
                            Hello <span className="capitalize">{app.username}</span>,
                          </Text>
                          <Text size="md" mb="lg" style={{ whiteSpace: 'pre-line', lineHeight: 1.6, color: '#2f4f4f' }}>
                           
                                Congratulations! You have successfully completed the internship program with us.

                            {'\n\n'}
                            Thank you for your contribution and dedication
                            {'\n\n'}
                            Best wishes for your future career!
                            
                          
                          </Text>
                        </Card>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
