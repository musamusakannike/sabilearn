import React, { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { IconAlertCircle, IconCamera, IconCheck, IconChevronDown, IconFileUpload, IconPhoto, IconPlus, IconTrash, IconX } from '@tabler/icons-react-native';
import { color, TOUCH } from '@/theme';
import * as haptics from '@/lib/haptics';
import { readingText, type StudySource } from '@/lib/study';
import { formatDate } from '@/lib/time';
import type { PendingUpload } from '@/lib/useStudyStudio';
import Button from '@/components/app/Button';
import Field from '@/components/app/Field';
import IconButton from '@/components/app/IconButton';
import Progress from '@/components/app/Progress';
import { SwitchRow } from '@/components/app/Row';
import { useConfirm } from '@/components/app/Sheet';
import { Problem } from '@/components/app/States';
import { Small, Strong, Subheading, TextLink } from '@/components/app/Text';

const MB = 1024 * 1024;
const MAX_FILE_MB = 35;
const MAX_PHOTOS = 40;
/** Plenty for reading handwriting, and quick to send on mobile data. */
const PHOTO_QUALITY = 0.6;
const DOCUMENT_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/markdown',
];

interface LocalFile {
  uri: string;
  name: string;
  type: string;
  /** Only in a browser. */
  file?: File;
}

interface Props {
  chosen: StudySource[];
  earlier: StudySource[];
  pending: PendingUpload[];
  limits: string;
  upload: (name: string, buildForm: () => Promise<FormData>) => Promise<void>;
  onDismissPending: (id: string) => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onReview: (source: StudySource) => void;
}

function attach(form: FormData, { uri, name, type, file }: LocalFile) {
  if (file) return form.append('files', file, name);
  // React Native sends the file at this address. The browser types do not know about that.
  form.append('files', { uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri, name, type } as unknown as Blob);
}

const IMAGE_TYPES: Record<string, string> = { png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif' };

const toFile = (asset: ImagePicker.ImagePickerAsset, index: number): LocalFile => {
  if (asset.file) return { uri: asset.uri, name: asset.file.name, type: asset.file.type, file: asset.file };
  // Go by the saved file: `fileName` can still carry the original's extension.
  const extension = asset.uri.split('.').pop()?.toLowerCase() ?? '';
  const type = IMAGE_TYPES[extension];
  return { uri: asset.uri, name: `page-${index + 1}.${type ? extension : 'jpg'}`, type: type ?? 'image/jpeg' };
};

const pagesText = (count: number) => `${count} page${count === 1 ? '' : 's'}`;

export default function NotesPicker({ chosen, earlier, pending, limits, upload, onDismissPending, onToggle, onRemove, onReview }: Props) {
  /** Photos taken one after another, sent together as one set of notes. */
  const [shots, setShots] = useState<LocalFile[]>([]);
  const [useRange, setUseRange] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [showEarlier, setShowEarlier] = useState(false);
  const [problem, setProblem] = useState('');
  const [cameraOff, setCameraOff] = useState(false);
  const [ask, dialog] = useConfirm();

  // Android can close the app while the camera is open; pick the photo back up.
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    ImagePicker.getPendingResultAsync()
      .then((result) => {
        if (result && 'assets' in result && result.assets) setShots(result.assets.map(toFile));
      })
      .catch(() => {});
  }, []);

  const begin = () => {
    setProblem('');
    setCameraOff(false);
  };

  const sendPhotos = (files: LocalFile[]) =>
    void upload(files.length === 1 ? 'Photo of notes' : `${files.length} photos of notes`, async () => {
      const form = new FormData();
      form.append('title', `Photo notes, ${new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`);
      files.forEach((file) => attach(form, file));
      return form;
    });

  const takePhoto = async () => {
    begin();
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) return setCameraOff(true);
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: PHOTO_QUALITY });
      if (result.canceled) return;
      setShots((list) => [...list, ...result.assets.map((asset, i) => toFile(asset, list.length + i))]);
    } catch {
      setProblem('The camera did not open. Try again, or choose photos you already have.');
    }
  };

  const pickPhotos = async () => {
    begin();
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        orderedSelection: true,
        selectionLimit: MAX_PHOTOS,
        quality: PHOTO_QUALITY,
        // Without this, iPhone photos arrive as HEIC, uncompressed and unreadable to the server.
        preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
      });
      if (result.canceled) return;
      if (result.assets.length > MAX_PHOTOS) return setProblem(`Add up to ${MAX_PHOTOS} photos at a time.`);
      sendPhotos(result.assets.map(toFile));
    } catch {
      setProblem('Your photos did not open. Try again, or take a new photo.');
    }
  };

  const pickDocuments = async () => {
    begin();
    if (useRange && from && to && Number(from) > Number(to)) return setProblem('The first page must come before the last page.');
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: DOCUMENT_TYPES, multiple: true, copyToCacheDirectory: true });
      if (result.canceled) return;
      const tooBig = result.assets.find((asset) => (asset.size ?? 0) > MAX_FILE_MB * MB);
      if (tooBig) return setProblem(`"${tooBig.name}" is over ${MAX_FILE_MB}MB. Try a smaller file.`);
      for (const asset of result.assets) {
        void upload(asset.name, async () => {
          const form = new FormData();
          if (useRange && from) form.append('startPage', from);
          if (useRange && to) form.append('endPage', to);
          attach(form, { uri: asset.uri, name: asset.name, type: asset.mimeType || 'application/octet-stream', file: asset.file });
          return form;
        });
      }
    } catch {
      setProblem('Your files did not open. Try again, or take a photo instead.');
    }
  };

  const remove = async (source: StudySource) => {
    if (await ask({ title: `Delete ${source.title}?`, body: 'Courses and quizzes you made from these notes will stay.', yes: 'Delete notes', danger: true })) onRemove(source._id);
  };

  return (
    <View>
      <Subheading>Your notes</Subheading>
      <Small style={styles.limits}>Handwritten, typed or both. {limits}</Small>

      <View style={styles.ways}>
        <Way label="Camera" icon={<IconCamera size={26} color={color.ink900} />} onPress={() => void takePhoto()} />
        <Way label="Photos" icon={<IconPhoto size={26} color={color.ink900} />} onPress={() => void pickPhotos()} />
        <Way label="Files" icon={<IconFileUpload size={26} color={color.ink900} />} onPress={() => void pickDocuments()} />
      </View>

      <Problem style={styles.problem}>{problem}</Problem>
      {cameraOff ? (
        <View style={styles.problem}>
          <Problem>The camera is off for SabiLearn. Turn it on in your phone settings to take photos of your notes.</Problem>
          {Platform.OS !== 'web' ? (
            <TextLink onPress={() => void Linking.openSettings()} style={styles.link}>
              Open settings
            </TextLink>
          ) : null}
        </View>
      ) : null}

      {shots.length > 0 ? (
        <View accessibilityLiveRegion="polite" style={styles.shots}>
          <Strong>{pagesText(shots.length)} taken</Strong>
          <Button
            kind="ink"
            onPress={() => {
              sendPhotos(shots);
              setShots([]);
            }}
          >
            {shots.length === 1 ? 'Use this page' : `Use these ${shots.length} pages`}
          </Button>
          <Button kind="outline" disabled={shots.length >= MAX_PHOTOS} onPress={() => void takePhoto()}>
            Take the next page
          </Button>
          <TextLink accessibilityRole="button" onPress={() => setShots([])} style={styles.link}>
            {shots.length === 1 ? 'Discard this photo' : 'Discard these photos'}
          </TextLink>
        </View>
      ) : null}

      {pending.map((item) => (
        <Note
          key={item.id}
          title={item.name}
          detail={item.error ?? (item.progress >= 1 ? 'Checking the file' : `Sending ${Math.round(item.progress * 100)}%`)}
          state={item.error ? 'failed' : 'busy'}
          progress={item.error ? undefined : item.progress}
        >
          {item.error ? (
            <IconButton label={`Dismiss ${item.name}`} onPress={() => onDismissPending(item.id)}>
              <IconX size={22} color={color.ink700} />
            </IconButton>
          ) : null}
        </Note>
      ))}

      {chosen.map((source) => (
        <Note
          key={source._id}
          title={source.title}
          detail={readingText(source)}
          state={source.status === 'reading' ? 'busy' : source.status}
          progress={source.status === 'reading' && source.pageCount ? source.pagesDone / source.pageCount : undefined}
          onReview={source.status === 'ready' ? () => onReview(source) : undefined}
        >
          <IconButton label={source.status === 'ready' ? `Do not use ${source.title}` : `Delete ${source.title}`} onPress={() => (source.status === 'ready' ? onToggle(source._id) : onRemove(source._id))}>
            <IconX size={22} color={color.ink700} />
          </IconButton>
        </Note>
      ))}

      <SwitchRow title="Read only some pages of a file" value={useRange} onChange={setUseRange} />
      {useRange ? (
        <View style={styles.range}>
          <View style={styles.pages}>
            <View style={styles.fill}>
              <Field label="First page" value={from} onChangeText={setFrom} keyboardType="number-pad" />
            </View>
            <View style={styles.fill}>
              <Field label="Last page" value={to} onChangeText={setTo} keyboardType="number-pad" />
            </View>
          </View>
          <Small>Set these first, then choose your file.</Small>
        </View>
      ) : null}

      {earlier.length > 0 ? (
        <View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showEarlier }}
            aria-expanded={showEarlier}
            onPress={() => {
              haptics.light();
              setShowEarlier(!showEarlier);
            }}
            style={styles.earlier}
          >
            <Strong style={styles.fill}>Notes you added before ({earlier.length})</Strong>
            <View style={showEarlier && styles.flipped}>
              <IconChevronDown size={22} color={color.ink900} />
            </View>
          </Pressable>
          {showEarlier
            ? earlier.map((source) => (
                <View key={source._id} style={[styles.note, styles.line]}>
                  <View style={styles.words}>
                    <Strong numberOfLines={2}>{source.title}</Strong>
                    <Small>{`${pagesText(source.pageCount)}, ${formatDate(source.createdAt)}`}</Small>
                  </View>
                  <IconButton label={`Delete ${source.title}`} onPress={() => void remove(source)}>
                    <IconTrash size={22} color={color.ink700} />
                  </IconButton>
                  <IconButton label={`Use ${source.title}`} onPress={() => onToggle(source._id)}>
                    <IconPlus size={24} color={color.ink900} />
                  </IconButton>
                </View>
              ))
            : null}
        </View>
      ) : null}
      {dialog}
    </View>
  );
}

function Way({ label, icon, onPress }: { label: string; icon: React.ReactNode; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        haptics.light();
        onPress();
      }}
      style={({ pressed }) => [styles.way, pressed && styles.pressed]}
    >
      {icon}
      <Strong>{label}</Strong>
    </Pressable>
  );
}

interface NoteProps {
  title: string;
  detail: string;
  state: 'busy' | 'ready' | 'failed';
  progress?: number;
  onReview?: () => void;
  children?: React.ReactNode;
}

function Note({ title, detail, state, progress, onReview, children }: NoteProps) {
  return (
    <View style={styles.line}>
      <View style={styles.note}>
        {state === 'ready' ? <IconCheck size={24} strokeWidth={3} color={color.success} /> : state === 'failed' ? <IconAlertCircle size={24} color={color.danger} /> : null}
        <View style={styles.words}>
          <Strong numberOfLines={2}>{title}</Strong>
          <Small accessibilityLiveRegion="polite" tone={state === 'failed' ? 'danger' : undefined}>
            {detail}
          </Small>
        </View>
        {children}
      </View>
      {onReview ? (
        <TextLink accessibilityRole="button" accessibilityLabel={`Check the text of ${title}`} onPress={onReview} style={styles.check}>
          Check the text
        </TextLink>
      ) : null}
      {progress !== undefined ? <Progress value={Math.max(3, progress * 100)} label={`${title}: ${detail}`} style={styles.progress} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  limits: { marginTop: 2 },
  ways: { flexDirection: 'row', gap: 10, marginTop: 14, marginBottom: 10 },
  way: { flex: 1, minHeight: 78, alignItems: 'center', justifyContent: 'center', gap: 4, borderWidth: 1.5, borderColor: color.ink900, borderRadius: 4, backgroundColor: color.card },
  pressed: { backgroundColor: color.sunken },
  problem: { marginVertical: 8 },
  link: { minHeight: TOUCH, paddingTop: 12 },
  shots: { gap: 10, marginVertical: 8, padding: 16, borderRadius: 12, backgroundColor: color.violetSoft },
  line: { borderBottomWidth: 1, borderBottomColor: color.line },
  note: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 10 },
  words: { flex: 1, minWidth: 0, paddingVertical: 10 },
  check: { minHeight: TOUCH, paddingTop: 4, paddingLeft: 34 },
  progress: { marginBottom: 14 },
  range: { gap: 8, paddingVertical: 14 },
  pages: { flexDirection: 'row', gap: 12 },
  earlier: { minHeight: 60, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: color.line },
  flipped: { transform: [{ rotate: '180deg' }] },
});
