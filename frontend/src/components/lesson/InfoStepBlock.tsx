'use client';

import React, { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { TopicContent } from '@/lib/types';
import { splitHeading } from '@/lib/lesson-step';
import Dialog from '@/components/app/Dialog';
import Prose, { CodeBlock, MathBlock } from '@/components/app/Prose';

function getYouTubeId(url: string) {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

/** Opens larger, because diagrams are unreadable at phone width. */
function LessonImage({ src, alt }: { src: string; alt: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`View larger: ${alt}`} className="relative block w-full overflow-hidden rounded-md border bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" className="mx-auto max-h-[60vh] w-auto max-w-full object-contain" />
        <span aria-hidden="true" className="absolute right-2 bottom-2 grid size-10 place-items-center rounded bg-(--ink-900) text-white">
          <Maximize2 className="size-5" />
        </span>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={alt} wide>
        <div data-scroll className="overflow-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} className="mx-auto max-h-[70vh] max-w-full object-contain" />
        </div>
        <a href={src} target="_blank" rel="noopener noreferrer" className="text-link mt-4 inline-flex min-h-11 items-center">
          Open the original
        </a>
      </Dialog>
    </>
  );
}

/** Later blocks also open with a short line that names them. Show it as a heading. */
function withHeading(block: TopicContent): TopicContent {
  if (block.type !== 'text' || /^#/.test(block.content.trim())) return block;
  const { heading, step } = splitHeading({ ...block, title: undefined }, '');
  return heading ? { ...block, content: `## ${heading}\n\n${step.content}` } : block;
}

/** One block of lesson content. A group is a list of blocks. */
export default function InfoStepBlock({ content, label }: { content: TopicContent; label: string }) {
  switch (content.type) {
    case 'text':
      return content.content ? <Prose>{content.content}</Prose> : null;
    case 'latex':
      return <MathBlock tex={content.content} />;
    case 'code':
      return <CodeBlock code={content.content} language={content.language} />;
    case 'group':
      return (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
          {(content.blocks || []).map((block, index) => (
            <InfoStepBlock key={index} content={withHeading(block)} label={label} />
          ))}
        </div>
      );
    case 'youtube': {
      const id = getYouTubeId(content.content);
      return id ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}`}
          title={content.title || `Video: ${label}`}
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          className="aspect-video w-full rounded-md bg-(--ink-900)"
        />
      ) : (
        <a href={content.content} target="_blank" rel="noopener noreferrer" className="text-link break-all">
          {content.content}
        </a>
      );
    }
    case 'image':
      return <LessonImage src={content.content} alt={content.title || `Illustration for ${label}`} />;
    case 'video':
      return <video src={content.content} controls preload="metadata" className="w-full rounded-md bg-(--ink-900)" />;
    case 'audio':
      return <audio src={content.content} controls preload="metadata" className="w-full" />;
    default:
      return null;
  }
}
