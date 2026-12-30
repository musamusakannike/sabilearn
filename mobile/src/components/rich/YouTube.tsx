import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { color, radius } from '@/theme';

export default function YouTube({ id }: { id: string; title: string }) {
  const [width, setWidth] = useState(0);
  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={styles.box}>
      {width ? <YoutubePlayer height={Math.round((width * 9) / 16)} width={width} videoId={id} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({ box: { aspectRatio: 16 / 9, overflow: 'hidden', borderRadius: radius.panel, backgroundColor: color.ink900 } });
