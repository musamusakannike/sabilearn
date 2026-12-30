import React from 'react';
import { StyleSheet, View } from 'react-native';
import { font } from '@/theme';
import { Body, Price, Title } from './Text';

/** The result of a test or quiz: what happened, the number, and what it means. */
export default function Score({ title, name, percent, children, actions }: { title: string; name: string; percent: number; children: string; actions: React.ReactNode }) {
  return (
    <View>
      <Title>{title}</Title>
      <Body style={styles.name}>{name}</Body>
      <Price allowFontScaling={false} style={styles.score}>
        {percent}%
      </Price>
      <Body tone="strong">{children}</Body>
      <View style={styles.actions}>{actions}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  name: { marginTop: 6 },
  score: { marginTop: 22, marginBottom: 6, fontFamily: font.headlineHeavy, fontSize: 72, lineHeight: 80 },
  actions: { marginTop: 24, gap: 12 },
});
