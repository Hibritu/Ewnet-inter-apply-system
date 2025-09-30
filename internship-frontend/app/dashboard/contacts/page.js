'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from './../../utils/api'; // your axios instance with token header

export default function AdminContactsPage() {
  const router = useRouter();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);

    if (parsedUser.role !== 'admin') {
      router.push('/unauthorized');
      return;
    }

    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await api.get('/admin/contacts'); // Laravel route
      setContacts(response.data);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {

  
    if (!confirm('Are you sure you want to delete this message?')) return;

    try {
      await api.delete(`/admin/contacts/${id}`);
      setContacts(prev => prev.filter(contact => contact.id !== id));
    } catch (error) {
      console.error('Failed to delete message:', error);
    }
  };

  if (loading) return <div className="p-4">Loading...</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Contact Messages</h1>
      {contacts.length === 0 ? (
        <p>No messages found.</p>
      ) : (
        <div className="space-y-4">
          {contacts.map(contact => (
            <div key={contact.id} className="p-4 border rounded bg-white shadow">
              <p><strong>Name:</strong> {contact.name}</p>
              <p><strong>Email:</strong> {contact.email}</p>
              <p><strong>Message:</strong> {contact.message}</p>
              <p><strong>Date:</strong> {new Date(contact.created_at).toLocaleString()}</p>
              <button
                onClick={() => handleDelete(contact.id)}
                className="mt-2 text-red-600 hover:underline"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
