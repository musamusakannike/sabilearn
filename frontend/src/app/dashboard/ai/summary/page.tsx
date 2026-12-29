'use client';

import React, { useState } from 'react';
import Page from '@/components/app/Page';
import { NotesField, ToolAllowance, ToolAnswer, ToolHistory } from '@/components/study/ToolParts';
import { useStudyTool } from '@/components/study/useStudyTool';

export default function SummaryPage() {
  const tool = useStudyTool('summarize');
  const [text, setText] = useState('');
  const ready = text.trim().length > 0 && text.length <= tool.maxNotes && !tool.usedUp && !tool.writing;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (ready) void tool.run(text.trim());
  };

  return (
    <Page narrow title="Summarise notes" intro="Paste a long passage and get the main points." back={{ href: '/dashboard', label: 'Home' }}>
      <form onSubmit={submit} className="grid grid-cols-1 gap-5">
        <NotesField id="notes" label="Your text" value={text} onChange={setText} max={tool.maxNotes} rows={10} />
        <div className="flex flex-col gap-x-6 gap-y-2 sm:flex-row sm:items-center">
          <button type="submit" disabled={!ready} className="btn btn-gold sm:min-w-44">
            {tool.writing ? 'Summarising' : 'Summarise'}
          </button>
          <ToolAllowance allowance={tool.allowance} />
        </div>
      </form>
      <ToolAnswer tool={tool} title="Main points" />
      <ToolHistory tool={tool} title="Earlier summaries" />
    </Page>
  );
}
