import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { color, GUTTER } from '@/theme';
import { Small } from '@/components/app/Text';

/** One quiet line at the top of a screen while there is no connection. */
export default function OfflineBanner() {
  const [offline, setOffline] = useState(false);
  useEffect(() => NetInfo.addEventListener((state) => setOffline(state.isConnected === false)), []);
  if (!offline) return null;
  return (
    <View accessibilityLiveRegion="polite" style={styles.banner}>
      <Small tone="white">You are offline. Lessons you finish are saved here and sent when you are back online.</Small>
    </View>
  );
}

const styles = StyleSheet.create({ banner: { backgroundColor: color.ink900, paddingHorizontal: GUTTER, paddingVertical: 10 } });
