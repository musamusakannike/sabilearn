import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { IconDots } from '@tabler/icons-react-native';
import { color } from '@/theme';
import { timeAgo } from '@/lib/time';
import type { PlaygroundKind, PlaygroundProject } from '@/lib/types';
import { usePlaygroundStore } from '@/store/playground.store';
import Button from '@/components/app/Button';
import Field from '@/components/app/Field';
import IconButton from '@/components/app/IconButton';
import Row from '@/components/app/Row';
import Screen from '@/components/app/Screen';
import { EmptyState, LoadingRows } from '@/components/app/States';
import Tabs from '@/components/app/Tabs';
import { Body, Small } from '@/components/app/Text';
import { NewProjectSheet, ProjectMenu } from '@/components/playground/ProjectSheets';

/** Searching through a handful of projects is slower than reading them. */
const SEARCH_FROM = 8;

export default function CodeScreen() {
  const { projects, hydrated, syncing, lastConflict, hydrate, syncNow, createProject } = usePlaygroundStore();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'all' | PlaygroundKind>('all');
  const [creating, setCreating] = useState(false);
  const [picked, setPicked] = useState<PlaygroundProject | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pulled, setPulled] = useState(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase();
    return projects.filter((project) => (kind === 'all' || project.kind === kind) && project.name.toLowerCase().includes(words));
  }, [projects, query, kind]);

  const open = (project: PlaygroundProject) => router.push({ pathname: '/playground/[id]', params: { id: project.localId } });
  const waiting = projects.some((project) => project.syncState !== 'synced');

  const refresh = async () => {
    setPulled(true);
    await syncNow();
    setPulled(false);
  };

  return (
    <Screen inTabs title="Code" lede="Write web pages and Python on your phone." onRefresh={() => void refresh()} refreshing={pulled}>
      {!hydrated ? (
        <LoadingRows label="Loading your projects" />
      ) : !projects.length ? (
        <EmptyState title="No projects yet" action={<Button onPress={() => setCreating(true)}>New project</Button>}>
          Try out what a lesson taught you, or start something of your own.
        </EmptyState>
      ) : (
        <View style={styles.page}>
          <Button onPress={() => setCreating(true)}>New project</Button>
          {projects.length >= SEARCH_FROM ? <Field label="Search your projects" value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" /> : null}
          <Tabs
            label="Kind of project"
            value={kind}
            onChange={setKind}
            items={[
              { value: 'all', label: 'All' },
              { value: 'web', label: 'Web pages' },
              { value: 'python', label: 'Python' },
            ]}
          />
          {shown.length ? (
            <View style={styles.list}>
              {shown.map((project) => (
                <Row
                  key={project.localId}
                  title={project.name}
                  detail={`${project.kind === 'python' ? 'Python' : 'Web page'}, edited ${timeAgo(project.updatedAt)}${project.syncState === 'synced' ? '' : '. Not in your account yet'}`}
                  opens={false}
                  onPress={() => open(project)}
                  action={
                    <IconButton
                      label={`Options for ${project.name}`}
                      onPress={() => {
                        setPicked(project);
                        setMenuOpen(true);
                      }}
                    >
                      <IconDots size={24} color={color.ink700} />
                    </IconButton>
                  }
                />
              ))}
            </View>
          ) : (
            <Body>No project matches. Try another word or choose All.</Body>
          )}
          {lastConflict ? <Small>A newer copy from your account replaced the one on this phone.</Small> : null}
          {waiting ? (
            <View style={styles.waiting}>
              <Small>Some projects are only on this phone.</Small>
              <Button kind="outline" busy={syncing && 'Saving'} onPress={() => void syncNow()}>
                Save to my account
              </Button>
            </View>
          ) : (
            <Small>Your projects are saved in your account.</Small>
          )}
        </View>
      )}
      <NewProjectSheet
        open={creating}
        onClose={() => setCreating(false)}
        onCreate={async (nextKind, name) => {
          setCreating(false);
          open(await createProject(nextKind, name));
        }}
      />
      <ProjectMenu project={picked} open={menuOpen} onClose={() => setMenuOpen(false)} onCopied={open} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { gap: 18 },
  list: { marginTop: -18 },
  waiting: { gap: 10 },
});
