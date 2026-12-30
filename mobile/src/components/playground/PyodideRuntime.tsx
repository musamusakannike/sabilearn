import React, { useCallback, useImperativeHandle, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import HtmlFrame, { type HtmlFrameHandle } from '@/components/rich/HtmlFrame';

export interface PyodideRuntimeHandle {
  run: (code: string) => void;
}

interface Props {
  onStatus: (state: string) => void;
  onResult: (result: { stdout: string; stderr: string; ok: boolean }) => void;
  ref?: React.Ref<PyodideRuntimeHandle>;
}

/** Runs Python out of sight. Give it a new key to stop a program that never ends. */
export default function PyodideRuntime({ onStatus, onResult, ref }: Props) {
  const frame = useRef<HtmlFrameHandle>(null);
  const loaded = useRef(false);
  const waiting = useRef<string | null>(null);
  const send = (code: string) => frame.current?.send({ type: 'run', code });

  useImperativeHandle(
    ref,
    () => ({
      run: (code) => {
        if (loaded.current) send(code);
        else waiting.current = code;
      },
    }),
    []
  );

  const receive = useCallback(
    (message: Record<string, unknown>) => {
      if (message.type === 'status') onStatus(String(message.state));
      if (message.type === 'result') onResult({ stdout: String(message.stdout ?? ''), stderr: String(message.stderr ?? ''), ok: Boolean(message.ok) });
    },
    [onResult, onStatus]
  );

  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={styles.hidden}>
      <HtmlFrame
        ref={frame}
        page={require('../../../assets/playground/pyodide-runtime.html')}
        title="Python"
        onMessage={receive}
        onLoad={() => {
          loaded.current = true;
          if (waiting.current !== null) send(waiting.current);
          waiting.current = null;
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({ hidden: { position: 'absolute', width: 1, height: 1, opacity: 0, right: 0, bottom: 0 } });
