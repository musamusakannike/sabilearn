import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { color, font } from '@/theme';

/** "Learn" sits on a scrap of gold paper. */
export default function Wordmark({ size = 26 }: { size?: number }) {
  const text = [styles.text, { fontSize: size, lineHeight: size * 1.25 }];
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="SabiLearn" style={styles.row}>
      <Text allowFontScaling={false} style={text}>
        Sabi
      </Text>
      <View style={{ paddingHorizontal: size * 0.12 }}>
        <View style={styles.scrap} />
        <Text allowFontScaling={false} style={text}>
          Learn
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignSelf: 'flex-start' },
  text: { fontFamily: font.headlineHeavy, letterSpacing: -0.9, color: color.ink900 },
  scrap: { position: 'absolute', top: '10%', bottom: '4%', left: 0, right: 0, backgroundColor: color.gold, transform: [{ rotate: '-1.5deg' }] },
});
