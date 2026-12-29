'use client';

import React, { useState } from 'react';
import Page from '@/components/app/Page';
import { NotesField, ToolAllowance, ToolAnswer, ToolHistory } from '@/components/study/ToolParts';
import { useStudyTool } from '@/components/study/useStudyTool';

export default function AskPage() {
  const tool = useStudyTool('qa');
  const [question, setQuestion] = useState('');
  const [notes, setNotes] = useState('');
  const ready = question.trim().length > 0 && question.length <= tool.maxQuestion && notes.length <= tool.maxNotes && !tool.usedUp && !tool.writing;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (ready) void tool.run(question.trim(), notes.trim());
  };

  return (
    <Page narrow title="Ask a question" intro="Get an explanation of anything you are studying." back={{ href: '/dashboard', label: 'Home' }}>
      <form onSubmit={submit} className="grid grid-cols-1 gap-5">
        <NotesField id="question" label="Your question" value={question} onChange={setQuestion} max={tool.maxQuestion} rows={3} />
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-(--ink-900) underline underline-offset-4">Answer from my notes</summary>
          <div className="mt-3">
            <NotesField id="context" label="Paste the notes to use" value={notes} onChange={setNotes} max={tool.maxNotes} rows={8} />
          </div>
        </details>
        <div className="flex flex-col gap-x-6 gap-y-2 sm:flex-row sm:items-center">
          <button type="submit" disabled={!ready} className="btn btn-gold sm:min-w-44">
            {tool.writing ? 'Answering' : 'Ask'}
          </button>
          <ToolAllowance allowance={tool.allowance} />
        </div>
      </form>
      <ToolAnswer tool={tool} title={tool.prompt} />
      <ToolHistory tool={tool} title="Earlier questions" />
    </Page>
  );
}
