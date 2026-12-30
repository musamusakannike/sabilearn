import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconArrowDown, IconArrowLeft, IconArrowRight, IconArrowUp, IconDots, IconPlayerPlayFilled, IconPlayerStopFilled } from '@tabler/icons-react-native';
import { color, GUTTER, TOUCH } from '@/theme';
import type { Direction } from '@/lib/codeTyping';
import * as haptics from '@/lib/haptics';
import { defaultFiles, fileLabel, PYTHON_FILES, WEB_FILES } from '@/lib/playgroundTemplates';
import type { PlaygroundProject } from '@/lib/types';
import { usePlaygroundStore } from '@/store/playground.store';
import Button from '@/components/app/Button';
import IconButton from '@/components/app/IconButton';
import Screen, { BackButton, goBack } from '@/components/app/Screen';
import { LoadingRows } from '@/components/app/States';
import Tabs from '@/components/app/Tabs';
import { Small, Subheading } from '@/components/app/Text';
import CodeArea, { type CodeAreaHandle } from '@/components/playground/CodeArea';
import { ProjectMenu } from '@/components/playground/ProjectSheets';
import PyodideRuntime, { type PyodideRuntimeHandle } from '@/components/playground/PyodideRuntime';
import PythonConsole, { type PythonOutput } from '@/components/playground/PythonConsole';
import WebPreview from '@/components/playground/WebPreview';
import { useProjectFiles } from '@/components/playground/useProjectFiles';

const STATUS: Record<string, string> = { loading: 'Loading Python', running: 'Running' };
/** From this width the code and its result sit side by side. */
const SIDE_BY_SIDE = 900;
const RESULT = 'result';

export default function ProjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { projects, hydrated, syncing, hydrate } = usePlaygroundStore();
  const project = projects.find((item) => item.localId === id);

  useEffect(() => {
    if (!hydrated) void hydrate();
  }, [hydrate, hydrated]);

  if (project) return <Workspace key={id} project={project} />;
  // The project may only be in the account, so wait for that before saying it is missing.
  if (!hydrated || syncing) {
    return (
      <Screen back="/playground">
        <LoadingRows label="Opening your project" />
      </Screen>
    );
  }
  return (
    <Screen back="/playground" title="This project is not here" lede="It was deleted, or it was made on another device and not saved to your account.">
      <Button onPress={() => goBack('/playground')}>See your projects</Button>
    </Screen>
  );
}

function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () => setOpen(true));
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return open;
}

function Workspace({ project }: { project: PlaygroundProject }) {
  const insets = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= SIDE_BY_SIDE;
  const { files, version, unsaved, change, replace, save } = useProjectFiles(project);
  const isPython = project.kind === 'python';
  const names: readonly string[] = isPython ? PYTHON_FILES : WEB_FILES;

  const [file, setFile] = useState(names[0]);
  const [view, setView] = useState<'code' | 'result'>('code');
  const [runs, setRuns] = useState(0);
  const [output, setOutput] = useState<PythonOutput | null>(null);
  const [status, setStatus] = useState('');
  const [running, setRunning] = useState(false);
  /** A new Python each time one is stopped. */
  const [python, setPython] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const runtime = useRef<PyodideRuntimeHandle>(null);
  const code = useRef<CodeAreaHandle>(null);
  const typing = useKeyboardOpen() && view === 'code' && !menuOpen;

  const run = () => {
    haptics.medium();
    Keyboard.dismiss();
    setView('result');
    if (!isPython) return setRuns((count) => count + 1);
    setRunning(true);
    setOutput(null);
    setStatus('Running');
    runtime.current?.run(files['main.py'] ?? '');
  };
  const stop = () => {
    setPython((count) => count + 1);
    setRunning(false);
    setStatus('Stopped');
  };
  const onStatus = useCallback((state: string) => setStatus(STATUS[state] ?? ''), []);
  const onResult = useCallback(({ ok, ...result }: PythonOutput & { ok: boolean }) => {
    setRunning(false);
    setOutput(result);
    setStatus(ok ? 'Finished' : 'Stopped by an error');
  }, []);

  const saved = unsaved ? 'Saving' : project.syncState === 'synced' ? 'Saved' : 'Saved on this phone';
  const files_ = names.map((name) => ({ value: name, label: fileLabel(name) }));
  const runButton = running ? (
    <Button kind="ink" style={styles.run} icon={<IconPlayerStopFilled size={18} color={color.white} />} onPress={stop}>
      Stop
    </Button>
  ) : (
    <Button style={styles.run} icon={<IconPlayerPlayFilled size={18} color={color.ink900} />} onPress={run}>
      Run
    </Button>
  );

  return (
    <View collapsable={false} style={[styles.page, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView behavior="padding" enabled={Platform.OS !== 'web'} style={styles.fill}>
        {/* Gives its room to the code while the keyboard is up. Run is on the bar above the keyboard then. */}
        {!typing ? (
          <View style={styles.bar}>
            <BackButton to="/playground" />
            <View style={styles.name}>
              <Subheading aria-level={1} numberOfLines={1}>
                {project.name}
              </Subheading>
              <Small numberOfLines={1}>{saved}</Small>
            </View>
            <IconButton label="Project options" onPress={() => setMenuOpen(true)}>
              <IconDots size={24} color={color.ink900} />
            </IconButton>
            {runButton}
          </View>
        ) : null}
        <View style={styles.tabs}>
          <Tabs
            label="Files"
            value={view === RESULT && !wide ? RESULT : file}
            onChange={(next) => {
              if (next === RESULT) {
                Keyboard.dismiss();
                return setView('result');
              }
              setFile(next);
              setView('code');
            }}
            items={wide ? files_ : [...files_, { value: RESULT, label: isPython ? 'Output' : 'Preview' }]}
          />
        </View>
        <View style={styles.panes}>
          <View style={[styles.fill, !wide && view === 'result' && styles.hidden]}>
            <CodeArea key={`${file}:${version}`} ref={code} file={file} initial={files[file] ?? ''} onChange={(value) => change(file, value)} />
          </View>
          {wide || view === 'result' ? (
            <View style={[styles.fill, wide && styles.beside]}>{isPython ? <PythonConsole output={output} status={status} /> : <WebPreview files={files} runs={runs} />}</View>
          ) : null}
        </View>
        {typing ? (
          <View style={styles.keys}>
            <Move to="left" code={code} />
            <Move to="right" code={code} />
            <Move to="up" code={code} />
            <Move to="down" code={code} />
            <View style={styles.fill} />
            {runButton}
            <Button kind="outline" style={styles.run} label="Hide the keyboard" onPress={() => Keyboard.dismiss()}>
              Done
            </Button>
          </View>
        ) : (
          <View style={{ height: insets.bottom }} />
        )}
      </KeyboardAvoidingView>
      {isPython ? <PyodideRuntime key={python} ref={runtime} onStatus={onStatus} onResult={onResult} /> : null}
      <ProjectMenu
        project={project}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        beforeCopy={save}
        onCopied={(copy) => router.replace({ pathname: '/playground/[id]', params: { id: copy.localId } })}
        onDeleted={() => goBack('/playground')}
        file={{ name: file, startAgain: () => replace(file, defaultFiles(project.kind)[file] ?? '') }}
      />
    </View>
  );
}

const ARROWS = { left: IconArrowLeft, right: IconArrowRight, up: IconArrowUp, down: IconArrowDown };

function Move({ to, code }: { to: Direction; code: React.RefObject<CodeAreaHandle | null> }) {
  const Icon = ARROWS[to];
  return (
    <IconButton label={`Move the cursor ${to}`} onPress={() => code.current?.move(to)} style={styles.move}>
      <Icon size={22} color={color.ink900} />
    </IconButton>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.page },
  fill: { flex: 1, minWidth: 0 },
  hidden: { display: 'none' },
  bar: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 2, paddingLeft: 8, paddingRight: 12 },
  name: { flex: 1, minWidth: 0 },
  run: { minHeight: TOUCH, paddingHorizontal: 14, gap: 6 },
  tabs: { paddingHorizontal: GUTTER },
  panes: { flex: 1, flexDirection: 'row' },
  beside: { borderLeftWidth: 1, borderLeftColor: color.line },
  keys: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6, borderTopWidth: 1, borderTopColor: color.line, backgroundColor: color.page },
  move: { width: 40 },
});
