'use client';

import React, { useState } from 'react';
import SegmentedChoice from '@/components/form/SegmentedChoice';
import TextField from '@/components/form/TextField';
import { APP_STORE_URL, PLAY_STORE_URL } from '@/components/landing/links';
import { courseRequestApi } from '@/lib/api';
import { errorMessage } from '@/lib/person';

type Category = 'academic' | 'non-academic';

export default function RequestCourseForm() {
  const [courseName, setCourseName] = useState('');
  const [category, setCategory] = useState<Category>('academic');
  const [details, setDetails] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSending(true);
    setError('');
    try {
      await courseRequestApi.submit({ courseName: courseName.trim(), category, details: details.trim() });
      setSent(courseName.trim());
      setCourseName('');
      setDetails('');
    } catch (reason) {
      setError(errorMessage(reason, 'Your request was not sent. Check your connection and try again.'));
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div role="status">
        <h2 className="font-headline text-3xl font-bold text-(--ink-900)">We have your request</h2>
        <p className="mt-3 text-lg wrap-anywhere">You asked for {sent}. To hear when it is ready, get the SabiLearn app and turn on notifications.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ink">
            Google Play
          </a>
          <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ink">
            App Store
          </a>
        </div>
        <button type="button" onClick={() => setSent('')} className="text-link mt-5 min-h-11">
          Request another course
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid content-start gap-6">
      <TextField label="Course" name="course" value={courseName} onChange={(event) => setCourseName(event.target.value)} placeholder="For example, Basic Accounting" minLength={2} maxLength={120} required />
      <SegmentedChoice
        label="Is it for school?"
        name="category"
        choices={[
          { value: 'academic', label: 'Yes, for school' },
          { value: 'non-academic', label: 'No, something else' },
        ]}
        value={category}
        onChange={setCategory}
      />
      <div>
        <label htmlFor="details" className="mb-2 block font-semibold text-(--ink-900)">
          What should it cover? (optional)
        </label>
        <textarea id="details" value={details} onChange={(event) => setDetails(event.target.value)} maxLength={1000} rows={4} className="field" />
      </div>
      {error && (
        <p role="alert" className="font-semibold text-(--danger-text)">
          {error}
        </p>
      )}
      <button type="submit" disabled={sending} className="btn btn-gold">
        {sending ? 'Sending' : 'Send request'}
      </button>
    </form>
  );
}
