import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { IconX } from '@tabler/icons-react-native';
import Button from '@/components/ui/Button';
import { errorText, studyApi, StudyPage, StudySource } from '@/lib/study';
import { fontFamilies, fontSizes, spacing } from '@/theme';
import { AI, BORDER, FAINT, INK, MUTED } from '@/theme/brand';
import * as haptics from '@/lib/haptics';

/** Shows what was read from the notes, and lets the student correct it. */
export default function SourceReview({ source, onClose }: { source: StudySource; onClose: () => void }) {
  const [pages, setPages] = useState<StudyPage[] | null>(null);
  const [number, setNumber] = useState(0);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    studyApi
      .source(source._id, true)
      .then((data) => {
        if (!active) return;
        const list = data.pages ?? [];
        const first = list.find((page) => page.quality !== 'good') ?? list[0];
        setPages(list);
        setNumber(first?.number ?? 0);
        setDraft(first?.text ?? '');
      })
      .catch((err) => active && setMessage(errorText(err)));
    return () => {
      active = false;
    };
  }, [source._id]);

  const page = pages?.find((p) => p.number === number);
  const changed = !!page && draft !== page.text;
  const toCheck = pages?.filter((p) => p.quality !== 'good').length ?? 0;

  const leave = (then: () => void) => {
    if (!changed) return then();
    Alert.alert('Leave without saving?', 'Your changes to this page will be lost.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: then },
    ]);
  };

  const save = async () => {
    if (!page) return;
    setSaving(true);
    try {
      await studyApi.savePage(source._id, page.number, draft);
      setPages((list) => list && list.map((p) => (p.number === page.number ? { ...p, text: draft, quality: 'good' } : p)));
      setMessage(`Page ${page.number} saved.`);
      haptics.success();
    } catch (err) {
      setMessage(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible animationType="slide" onRequestClose={() => leave(onClose)}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.screen}>
          <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <View style={styles.header}>
              <Text accessibilityRole="header" style={styles.title} numberOfLines={1}>{source.title}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => leave(onClose)} style={styles.close}>
                <IconX size={22} color={INK} />
              </Pressable>
            </View>
            {!pages ? (
              <View style={styles.centre}>{message ? <Text style={styles.hint}>{message}</Text> : <ActivityIndicator color={AI} />}</View>
            ) : (
              <>
                <Text style={[styles.hint, styles.pad]}>
                  {toCheck
                    ? `${toCheck} page${toCheck === 1 ? ' has' : 's have'} words we were not sure about, marked [unclear]. Fix them for better results.`
                    : 'This is what we read. Correct anything that looks wrong.'}
                </Text>
                <View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.tabs}>
                    {pages.map((p) => (
                      <Pressable
                        key={p.number}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: p.number === number }}
                        accessibilityLabel={`Page ${p.number}${p.quality === 'good' ? '' : ', needs checking'}`}
                        onPress={() =>
                          leave(() => {
                            setNumber(p.number);
                            setDraft(p.text);
                            setMessage('');
                          })
                        }
                        style={[styles.tab, p.number === number && styles.tabOn]}
                      >
                        <Text style={[styles.tabText, p.number === number && styles.tabTextOn]}>{p.number}</Text>
                        {p.quality !== 'good' && <View style={styles.dot} />}
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
                <TextInput
                  accessibilityLabel={`Text of page ${number}`}
                  multiline
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="Nothing was found on this page. You can type it here."
                  placeholderTextColor={FAINT}
                  style={styles.editor}
                />
                <View style={styles.footer}>
                  {message ? <Text accessibilityLiveRegion="polite" style={styles.hint}>{message}</Text> : null}
                  <Button fullWidth variant="ai" loading={saving} disabled={!changed} onPress={save}>Save page</Button>
                </View>
              </>
            )}
          </KeyboardAvoidingView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { flexDirection: 'row', alignItems: 'center', paddingLeft: spacing.xl, paddingRight: spacing.sm, minHeight: 56 },
  title: { flex: 1, fontSize: fontSizes.md, fontFamily: fontFamilies.sansBold, color: INK },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  pad: { paddingHorizontal: spacing.xl },
  hint: { fontSize: fontSizes.sm, lineHeight: 20, fontFamily: fontFamilies.sans, color: MUTED },
  tabs: { gap: spacing.sm, paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  tab: { minWidth: 44, height: 44, borderRadius: 12, borderWidth: 1.5, borderColor: BORDER, alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: AI, borderColor: AI },
  tabText: { fontSize: fontSizes.sm, fontFamily: fontFamilies.sansSemiBold, color: INK },
  tabTextOn: { color: '#FFFFFF' },
  dot: { position: 'absolute', top: 5, right: 5, width: 8, height: 8, borderRadius: 4, backgroundColor: '#E8890C' },
  editor: {
    flex: 1,
    marginHorizontal: spacing.xl,
    padding: spacing.base,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: BORDER,
    fontSize: fontSizes.base,
    lineHeight: 24,
    fontFamily: fontFamilies.sans,
    color: INK,
    textAlignVertical: 'top',
  },
  footer: { padding: spacing.xl, gap: spacing.sm },
});
