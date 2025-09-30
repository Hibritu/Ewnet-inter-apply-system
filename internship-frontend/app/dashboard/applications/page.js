'use client';

import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast'; // import toast & Toaster
import api, { setAuthToken } from './../../utils/api';
import { Button, Input, Label, Textarea } from '@/components/ui';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select';

const categories = [
  'frontend Developer',
  'backend Developer',
  'fullStack Developer',
  'mobile app Developer',
];

export default function ApplicationsAndApplyPage() {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    cover_letter: '',
    category: '',
    email: '',
    username: '',
    portfolio_link: '',
    github_link: '',
    linkedin_link: '',
    education_Institution: '',
    skills: '',
    contact: '',
    image: null,
    cv: null,
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setAuthToken(token);
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'cv' || name === 'image') {
      setForm((prev) => ({ ...prev, [name]: files?.[0] || null }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleCategoryChange = (val) => {
    setForm((prev) => ({ ...prev, category: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!form.portfolio_link || !form.portfolio_link.trim()) {
      toast.error('Portfolio link is required.');
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      for (const key in form) {
        if (form[key] !== null && form[key] !== '') {
          formData.append(key, form[key]);
        }
      }

      const res = await api.post('/apply', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success(res.data.message || 'Application submitted successfully!');

      setForm({
        cover_letter: '',
        category: '',
        email: '',
        username: '',
        portfolio_link: '',
        github_link: '',
        linkedin_link: '',
        education_Institution: '',
        skills: '',
        contact: '',
        image: null,
        cv: null,
      });

      // Clear file inputs manually
      const cvInput = document.getElementById('cv-upload');
      if (cvInput) cvInput.value = '';

      const imageInput = document.getElementById('image-upload');
      if (imageInput) imageInput.value = '';
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <Toaster position="top-center" reverseOrder={false} /> {/* Toast container */}

      <h2 className="text-3xl font-semibold text-center mb-4">
        🚀 Internship Application
      </h2>

      <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
        <div>
          <Label htmlFor="username">Full Name</Label>
          <Input
            id="username"
            name="username"
            value={form.username}
            onChange={handleChange}
            required
            autoComplete="name"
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
            autoComplete="email"
          />
        </div>

        <div>
          <Label htmlFor="contact">Phone / Contact</Label>
          <Input
            id="contact"
            name="contact"
            type="tel"
            value={form.contact}
            onChange={handleChange}
            pattern="[0-9]+"
            required
            autoComplete="tel"
          />
        </div>

        <div>
          <Label htmlFor="linkedin_link">LinkedIn Profile</Label>
          <Input
            id="linkedin_link"
            type="url"
            name="linkedin_link"
            value={form.linkedin_link}
            onChange={handleChange}
            required
            placeholder="https://linkedin.com/in/yourprofile"
          />
        </div>

        <div>
          <Label htmlFor="cover_letter">Cover Letter</Label>
          <Textarea
            id="cover_letter"
            name="cover_letter"
            value={form.cover_letter}
            onChange={handleChange}
            rows={5}
            required
            placeholder="Write your cover letter here..."
          />
        </div>

        <div>
          <Label htmlFor="category">Orbit Stack</Label>
          <Select
            id="category"
            onValueChange={handleCategoryChange}
            value={form.category}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Orbit Stack" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="portfolio_link">Portfolio URL</Label>
          <Input
            id="portfolio_link"
            type="url"
            name="portfolio_link"
            value={form.portfolio_link}
            onChange={handleChange}
            required
            placeholder="https://yourportfolio.com"
          />
        </div>

        <div>
          <Label htmlFor="github_link">GitHub URL</Label>
          <Input
            id="github_link"
            type="url"
            name="github_link"
            value={form.github_link}
            onChange={handleChange}
            required
            placeholder="https://github.com/yourusername"
          />
        </div>

        <div>
          <Label htmlFor="education_Institution">Education Institution</Label>
          <Input
            id="education_Institution"
            type="text"
            name="education_Institution"
            value={form.education_Institution}
            onChange={handleChange}
            placeholder="e.g. Bahir Dar University"
            required
          />
        </div>

        <div>
          <Label htmlFor="skills">Skills</Label>
          <Input
            id="skills"
            type="text"
            name="skills"
            value={form.skills}
            onChange={handleChange}
            placeholder="e.g. HTML, CSS, React"
            required
          />
        </div>

        <div>
          <Label htmlFor="cv">CV (PDF only)</Label>
          <Input
            type="file"
            id="cv-upload"
            name="cv"
            accept=".pdf"
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <Label htmlFor="image">Profile Image (JPG/PNG)</Label>
          <Input
            type="file"
            id="image-upload"
            name="image"
            accept="image/jpeg,image/png"
            onChange={handleChange}
            required
          />
        </div>

        <Button type="submit" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Application'}
        </Button>
      </form>
    </div>
  );
}
