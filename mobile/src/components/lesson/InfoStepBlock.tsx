import React, { useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconMaximize, IconX } from '@tabler/icons-react-native';
import { color, radius } from '@/theme';
import { splitHeading } from '@/lib/lesson-step';
import type { TopicContent } from '@/lib/types';
import IconButton from '@/components/app/IconButton';
import { TextLink } from '@/components/app/Text';
import CodeBlock from '@/components/rich/CodeBlock';
import HtmlFrame from '@/components/rich/HtmlFrame';
import Markdown, { MathBlock } from '@/components/rich/Markdown';
import { youTubeId } from '@/components/rich/video';
import YouTube from '@/components/rich/YouTube';

const attribute = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const mediaPage = (inside: string, zoom = false) =>
  `<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=${zoom ? 6 : 1}"><style>html,body{margin:0;height:100%;background:${zoom ? color.white : 'transparent'}}body{display:flex;align-items:center;justify-content:center}img,video,audio{width:100%;max-height:100%;object-fit:contain}</style>${inside}`;

/** Opens larger and can be pinched, because diagrams are unreadable at phone width. */
function LessonImage({ src, alt }: { src: string; alt: string }) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [ratio, setRatio] = useState(16 / 9);
  const [failed, setFailed] = useState(false);
  if (failed) return <TextLink onPress={() => void Linking.openURL(src)}>{`The picture did not load. Open it: ${alt}`}</TextLink>;
  return (
    <>
      <Pressable accessibilityRole="imagebutton" accessibilityLabel={`${alt}. View larger`} onPress={() => setOpen(true)} style={styles.picture}>
        <Image
          source={{ uri: src }}
          contentFit="contain"
          onLoad={({ source }) => source.width && source.height && setRatio(Math.max(0.6, source.width / source.height))}
          onError={() => setFailed(true)}
          style={{ width: '100%', aspectRatio: ratio }}
        />
        <View style={styles.larger}>
          <IconMaximize size={20} color={color.white} />
        </View>
      </Pressable>
      <Modal visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={[styles.full, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
          <IconButton label="Close the picture" onPress={() => setOpen(false)} style={styles.close}>
            <IconX size={26} color={color.ink900} />
          </IconButton>
          <HtmlFrame title={alt} page={mediaPage(`<img src="${attribute(src)}" alt="${attribute(alt)}">`, true)} />
        </View>
      </Modal>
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
      return content.content ? <Markdown>{content.content}</Markdown> : null;
    case 'latex':
      return <MathBlock tex={content.content} />;
    case 'code':
      return <CodeBlock code={content.content} language={content.language} />;
    case 'group':
      return (
        <View style={styles.group}>
          {(content.blocks || []).map((block, index) => (
            <InfoStepBlock key={index} content={withHeading(block)} label={label} />
          ))}
        </View>
      );
    case 'youtube':
    case 'video': {
      const id = youTubeId(content.content);
      const title = content.title || `Video: ${label}`;
      if (id) return <YouTube id={id} title={title} />;
      return (
        <View style={styles.video}>
          <HtmlFrame title={title} page={mediaPage(`<video src="${attribute(content.content)}" controls playsinline preload="metadata"></video>`)} />
        </View>
      );
    }
    case 'image':
      return <LessonImage src={content.content} alt={content.title || `Picture for ${label}`} />;
    case 'audio':
      return (
        <View style={styles.audio}>
          <HtmlFrame title={content.title || `Sound: ${label}`} page={mediaPage(`<audio src="${attribute(content.content)}" controls preload="metadata"></audio>`)} />
        </View>
      );
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  group: { gap: 22 },
  picture: { overflow: 'hidden', borderWidth: 1, borderColor: color.line, borderRadius: radius.panel, backgroundColor: color.white },
  larger: { position: 'absolute', right: 8, bottom: 8, width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.control, backgroundColor: color.ink900 },
  full: { flex: 1, backgroundColor: color.white },
  close: { alignSelf: 'flex-end', marginRight: 8 },
  video: { aspectRatio: 16 / 9, overflow: 'hidden', borderRadius: radius.panel, backgroundColor: color.ink900 },
  audio: { height: 64 },
});
