'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Step1() {
  const [title, setTitle] = useState('');
  const [applicationId, setApplicationId] = useState(''); // you'll input or get it from query somehow
  const router = useRouter();

  const handleNext = () => {
    if (!applicationId) {
      alert('Enter Application ID');
      return;
    }
    if (!title) {
      alert('Enter Title');
      return;
    }
    // Pass title and applicationId via router query or localStorage, or context
    // Here, for example, pass via router and query params:
    router.push(`/assessments/instructions?applicationId=${applicationId}&title=${encodeURIComponent(title)}`);
  };

  return (
    <div>
      <h1>Step 1 - Enter Title</h1>
      <input
        type="text"
        placeholder="Application ID"
        value={applicationId}
        onChange={(e) => setApplicationId(e.target.value)}
      />
      <input
        type="text"
        placeholder="Assessment Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button onClick={handleNext}>Next</button>
    </div>
  );
}
