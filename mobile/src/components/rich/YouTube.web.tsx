import React from 'react';
import { StyleSheet, View } from 'react-native';
import { color, radius } from '@/theme';

export default function YouTube({ id, title }: { id: string; title: string }) {
  return (
    <View style={styles.box}>
      <iframe title={title} src={`https://www.youtube-nocookie.com/embed/${id}`} allow="encrypted-media; picture-in-picture" allowFullScreen loading="lazy" style={{ border: 0, width: '100%', height: '100%' }} />
    </View>
  );
}

const styles = StyleSheet.create({ box: { aspectRatio: 16 / 9, overflow: 'hidden', borderRadius: radius.panel, backgroundColor: color.ink900 } });
