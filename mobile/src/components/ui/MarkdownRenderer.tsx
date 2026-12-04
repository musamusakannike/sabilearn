import React, { useMemo } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Markdown, * as MarkdownDisplay from 'react-native-markdown-display';
import { useTheme, fontFamilies, fontSizes, radii, spacing } from '@/theme';
import LatexRenderer from '@/components/ui/LatexRenderer';

interface MarkdownRendererProps {
  content: string;
  isStreaming?: boolean;
  color?: string;
  fontSize?: number;
  fontWeight?: '400' | '500' | '600' | '700' | '800';
}

function addMathSupport(markdownit: any) {
  markdownit.inline.ruler.before('escape', 'math_inline', (state: any, silent: boolean) => {
    const start = state.pos;
    const source = state.src;
    const opener = source.startsWith('\\(', start) ? '\\(' : source[start] === '$' && source[start + 1] !== '$' ? '$' : null;
    if (!opener || (start > 0 && source[start - 1] === '\\')) return false;

    const closer = opener === '\\(' ? '\\)' : '$';
    const contentStart = start + opener.length;
    const end = source.indexOf(closer, contentStart);
    if (end < 0 || (opener === '$' && end === contentStart) || source.slice(contentStart, end).includes('\n')) {
      return false;
    }

    if (!silent) {
      const token = state.push('math_inline', '', 0);
      token.content = source.slice(contentStart, end);
      token.markup = opener;
      token.level = state.level;
    }
    state.pos = end + closer.length;
    return true;
  });

  markdownit.block.ruler.before('fence', 'math_block', (state: any, startLine: number, endLine: number, silent: boolean) => {
    const start = state.bMarks[startLine] + state.tShift[startLine];
    const firstLine = state.src.slice(start, state.eMarks[startLine]);
    const opener = firstLine.startsWith('$$') ? '$$' : firstLine.startsWith('\\[') ? '\\[' : null;
    if (!opener) return false;

    const closer = opener === '$$' ? '$$' : '\\]';
    const openingContent = firstLine.slice(opener.length);
    let content = '';
    let nextLine = startLine;
    const sameLineEnd = openingContent.indexOf(closer);

    if (sameLineEnd >= 0) {
      content = openingContent.slice(0, sameLineEnd).trim();
      nextLine += 1;
    } else {
      const lines = openingContent ? [openingContent] : [];
      let foundEnd = false;
      for (let line = startLine + 1; line < endLine; line += 1) {
        const lineStart = state.bMarks[line] + state.tShift[line];
        const lineContent = state.src.slice(lineStart, state.eMarks[line]);
        const closeIndex = lineContent.indexOf(closer);
        if (closeIndex >= 0) {
          lines.push(lineContent.slice(0, closeIndex));
          content = lines.join('\n').trim();
          nextLine = line + 1;
          foundEnd = true;
          break;
        }
        lines.push(lineContent);
      }
      if (!foundEnd) return false;
    }

    if (silent) return true;

    const token = state.push('math_block', 'div', 0);
    token.block = true;
    token.content = content;
    token.markup = opener;
    token.map = [startLine, nextLine];
    state.line = nextLine;
    return true;
  });
}

export default function MarkdownRenderer({
  content,
  isStreaming,
  color: colorOverride,
  fontSize = fontSizes.md,
  fontWeight,
}: MarkdownRendererProps) {
  const { colors } = useTheme();
  const textColor = colorOverride || colors.textPrimary;
  const markdownit = useMemo(() => {
    const parser = (MarkdownDisplay as any).MarkdownIt({ typographer: true });
    addMathSupport(parser);
    return parser;
  }, []);

  const styles = useMemo(
    () => ({
      body: {
        color: textColor,
        fontFamily: fontFamilies.sans,
        fontSize,
        fontWeight,
        lineHeight: fontSize * 1.55,
      },
      heading1: {
        color: textColor,
        fontFamily: fontFamilies.displaySemiBold,
        fontSize: fontSizes.xl,
        fontWeight: '800' as const,
        marginTop: spacing.md,
        marginBottom: spacing.xs,
      },
      heading2: {
        color: textColor,
        fontFamily: fontFamilies.displaySemiBold,
        fontSize: fontSizes.lg,
        fontWeight: '700' as const,
        marginTop: spacing.md,
        marginBottom: spacing.xs,
      },
      heading3: {
        color: textColor,
        fontFamily: fontFamilies.sansBold || fontFamilies.sansSemiBold,
        fontSize: fontSizes.base,
        fontWeight: '700' as const,
        marginTop: spacing.sm,
        marginBottom: spacing.xs,
      },
      paragraph: {
        marginTop: 0,
        marginBottom: spacing.sm,
      },
      strong: {
        fontWeight: '800' as const,
        fontFamily: fontFamilies.sansBold || fontFamilies.sansSemiBold,
        color: textColor,
      },
      em: {
        fontStyle: 'italic' as const,
      },
      bullet_list: {
        marginBottom: spacing.sm,
      },
      ordered_list: {
        marginBottom: spacing.sm,
      },
      list_item: {
        flexDirection: 'row' as const,
        justifyContent: 'flex-start' as const,
        alignItems: 'flex-start' as const,
        marginBottom: 4,
      },
      code_inline: {
        borderWidth: 1,
        borderColor: colors.borderSubtle,
        backgroundColor: colors.surfaceSunken,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: radii.sm,
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
        fontSize: fontSizes.xs,
        color: '#0084FE',
      },
      code_block: {
        borderWidth: 1,
        borderColor: colors.borderSubtle,
        backgroundColor: colors.surfaceSunken,
        padding: spacing.md,
        borderRadius: radii.md,
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
        fontSize: fontSizes.xs,
        lineHeight: fontSizes.xs * 1.5,
        color: colors.textPrimary,
        marginVertical: spacing.sm,
      },
      fence: {
        borderWidth: 1,
        borderColor: colors.borderSubtle,
        backgroundColor: colors.surfaceSunken,
        padding: spacing.md,
        borderRadius: radii.md,
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
        fontSize: fontSizes.xs,
        lineHeight: fontSizes.xs * 1.5,
        color: colors.textPrimary,
        marginVertical: spacing.sm,
      },
      blockquote: {
        borderLeftWidth: 3,
        borderLeftColor: '#FF8A00',
        backgroundColor: colors.surfaceSunken,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        marginVertical: spacing.xs,
        borderRadius: radii.sm,
      },
      link: {
        color: '#0084FE',
        textDecorationLine: 'underline' as const,
      },
      hr: {
        backgroundColor: colors.borderSubtle,
        height: 1,
        marginVertical: spacing.md,
      },
    }),
    [colors, fontSize, fontWeight, textColor]
  );

  const rules = useMemo(
    () => ({
      math_inline: (node: any) => (
        <LatexRenderer
          key={node.key}
          expression={node.content}
          displayMode={false}
          fontSize={fontSize}
          color={textColor}
        />
      ),
      math_block: (node: any) => (
        <LatexRenderer
          key={node.key}
          expression={node.content}
          displayMode
          fontSize={fontSize}
          color={textColor}
        />
      ),
    }),
    [fontSize, textColor]
  );

  return (
    <View style={localStyles.wrap}>
      <Markdown style={styles} markdownit={markdownit} rules={rules}>
        {content}
      </Markdown>
      {isStreaming && (
        <View style={localStyles.streamingIndicator}>
          <View style={localStyles.cursorDot} />
        </View>
      )}
    </View>
  );
}

const localStyles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  streamingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  cursorDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#FF8A00',
  },
});
