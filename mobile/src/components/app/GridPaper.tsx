import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { color } from '@/theme';

/** Exercise-book lines behind a violet block. Fills its parent. */
export default function GridPaper({ step = 40 }: { step?: number }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { width, height } = size;
  let d = '';
  for (let x = step; x < width; x += step) d += `M${x} 0V${height}`;
  for (let y = step; y < height; y += step) d += `M0 ${y}H${width}`;
  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={(event) => setSize(event.nativeEvent.layout)}>
      {d ? (
        <Svg width={width} height={height}>
          <Path d={d} stroke={color.gridOnViolet} strokeWidth={1} />
        </Svg>
      ) : null}
    </View>
  );
}
