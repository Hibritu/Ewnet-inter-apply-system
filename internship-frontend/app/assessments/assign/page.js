'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import api, { setAuthToken } from './../../utils/api';

export default function AssessmentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const applicationId = searchParams.get('applicationId') || '';

  // Admin assign assessment states
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [isAssigned, setIsAssigned] = useState(false);
  const [assessmentId, setAssessmentId] = useState(null);

  // Submissions
  const [submissions, setSubmissions] = useState([]);

  // User submit github link states
  const [githubLink, setGithubLink] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  // General UI
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setAuthToken(token);

    if (applicationId) fetchAssessment();
  }, [applicationId]);

  // Fetch assigned assessment for application
  const fetchAssessment = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.get(`/user/applications/${applicationId}/assessment`);
      if (res.data.assessment) {
        setIsAssigned(true);
        setTitle(res.data.assessment.title || '');
        setInstructions(res.data.assessment.instructions || '');
        setAssessmentId(res.data.assessment.id);
        fetchSubmissions(res.data.assessment.id);
      } else {
        setIsAssigned(false);
      }
    } catch (error) {
      if (error.response?.status === 404) {
        setIsAssigned(false);
      } else {
        setErrorMsg('Failed to fetch assessment data.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch submissions for assessment (admin)
  const fetchSubmissions = async (assessId) => {
    try {
      const res = await api.get(`/admin/assessments/${assessId}/submissions`);
      setSubmissions(res.data.submissions || []);
    } catch {
      setSubmissions([]);
    }
  };

  // Assign assessment (admin)
  const handleAssign = async () => {
    setErrorMsg('');
    setSuccessMsg('');

    if (!title.trim()) {
      setErrorMsg('Please enter an assessment title.');
      return;
    }

    setLoading(true);
    try {
      await api.post(`/admin/applications/${applicationId}/assessments`, {
        title,
        instructions,
      });
      setSuccessMsg('Assessment assigned successfully!');
      setIsAssigned(true);
      fetchAssessment(); // refresh data
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Failed to assign assessment.');
    } finally {
      setLoading(false);
    }
  };

  // Submit GitHub link (user)
  const handleSubmitGitHub = async () => {
    setErrorMsg('');
    setSuccessMsg('');

    if (!githubLink.trim()) {
      setErrorMsg('Please enter a GitHub link.');
      return;
    }

    if (!assessmentId) {
      setErrorMsg('No assessment found to submit to.');
      return;
    }

    setSubmitLoading(true);
    try {
      await api.post(`/user/assessments/${assessmentId}/submit`, {
        github_link: githubLink.trim(),
      });
      setSuccessMsg('GitHub link submitted successfully!');
      setGithubLink('');
      fetchSubmissions(assessmentId);
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Failed to submit GitHub link.');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (!applicationId) {
    return (
      <div className="max-w-xl mx-auto p-6 bg-gray-900 text-white rounded mt-12">
        <h1 className="text-2xl font-bold mb-4">Assessment</h1>
        <p className="text-red-500">Application ID is missing in the URL query params.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6 bg-gray-900 text-gray-100 rounded shadow mt-12 space-y-8">
      <h1 className="text-3xl font-bold">Assessment for Application #{applicationId}</h1>

      {/* ADMIN: Assign assessment if not assigned */}
      {!isAssigned && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Assign Assessment (Admin)</h2>
          <input
            type="text"
            placeholder="Assessment Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-2 rounded bg-gray-800 border border-gray-700"
            disabled={loading}
          />
          <textarea
            rows={5}
            placeholder="Instructions (optional)"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className="w-full p-2 rounded bg-gray-800 border border-gray-700"
            disabled={loading}
          />
          <button
            onClick={handleAssign}
            disabled={loading}
            className={`w-full py-2 rounded font-semibold ${
              loading ? 'bg-gray-600 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {loading ? 'Assigning...' : 'Assign Assessment'}
          </button>
        </section>
      )}

      {/* VIEW ASSIGNED ASSESSMENT */}
      {isAssigned && (
        <>
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Assigned Assessment</h2>
            <p><strong>Title:</strong> {title}</p>
            <p><strong>Instructions:</strong> {instructions || <em>None</em>}</p>
            <p> please Submission on time</p>
          </section>

          {/* SUBMISSIONS */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Submissions</h2>
            {submissions.length === 0 ? (
              <p>No submissions yet.</p>
            ) : (
              <ul className="list-disc list-inside space-y-2 max-h-48 overflow-y-auto">
                {submissions.map((sub, idx) => (
                  <li key={idx}>
                    <p><strong>{sub.user_name}</strong> ({sub.user_email})</p>
                    <p>
                      GitHub: <a href={sub.github_link} target="_blank" rel="noopener noreferrer" className="underline text-indigo-400">{sub.github_link}</a>
                    </p>
                    <p>Submitted at: {sub.submitted_at}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* USER SUBMIT GITHUB LINK */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Submit Your GitHub Link</h2>
            <input
              type="url"
              placeholder="https://github.com/your-repo"
              value={githubLink}
              onChange={(e) => setGithubLink(e.target.value)}
              disabled={submitLoading}
              className="w-full p-2 rounded bg-gray-800 border border-gray-700"
            />
            <button
              onClick={handleSubmitGitHub}
              disabled={submitLoading}
              className={`w-full py-2 rounded font-semibold ${
                submitLoading ? 'bg-gray-600 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {submitLoading ? 'Submitting...' : 'Submit GitHub Link'}
            </button>
          </section>
        </>
      )}

      {/* MESSAGES */}
      {errorMsg && <p className="text-red-500">{errorMsg}</p>}
      {successMsg && <p className="text-green-500">{successMsg}</p>}
    </div>
  );
}
