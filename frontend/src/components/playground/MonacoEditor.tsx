'use client';

import React, { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { fileLanguage } from '@/lib/playground/templates';

const Editor = dynamic(() => import('@monaco-editor/react').then((module) => module.default), { ssr: false });

interface Props {
  projectId: string;
  file: string;
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
}

export default function MonacoEditor({ projectId, file, value, onChange, onRun }: Props) {
  // The editor keeps the first command it is given, so it calls through a ref to reach the current one.
  const run = useRef(onRun);
  useEffect(() => {
    run.current = onRun;
  }, [onRun]);

  return (
    <Editor
      path={`${projectId}/${file}`}
      language={fileLanguage(file)}
      value={value}
      onChange={(next) => onChange(next ?? '')}
      onMount={(editor, monaco) => {
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => run.current());
      }}
      options={{
        ariaLabel: `Code in ${file}. Press Ctrl+M to let Tab move out of the editor.`,
        minimap: { enabled: false },
        fontSize: 15,
        lineHeight: 24,
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
        padding: { top: 12, bottom: 12 },
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        tabSize: file.endsWith('.py') ? 4 : 2,
        lineNumbersMinChars: 3,
        glyphMargin: false,
        automaticLayout: true,
      }}
      loading={<p className="p-4">Loading the editor</p>}
    />
  );
}
