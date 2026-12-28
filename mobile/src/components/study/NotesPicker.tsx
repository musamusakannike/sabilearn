import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import {
  IconAlertCircle, IconCamera, IconChevronDown, IconCircleCheck, IconFileUpload, IconPhoto, IconPlus, IconTrash, IconX,
} from '@tabler/icons-react-native';
import { readingText, StudySource } from '@/lib/study';
import type { PendingUpload } from '@/lib/useStudyStudio';
import Button from '@/components/ui/Button';
import { fontFamilies, fontSizes, spacing } from '@/theme';
import { AI, BORDER, FAINT, INK, MUTED } from '@/theme/brand';
import * as haptics from '@/lib/haptics';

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

const attach = (form: FormData, file: LocalFile) =>
  form.append('files', {
    uri: Platform.OS === 'ios' ? file.uri.replace('file://', '') : file.uri,
    name: file.name,
    type: file.type,
  } as any);

const IMAGE_TYPES: Record<string, string> = { png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif' };
const toFile = (asset: ImagePicker.ImagePickerAsset, index: number): LocalFile => {
  // Go by the saved file: `fileName` can still carry the original's extension.
  const extension = asset.uri.split('.').pop()?.toLowerCase() ?? '';
  const type = IMAGE_TYPES[extension];
  return { uri: asset.uri, name: `page-${index + 1}.${type ? extension : 'jpg'}`, type: type ?? 'image/jpeg' };
};

export default function NotesPicker({ chosen, earlier, pending, limits, upload, onDismissPending, onToggle, onRemove, onReview }: Props) {
  /** Photos taken one after another, sent together as one set of notes. */
  const [shots, setShots] = useState<LocalFile[]>([]);
  const [useRange, setUseRange] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [showEarlier, setShowEarlier] = useState(false);

  // Android can close the app while the camera is open; pick the photo back up.
  useEffect(() => {
    ImagePicker.getPendingResultAsync()
      .then((result) => {
        if (result && 'assets' in result && result.assets) setShots(result.assets.map(toFile));
      })
      .catch(() => {});
  }, []);

  const sendPhotos = (files: LocalFile[]) =>
    void upload(files.length === 1 ? 'Photo of notes' : `${files.length} photos of notes`, async () => {
      const form = new FormData();
      form.append('title', `Photo notes, ${new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`);
      files.forEach((file) => attach(form, file));
      return form;
    });

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Camera is off', 'Allow the camera in Settings to take photos of your notes.', [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => void Linking.openSettings() },
        ]);
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: PHOTO_QUALITY });
      if (result.canceled) return;
      setShots((list) => [...list, ...result.assets.map((asset, i) => toFile(asset, list.length + i))]);
    } catch {
      Alert.alert('The camera did not open', 'Try again, or choose photos you already have.');
    }
  };

  const pickPhotos = async () => {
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
      if (result.assets.length > MAX_PHOTOS) return Alert.alert('Too many photos', `Add up to ${MAX_PHOTOS} at a time.`);
      sendPhotos(result.assets.map(toFile));
    } catch {
      Alert.alert('Your photos did not open', 'Try again, or take a new photo.');
    }
  };

  const pickDocuments = async () => {
    if (useRange && from && to && Number(from) > Number(to)) {
      return Alert.alert('Check the pages', 'The first page must come before the last page.');
    }
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: DOCUMENT_TYPES, multiple: true, copyToCacheDirectory: true });
      if (result.canceled) return;
      const tooBig = result.assets.find((asset) => (asset.size ?? 0) > MAX_FILE_MB * MB);
      if (tooBig) return Alert.alert('File too big', `"${tooBig.name}" is over ${MAX_FILE_MB}MB. Try a smaller file.`);
      for (const asset of result.assets) {
        void upload(asset.name, async () => {
          const form = new FormData();
          if (useRange && from) form.append('startPage', from);
          if (useRange && to) form.append('endPage', to);
          attach(form, { uri: asset.uri, name: asset.name, type: asset.mimeType || 'application/octet-stream' });
          return form;
        });
      }
    } catch {
      Alert.alert('Your files did not open', 'Try again, or take a photo instead.');
    }
  };

  const confirmDelete = (source: StudySource) =>
    Alert.alert('Delete these notes?', 'Courses and quizzes you made from them will stay.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onRemove(source._id) },
    ]);

  return (
    <View style={styles.wrap}>
      <View>
        <Text accessibilityRole="header" style={styles.heading}>Your notes</Text>
        <Text style={styles.hint}>Handwritten, typed or both. {limits}</Text>
      </View>

      <View style={styles.sources}>
        <SourceButton label="Camera" icon={<IconCamera size={24} color={AI} />} onPress={takePhoto} />
        <SourceButton label="Photos" icon={<IconPhoto size={24} color={AI} />} onPress={pickPhotos} />
        <SourceButton label="Files" icon={<IconFileUpload size={24} color={AI} />} onPress={pickDocuments} />
      </View>

      {shots.length > 0 && (
        <View style={[styles.row, styles.shots]}>
          <Text style={styles.title}>{shots.length} page{shots.length === 1 ? '' : 's'} taken</Text>
          <View style={styles.shotActions}>
            <Button size="sm" variant="secondary" style={styles.flex} disabled={shots.length >= MAX_PHOTOS} onPress={takePhoto}>Next page</Button>
            <Button
              size="sm"
              variant="ai"
              style={styles.flex}
              onPress={() => {
                sendPhotos(shots);
                setShots([]);
              }}
            >
              Use these
            </Button>
            <RoundButton label="Discard these photos" icon={<IconX size={18} color={MUTED} />} onPress={() => setShots([])} />
          </View>
        </View>
      )}

      <View style={styles.rangeRow}>
        <Text style={styles.rangeLabel}>Read only some pages of a file</Text>
        <Switch accessibilityLabel="Read only some pages of a file" value={useRange} onValueChange={setUseRange} trackColor={{ true: AI }} />
      </View>
      {useRange && (
        <View style={styles.rangeInputs}>
          <TextInput accessibilityLabel="First page" value={from} onChangeText={setFrom} keyboardType="number-pad" placeholder="From" placeholderTextColor={FAINT} style={styles.pageInput} />
          <TextInput accessibilityLabel="Last page" value={to} onChangeText={setTo} keyboardType="number-pad" placeholder="To" placeholderTextColor={FAINT} style={styles.pageInput} />
          <Text style={[styles.hint, styles.flex]}>Set these, then choose your file.</Text>
        </View>
      )}

      {pending.map((item) => (
        <Row
          key={item.id}
          title={item.name}
          detail={item.error ?? (item.progress >= 1 ? 'Checking the file…' : `Sending ${Math.round(item.progress * 100)}%`)}
          state={item.error ? 'failed' : 'busy'}
          progress={item.error ? undefined : item.progress}
        >
          {item.error ? <RoundButton label="Dismiss" icon={<IconX size={18} color={MUTED} />} onPress={() => onDismissPending(item.id)} /> : null}
        </Row>
      ))}
      {chosen.map((source) => (
        <Row
          key={source._id}
          title={source.title}
          detail={readingText(source)}
          state={source.status === 'reading' ? 'busy' : source.status}
          progress={source.status === 'reading' && source.pageCount ? source.pagesDone / source.pageCount : undefined}
        >
          {source.status === 'ready' && (
            <Pressable accessibilityRole="button" onPress={() => onReview(source)} style={styles.textButton}>
              <Text style={styles.link}>Check text</Text>
            </Pressable>
          )}
          <RoundButton
            label={source.status === 'ready' ? `Do not use ${source.title}` : `Delete ${source.title}`}
            icon={<IconX size={18} color={MUTED} />}
            onPress={() => (source.status === 'ready' ? onToggle(source._id) : onRemove(source._id))}
          />
        </Row>
      ))}

      {earlier.length > 0 && (
        <View style={styles.row}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showEarlier }}
            onPress={() => {
              haptics.light();
              setShowEarlier((v) => !v);
            }}
            style={styles.earlierHead}
          >
            <Text style={[styles.title, styles.flex]}>Notes you added before ({earlier.length})</Text>
            <View style={showEarlier && styles.flipped}><IconChevronDown size={20} color={MUTED} /></View>
          </Pressable>
          {showEarlier &&
            earlier.map((source) => (
              <View key={source._id} style={styles.earlierItem}>
                <View style={styles.flex}>
                  <Text style={styles.title} numberOfLines={1}>{source.title}</Text>
                  <Text style={styles.hint}>{source.pageCount} page{source.pageCount === 1 ? '' : 's'}</Text>
                </View>
                <RoundButton label={`Delete ${source.title}`} icon={<IconTrash size={18} color={MUTED} />} onPress={() => confirmDelete(source)} />
                <RoundButton label={`Use ${source.title}`} icon={<IconPlus size={20} color={AI} />} onPress={() => onToggle(source._id)} />
              </View>
            ))}
        </View>
      )}
    </View>
  );
}

function SourceButton({ label, icon, onPress }: { label: string; icon: React.ReactNode; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        haptics.light();
        onPress();
      }}
      style={({ pressed }) => [styles.source, pressed && styles.pressed]}
    >
      {icon}
      <Text style={styles.title}>{label}</Text>
    </Pressable>
  );
}

function RoundButton({ label, icon, onPress }: { label: string; icon: React.ReactNode; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.round, pressed && styles.pressed]}>
      {icon}
    </Pressable>
  );
}

function Row({ title, detail, state, progress, children }: {
  title: string;
  detail: string;
  state: 'busy' | 'ready' | 'failed';
  progress?: number;
  children?: React.ReactNode;
}) {
  return (
    <View style={[styles.row, state === 'failed' && styles.rowFailed]}>
      <View style={styles.rowInner}>
        {state === 'busy' ? <ActivityIndicator color={AI} /> : state === 'ready' ? <IconCircleCheck size={22} color="#10B981" /> : <IconAlertCircle size={22} color="#C93A3F" />}
        <View style={styles.flex}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          <Text style={[styles.hint, state === 'failed' && styles.failedText]}>{detail}</Text>
        </View>
        {children}
      </View>
      {progress !== undefined && (
        <View style={styles.track}><View style={[styles.bar, { width: `${Math.max(3, progress * 100)}%` }]} /></View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  heading: { fontSize: fontSizes.md, fontFamily: fontFamilies.sansBold, color: INK },
  hint: { fontSize: fontSizes.sm, lineHeight: 20, fontFamily: fontFamilies.sans, color: MUTED },
  title: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sansSemiBold, color: INK },
  link: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sansSemiBold, color: AI },
  sources: { flexDirection: 'row', gap: spacing.sm },
  source: {
    flex: 1,
    minHeight: 88,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: BORDER,
    backgroundColor: '#FFFFFF',
  },
  row: { borderRadius: 16, borderWidth: 1.5, borderColor: BORDER, backgroundColor: '#FFFFFF', overflow: 'hidden' },
  rowFailed: { borderColor: '#F3B9BB' },
  failedText: { color: '#C93A3F' },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, paddingLeft: spacing.base, paddingRight: spacing.xs, minHeight: 64 },
  shots: { padding: spacing.base, gap: spacing.md },
  shotActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  round: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  textButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.xs },
  track: { height: 4, backgroundColor: '#F0F0F5' },
  bar: { height: 4, backgroundColor: AI },
  rangeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  rangeLabel: { flex: 1, fontSize: fontSizes.sm, fontFamily: fontFamilies.sansMedium, color: INK },
  rangeInputs: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pageInput: { width: 76, height: 48, borderRadius: 12, borderWidth: 1.5, borderColor: BORDER, paddingHorizontal: spacing.md, fontSize: fontSizes.base, fontFamily: fontFamilies.sans, color: INK, backgroundColor: '#FFFFFF' },
  earlierHead: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: spacing.base },
  flipped: { transform: [{ rotate: '180deg' }] },
  earlierItem: { flexDirection: 'row', alignItems: 'center', paddingLeft: spacing.base, paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: BORDER },
});
