'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import {
  Button,
  Input,
  Label,
  Textarea,
} from '@/components/ui';

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';

export default function DashboardWithContact() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [contacts, setContacts] = useState([]);
  const [contactsError, setContactsError] = useState('');
  const [showContactForm, setShowContactForm] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [formLoading, setFormLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    setUser({ name: 'Logged User' });
    setLoading(false);

    fetch('http://127.0.0.1:8000/api/admin/contacts', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch contacts');
        return res.json();
      })
      .then(setContacts)
      .catch((err) => setContactsError(err.message));
  }, [router]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await fetch('http://127.0.0.1:8000/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to send message');
      }

      setSuccessMsg('Message sent successfully!');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-yellow-600 font-semibold text-xl">Loading...</p>
      </div>
    );
  }

  return (
    <div className="py-30 max-w-4x1 mx-auto p-6 mt-20 bg-white dark:bg-gray-900 rounded-2xl shadow-xl space-y-8">
      {!showContactForm ? (
        <>
          

          <div className="mb-5 mt-2 py-10 px-3 flex flex-col items-center gap-4 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-xl space-y-8">
            <h1 className="text-4xl font-bold text-center text-gray-800 dark:text-white">
            Welcome, {user?.name}
          </h1>
            <Button onClick={() => router.push('/login')} className="w-full max-w-xs">
              Go to Login
            </Button>

            <Link href="/register" className="text-sm text-blue-600 hover:underline">
              Not registered? Register here
            </Link>

         
          </div>
          <div className="mt-28">
               <Button
              onClick={() => setShowContactForm(true)}
              className="w-full max-w-xs bg-green-600 hover:bg-green-700"
            >
              Contact Us
            </Button>
          </div>
        </>
        
      ) : (
        <>
          <h2 className="text-3xl font-semibold text-center">Contact Us</h2>

          {successMsg && (
            <Alert variant="success">
              <AlertTitle>Success</AlertTitle>
              <AlertDescription>{successMsg}</AlertDescription>
            </Alert>
          )}

          {errorMsg && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{errorMsg}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                name="subject"
                value={form.subject}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                name="message"
                rows={5}
                value={form.message}
                onChange={handleChange}
                required
              />
            </div>

            <Button type="submit" disabled={formLoading} className="w-full">
              {formLoading ? 'Sending...' : 'Send Message'}
            </Button>

            <Button
              variant="secondary"
              onClick={() => {
                setShowContactForm(false);
                setSuccessMsg('');
                setErrorMsg('');
              }}
              className="w-full"
            >
              Back to Dashboard
            </Button>
          </form>

          <div className="mt-10">
            <h3 className="text-2xl font-semibold mb-4">Contacts</h3>
            {contactsError ? (
              <p className="text-red-500">{contactsError}</p>
            ) : contacts.length === 0 ? (
              <p>No contacts available.</p>
            ) : (
              <ul className="space-y-2">
                {contacts.map((contact) => (
                  <li key={contact.id || contact.email} className="text-gray-700 dark:text-gray-300">
                    <strong>{contact.name}</strong> — {contact.email} — {contact.subject}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
