import React, { useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { Asset } from 'expo-asset';
import type { HtmlFrameProps } from './HtmlFrame';

/** The same in a browser, where it is an iframe. */
export default function HtmlFrame({ page, title, onMessage, onLoad, style, ref }: HtmlFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  // In a browser a page from assets/ arrives as its address, not as a number.
  const html = typeof page === 'string' && page.trimStart().startsWith('<') ? page : undefined;
  const src = useMemo(() => (html ? undefined : typeof page === 'string' ? page : Asset.fromModule(page).uri), [html, page]);
  useImperativeHandle(ref, () => ({ send: (message) => frame.current?.contentWindow?.postMessage(message, '*') }), []);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.source === frame.current?.contentWindow && event.data && typeof event.data === 'object') onMessage?.(event.data);
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [onMessage]);

  return (
    <View style={[styles.frame, style]}>
      {/* No allow-same-origin: code written by a student must not reach their account. */}
      <iframe ref={frame} title={title} src={src} srcDoc={html} sandbox="allow-scripts allow-modals allow-forms" allowFullScreen onLoad={onLoad} style={{ border: 0, width: '100%', height: '100%' }} />
    </View>
  );
}

const styles = StyleSheet.create({ frame: { flex: 1 } });
