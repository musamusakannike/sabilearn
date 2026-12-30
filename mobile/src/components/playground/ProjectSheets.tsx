import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { PlaygroundKind, PlaygroundProject } from '@/lib/types';
import { usePlaygroundStore } from '@/store/playground.store';
import Button from '@/components/app/Button';
import Choice from '@/components/app/Choice';
import Field from '@/components/app/Field';
import Row, { List } from '@/components/app/Row';
import Sheet from '@/components/app/Sheet';
import { Body } from '@/components/app/Text';

const KINDS: { value: PlaygroundKind; label: string; hint: string }[] = [
  { value: 'web', label: 'Web page', hint: 'HTML, CSS and JavaScript, with a preview' },
  { value: 'python', label: 'Python', hint: 'One file, with its output' },
];

export function NewProjectSheet({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (kind: PlaygroundKind, name: string) => void }) {
  const [kind, setKind] = useState<PlaygroundKind>('web');
  const [name, setName] = useState('');
  const create = () => {
    onCreate(kind, name.trim());
    setName('');
  };
  return (
    <Sheet open={open} onClose={onClose} title="New project" footer={<Button onPress={create}>Create project</Button>}>
      <View style={styles.form}>
        <Choice label="What are you making?" stacked value={kind} onChange={setKind} items={KINDS} />
        <Field label="Name (optional)" value={name} onChangeText={setName} maxLength={80} autoComplete="off" returnKeyType="done" onSubmitEditing={create} />
      </View>
    </Sheet>
  );
}

interface ProjectMenuProps {
  /** Kept while the sheet slides away, so its words do not vanish first. */
  project: PlaygroundProject | null;
  open: boolean;
  onClose: () => void;
  onCopied: (copy: PlaygroundProject) => void;
  onDeleted?: () => void;
  /** Runs before a copy is made, so the copy has the latest edits. */
  beforeCopy?: () => Promise<void>;
  /** The open file, and what puts its starting example back. */
  file?: { name: string; startAgain: () => void };
}

type Step = 'menu' | 'rename' | 'delete' | 'again';

/** One sheet that changes, not one sheet after another: iPhones drop a sheet that opens while another is closing. */
export function ProjectMenu({ project, open, onClose, onCopied, onDeleted, beforeCopy, file }: ProjectMenuProps) {
  const { updateProject, duplicateProject, deleteProject, syncNow } = usePlaygroundStore();
  const [step, setStep] = useState<Step>('menu');
  const [name, setName] = useState('');
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setStep('menu');
  }
  if (!project) return null;

  const rename = async () => {
    const next = name.trim();
    if (!next) return;
    onClose();
    if (next === project.name) return;
    await updateProject(project.localId, { name: next });
    void syncNow();
  };
  const copy = async () => {
    onClose();
    await beforeCopy?.();
    const made = await duplicateProject(project.localId);
    if (made) onCopied(made);
  };
  const remove = async () => {
    onClose();
    await deleteProject(project.localId);
    onDeleted?.();
  };
  const back = (
    <Button kind="outline" onPress={() => setStep('menu')}>
      Cancel
    </Button>
  );

  if (step === 'rename') {
    return (
      <Sheet open={open} onClose={onClose} title="Rename project" footer={<Button disabled={!name.trim()} onPress={() => void rename()}>Save name</Button>}>
        <Field label="Name" value={name} onChangeText={setName} maxLength={80} autoFocus autoComplete="off" returnKeyType="done" onSubmitEditing={() => void rename()} />
      </Sheet>
    );
  }
  if (step === 'delete') {
    return (
      <Sheet
        open={open}
        onClose={onClose}
        title={`Delete ${project.name}?`}
        footer={
          <>
            <Button kind="danger" onPress={() => void remove()}>
              Delete project
            </Button>
            {back}
          </>
        }
      >
        <Body>Its code is deleted from this phone and from your account.</Body>
      </Sheet>
    );
  }
  if (step === 'again' && file) {
    return (
      <Sheet
        open={open}
        onClose={onClose}
        title={`Start ${file.name} again?`}
        footer={
          <>
            <Button
              kind="danger"
              onPress={() => {
                onClose();
                file.startAgain();
              }}
            >
              Replace my code
            </Button>
            {back}
          </>
        }
      >
        <Body>Your code in this file is replaced by the starting example.</Body>
      </Sheet>
    );
  }
  return (
    <Sheet open={open} onClose={onClose} title={project.name}>
      <List>
        <Row
          title="Rename"
          opens={false}
          onPress={() => {
            setName(project.name);
            setStep('rename');
          }}
        />
        <Row title="Make a copy" opens={false} onPress={() => void copy()} />
        {file ? <Row title={`Start ${file.name} again`} opens={false} onPress={() => setStep('again')} /> : null}
        <Row title="Delete project" danger opens={false} onPress={() => setStep('delete')} />
      </List>
    </Sheet>
  );
}

const styles = StyleSheet.create({ form: { gap: 22 } });
