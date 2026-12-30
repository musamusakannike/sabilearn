import React, { useImperativeHandle, useRef } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import WebView from 'react-native-webview';

export interface HtmlFrameHandle {
  send: (message: object) => void;
}

export interface HtmlFrameProps {
  /** A page from assets/, given as require('…html'), or HTML text. */
  page: number | string;
  title: string;
  onMessage?: (message: Record<string, unknown>) => void;
  onLoad?: () => void;
  style?: StyleProp<ViewStyle>;
  ref?: React.Ref<HtmlFrameHandle>;
}

/** A small web page inside a screen: the Python editor, a preview of the student's page, a sound. */
export default function HtmlFrame({ page, title, onMessage, onLoad, style, ref }: HtmlFrameProps) {
  const view = useRef<WebView>(null);
  useImperativeHandle(ref, () => ({ send: (message) => view.current?.postMessage(JSON.stringify(message)) }), []);
  return (
    <WebView
      ref={view}
      accessibilityLabel={title}
      // A bundled page is a number, which the library accepts but does not say in its types.
      source={typeof page === 'string' ? { html: page } : (page as unknown as { uri: string })}
      originWhitelist={['*']}
      onLoadEnd={onLoad}
      onMessage={(event) => {
        try {
          onMessage?.(JSON.parse(event.nativeEvent.data));
        } catch {
          // Not one of ours.
        }
      }}
      setSupportMultipleWindows={false}
      allowsFullscreenVideo
      style={[styles.frame, style]}
    />
  );
}

const styles = StyleSheet.create({ frame: { flex: 1, backgroundColor: 'transparent' } });
