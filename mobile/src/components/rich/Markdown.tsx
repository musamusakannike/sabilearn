import React, { useMemo } from 'react';
import { Linking, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import * as MarkdownDisplay from 'react-native-markdown-display';
import { color, font, GUTTER, radius } from '@/theme';
import { bareTex, fillMaths, plainTex, pullMaths, texToHtml } from '@/lib/tex';
import CodeBlock from './CodeBlock';
import MathHtml from './MathHtml';
import { MONO } from './RichText';

interface Token {
  type: string;
  tag: string;
  nesting: 1 | 0 | -1;
  content: string;
  info: string;
  children: Token[] | null;
  attrGet: (name: string) => string | null;
}

/** A token with the ones between its open and close inside it. */
interface Node {
  type: string;
  token: Token;
  children: Node[];
}

interface Parser {
  parse: (source: string, env: object) => Token[];
  render: (source: string) => string;
}

// Raw HTML in the text is shown as typed, never run.
const parser: Parser = (MarkdownDisplay as unknown as { MarkdownIt: (options: object) => Parser }).MarkdownIt({ html: false, breaks: true, linkify: false });

function nest(tokens: Token[]): Node[] {
  const root: Node[] = [];
  const stack = [root];
  for (const token of tokens) {
    if (token.nesting === -1) {
      stack.pop();
      continue;
    }
    const node: Node = { type: token.type.replace(/_open$/, ''), token, children: token.children ? nest(token.children) : [] };
    stack[stack.length - 1].push(node);
    if (token.nesting === 1) stack.push(node.children);
  }
  return root;
}

const openLink = (href: string | null) => {
  if (href && /^(https?|mailto):/.test(href)) void Linking.openURL(href).catch(() => {});
};

const inline = (nodes: Node[]): React.ReactNode[] =>
  nodes.map((node, index) => {
    switch (node.type) {
      case 'text':
        return node.token.content;
      case 'softbreak':
      case 'hardbreak':
        return '\n';
      case 'code_inline':
        return <Text key={index} style={styles.code}>{node.token.content}</Text>;
      case 'strong':
        return <Text key={index} style={styles.strong}>{inline(node.children)}</Text>;
      case 'em':
        return <Text key={index} style={styles.em}>{inline(node.children)}</Text>;
      case 'link':
        return <Text key={index} accessibilityRole="link" onPress={() => openLink(node.token.attrGet('href'))} style={styles.link}>{inline(node.children)}</Text>;
      case 'image':
        return node.token.content;
      default:
        return <Text key={index}>{inline(node.children)}</Text>;
    }
  });

const plainText = (node: Node): string => (node.children.length ? node.children.map(plainText).join('') : node.token.content);

/** Columns are as wide as their longest cell, between limits. A table wider than the screen scrolls inside itself. */
function Table({ node, room }: { node: Node; room: number }) {
  const rows = node.children.flatMap((part) => part.children);
  const count = Math.max(...rows.map((row) => row.children.length));
  const widths = Array.from({ length: count }, (_, column) => Math.min(230, Math.max(76, ...rows.map((row) => (row.children[column] ? plainText(row.children[column]).length * 8.4 + 16 : 0)))));
  const total = widths.reduce((sum, width) => sum + width, 0);
  const stretch = Math.max(1, room / total);
  return (
    <ScrollView horizontal style={styles.table} accessibilityLabel="Table">
      <View>
        {rows.map((row, index) => (
          <View key={index} style={[styles.row, index === 0 && styles.headRow]}>
            {widths.map((width, column) => (
              <Text key={column} style={[styles.cell, { width: width * stretch }, index === 0 && styles.strong]}>
                {row.children[column] ? row.children[column].children.flatMap((cell) => inline(cell.children)) : null}
              </Text>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function Block({ node, size, room, tight }: { node: Node; size: number; room: number; tight?: boolean }) {
  const body = [styles.body, { fontSize: size, lineHeight: Math.round(size * 1.55) }];
  const inside = (extra: Partial<React.ComponentProps<typeof Block>> = {}) => node.children.map((child, index) => <Block key={index} node={child} size={size} room={room} {...extra} />);
  switch (node.type) {
    case 'inline':
      return <Text style={body}>{inline(node.children)}</Text>;
    case 'paragraph':
      return <View style={tight ? null : styles.paragraph}>{inside()}</View>;
    case 'heading':
      return <Text role="heading" style={[styles.heading, { fontSize: size * 1.12, lineHeight: Math.round(size * 1.5) }]}>{node.children.flatMap((child) => inline(child.children))}</Text>;
    case 'bullet_list':
    case 'ordered_list': {
      const first = Number(node.token.attrGet('start') ?? 1);
      return (
        <View style={styles.paragraph}>
          {node.children.map((item, index) => (
            <View key={index} style={styles.item}>
              <Text style={[body, styles.mark]}>{node.type === 'bullet_list' ? '•' : `${first + index}.`}</Text>
              <View style={styles.itemBody}>
                {item.children.map((child, at) => (
                  <Block key={at} node={child} size={size} room={room - 28} tight />
                ))}
              </View>
            </View>
          ))}
        </View>
      );
    }
    case 'blockquote':
      return <View style={styles.quote}>{inside({ room: room - 32 })}</View>;
    case 'fence':
    case 'code_block':
      return (
        <View style={styles.paragraph}>
          <CodeBlock code={node.token.content} language={node.token.info} />
        </View>
      );
    case 'hr':
      return <View style={styles.rule} />;
    case 'table':
      return <Table node={node} room={room} />;
    default:
      return <>{inside()}</>;
  }
}

/** Lesson text, explanations and AI answers: Markdown with maths, tables and code. */
export default function Markdown({ children, size = 17, inset = 0 }: { children: string; size?: number; /** Space taken by padding around this text, besides the page margins. */ inset?: number }) {
  const { width } = useWindowDimensions();
  const drawn = useMemo(() => {
    // ```latex blocks hold a formula, not code.
    const source = children.replace(/```(?:latex|math)\n([\s\S]*?)```/g, (_, tex) => `$$${bareTex(tex)}$$`);
    const { text, formulas } = pullMaths(source);
    const plain = formulas.map(plainTex);
    if (!plain.includes(null)) return { nodes: nest(parser.parse(fillMaths(text, (index) => plain[index]!), {})) };
    // One page for the whole text: one web view for every formula would be slow.
    const html = parser.render(text).replace(/<table>/g, '<div class="table"><table>').replace(/<\/table>/g, '</table></div>');
    return { html: fillMaths(html, (index) => texToHtml(formulas[index])) };
  }, [children]);

  if (drawn.html !== undefined) return <MathHtml html={drawn.html} size={size} />;
  const room = Math.min(width, 720) - GUTTER * 2 - inset;
  return (
    <View style={styles.wrap}>
      {drawn.nodes.map((node, index) => (
        <Block key={index} node={node} size={size} room={room} />
      ))}
    </View>
  );
}

/** One formula on its own line. */
export const MathBlock = ({ tex }: { tex: string }) => <MathHtml html={texToHtml({ tex: bareTex(tex), block: true })} size={18} />;

const styles = StyleSheet.create({
  // Every block has space under it, so the last one is pulled back up.
  wrap: { width: '100%', marginBottom: -14 },
  body: { fontFamily: font.text, color: color.ink700 },
  paragraph: { marginBottom: 14 },
  heading: { fontFamily: font.semibold, color: color.ink900, marginTop: 8, marginBottom: 6 },
  strong: { fontFamily: font.semibold, color: color.ink900 },
  em: { fontFamily: font.italic },
  link: { fontFamily: font.semibold, color: color.ink900, textDecorationLine: 'underline' },
  code: { fontFamily: MONO, fontSize: 15, color: color.ink900, backgroundColor: color.sunken },
  item: { flexDirection: 'row', marginBottom: 6 },
  mark: { minWidth: 26, paddingRight: 6, color: color.ink900 },
  itemBody: { flex: 1, minWidth: 0 },
  quote: { marginBottom: 14, padding: 16, paddingBottom: 2, borderRadius: radius.panel, backgroundColor: color.sunken },
  rule: { height: 1, marginTop: 8, marginBottom: 22, backgroundColor: color.line },
  table: { marginBottom: 14 },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: color.line },
  headRow: { borderBottomWidth: 2, borderBottomColor: color.ink900 },
  cell: { paddingVertical: 10, paddingRight: 14, fontFamily: font.text, fontSize: 16, lineHeight: 23, color: color.ink700 },
});
