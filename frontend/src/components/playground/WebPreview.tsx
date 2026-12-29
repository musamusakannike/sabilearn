'use client';

import React, { useEffect, useRef, useState } from 'react';

const UPDATE_AFTER_MS = 500;
const MAX_LOGS = 100;

/** Runs inside the preview. Passes console output and errors to the page around it. */
const REPORTER = `(function(){
var send=function(level,parts){parent.postMessage({type:'preview-console',level:level,message:parts.map(function(p){try{return typeof p==='string'?p:p instanceof Error?String(p):JSON.stringify(p)||String(p)}catch(e){return String(p)}}).join(' ')},'*')};
['log','info','warn','error'].forEach(function(level){var old=console[level];console[level]=function(){send(level,[].slice.call(arguments));old.apply(console,arguments)}});
window.addEventListener('error',function(e){send('error',[e.message])});
window.addEventListener('unhandledrejection',function(e){send('error',[String(e.reason)])});
})()`;

const buildPage = (files: Record<string, string>) => {
  const css = (files['styles.css'] ?? '').replace(/<\/style/gi, '<\\/style');
  const js = (files['script.js'] ?? '').replace(/<\/script/gi, '<\\/script');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>${REPORTER}</script><style>${css}</style></head><body>${files['index.html'] ?? ''}<script>${js}</script></body></html>`;
};

interface Log {
  level: string;
  message: string;
}

/** `runs` goes up each time the student presses Run, which starts the page again. */
export default function WebPreview({ files, runs }: { files: Record<string, string>; runs: number }) {
  const [settled, setSettled] = useState(files);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(files), UPDATE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [files]);

  const page = buildPage(settled);
  return <PreviewFrame key={`${runs}:${page}`} page={page} />;
}

function PreviewFrame({ page }: { page: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [logs, setLogs] = useState<Log[]>([]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.data?.type !== 'preview-console') return;
      setLogs((previous) => [...previous, { level: String(event.data.level), message: String(event.data.message) }].slice(-MAX_LOGS));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <div className="flex h-full flex-col bg-white">
      <iframe ref={frame} title="Preview of your page" sandbox="allow-scripts allow-modals allow-forms" srcDoc={page} className="min-h-0 w-full flex-1 bg-white" />
      {logs.length > 0 && (
        <section aria-label="Console" tabIndex={0} className="on-ink max-h-40 shrink-0 overflow-auto bg-(--ink-900) px-4 py-3 font-mono text-[15px] leading-6 text-white">
          {logs.map((log, index) => (
            <p key={index} className={`break-words whitespace-pre-wrap ${log.level === 'error' ? 'text-(--brand-gold)' : ''}`}>
              {log.message}
            </p>
          ))}
        </section>
      )}
    </div>
  );
}
