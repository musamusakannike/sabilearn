import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { color, font } from '@/theme';
import { initials } from '@/lib/person';

type Person = { name?: string; firstName?: string; lastName?: string; avatar?: string } | null | undefined;

/** The person's photo, or their initials when there is none or it fails to load. */
export default function Avatar({ person, size = 40 }: { person: Person; size?: number }) {
  const [failed, setFailed] = useState<string | null>(null);
  const uri = person?.avatar && person.avatar !== failed ? person.avatar : null;
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
      {uri ? (
        <Image source={{ uri }} contentFit="cover" onError={() => setFailed(uri)} style={{ width: size, height: size }} />
      ) : (
        <Text allowFontScaling={false} style={[styles.letters, { fontSize: Math.max(14, size * 0.36) }]}>
          {initials(person)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: color.ink900 },
  letters: { fontFamily: font.semibold, color: color.white },
});
