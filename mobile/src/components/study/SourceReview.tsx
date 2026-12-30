import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { color, radius, TOUCH } from '@/theme';
import * as haptics from '@/lib/haptics';
import { errorText, studyApi, type StudyPage, type StudySource } from '@/lib/study';
import Button from '@/components/app/Button';
import Field from '@/components/app/Field';
import Sheet, { useConfirm } from '@/components/app/Sheet';
import { Body, Small, Strong } from '@/components/app/Text';

const KIND: Record<StudyPage['kind'], string> = { typed: 'typed', scanned: 'scanned', handwritten: 'handwritten', mixed: 'typed and handwritten', blank: 'blank' };

/** Shows what was read from the notes, and lets the student correct it. */
export default function SourceReview({ source, onClose }: { source: StudySource; onClose: () => void }) {
  const [pages, setPages] = useState<StudyPage[] | null>(null);
  const [number, setNumber] = useState(0);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [ask, dialog] = useConfirm();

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
      .catch((reason) => active && setMessage(errorText(reason)));
    return () => {
      active = false;
    };
  }, [source._id]);

  const page = pages?.find((item) => item.number === number);
  const changed = Boolean(page) && draft !== page?.text;
  const toCheck = pages?.filter((item) => item.quality !== 'good').length ?? 0;

  const leave = async (then: () => void) => {
    if (!changed || (await ask({ title: 'Leave without saving?', body: `Your changes to page ${number} will be lost.`, yes: 'Leave', no: 'Keep editing', danger: true }))) then();
  };
  const open = (next: StudyPage) =>
    void leave(() => {
      setNumber(next.number);
      setDraft(next.text);
      setMessage('');
    });

  const save = async () => {
    if (!page) return;
    setSaving(true);
    try {
      await studyApi.savePage(source._id, page.number, draft);
      setPages((list) => list && list.map((item) => (item.number === page.number ? { ...item, text: draft, quality: 'good' } : item)));
      setMessage(`Page ${page.number} saved.`);
      haptics.success();
    } catch (reason) {
      setMessage(errorText(reason));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet
      open
      onClose={() => void leave(onClose)}
      title={source.title}
      footer={
        page ? (
          <Button disabled={!changed} busy={saving && 'Saving'} onPress={() => void save()}>
            Save page
          </Button>
        ) : null
      }
    >
      {!pages ? (
        <Body accessibilityLiveRegion="polite">{message || 'Opening your notes'}</Body>
      ) : (
        <View style={styles.body}>
          <Body>
            {toCheck
              ? `${toCheck} page${toCheck === 1 ? ' has' : 's have'} words we were not sure about, marked [unclear]. Fix them for better results.`
              : 'This is what we read. Correct anything that looks wrong.'}
          </Body>
          {pages.length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.pages}>
              {pages.map((item) => {
                const here = item.number === number;
                return (
                  <Pressable
                    key={item.number}
                    accessibilityRole="button"
                    accessibilityState={{ selected: here }}
                    accessibilityLabel={`Page ${item.number}${item.quality === 'good' ? '' : ', needs checking'}`}
                    onPress={() => open(item)}
                    style={[styles.page, here && styles.here]}
                  >
                    <Strong style={here && styles.hereText}>{`${item.number}${item.quality === 'good' ? '' : '?'}`}</Strong>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}
          {page ? <Field label={`Page ${page.number}, ${KIND[page.kind]}`} multiline value={draft} onChangeText={setDraft} placeholder="Nothing was found on this page. You can type it here." style={styles.editor} /> : null}
          {message ? <Small accessibilityLiveRegion="polite">{message}</Small> : null}
        </View>
      )}
      {/* Inside the sheet: iPhones only show a second sheet when the first one holds it. */}
      {dialog}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16 },
  pages: { gap: 8 },
  page: { minWidth: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, borderWidth: 1.5, borderColor: color.ink500, borderRadius: radius.control, backgroundColor: color.card },
  here: { backgroundColor: color.violet, borderColor: color.violet },
  hereText: { color: color.white },
  editor: { minHeight: 260 },
});
