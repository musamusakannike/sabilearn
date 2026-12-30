import { color } from '@/theme';

/** Looks for text that is drawn as HTML because it holds maths. Matches Markdown.tsx. */
export const HTML_CSS = `
.rich{overflow-wrap:anywhere;-webkit-text-size-adjust:100%}
.rich>:first-child{margin-top:0}.rich>:last-child{margin-bottom:0}
.rich p,.rich ul,.rich ol,.rich blockquote,.rich pre,.rich .table{margin:0 0 .85em}
.rich h1,.rich h2,.rich h3,.rich h4{color:${color.ink900};font-size:1.12em;line-height:1.3;font-weight:600;margin:1.3em 0 .45em}
.rich ul,.rich ol{padding-left:1.35em}.rich li{margin-bottom:.35em}.rich li>p{margin:0}
.rich strong{font-weight:600;color:${color.ink900}}
.rich a{color:${color.ink900};font-weight:600;text-underline-offset:3px}
.rich code{font:.88em ui-monospace,SFMono-Regular,Menlo,monospace;background:${color.sunken};border-radius:3px;padding:.1em .3em;color:${color.ink900}}
.rich pre{background:${color.ink900};border-radius:12px;padding:14px 16px;overflow-x:auto}.rich pre code{background:none;color:${color.white};padding:0}
.rich blockquote{background:${color.sunken};border-radius:12px;padding:14px 16px}.rich blockquote>:last-child{margin-bottom:0}
.rich hr{border:0;border-top:1px solid ${color.line};margin:1.4em 0}
.rich .table{overflow-x:auto}.rich table{border-collapse:collapse;min-width:100%;font-size:.94em}
.rich th,.rich td{text-align:left;vertical-align:top;padding:10px 14px 10px 0;border-bottom:1px solid ${color.line};min-width:5.5em;overflow-wrap:normal}
.rich th{font-weight:600;color:${color.ink900};border-bottom:2px solid ${color.ink900}}
.rich .katex{font-size:1.08em;color:${color.ink900}}.rich .wide{display:block;overflow-x:auto;overflow-y:hidden;padding:4px 0}
.rich .katex-display{margin:.3em 0;text-align:left}.rich .katex-display>.katex{text-align:left}
`;

export interface MathHtmlProps {
  html: string;
  /** Read out in place of the drawing. */
  label?: string;
  size?: number;
  lineHeight?: number;
  color?: string;
  bold?: boolean;
  /** Inside something that is pressed as a whole, such as an answer. Touches pass through. */
  inButton?: boolean;
}
