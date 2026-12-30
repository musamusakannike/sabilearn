import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { color } from '@/theme';
import HtmlFrame from '@/components/rich/HtmlFrame';
import { MONO } from '@/components/rich/RichText';

const UPDATE_AFTER_MS = 500;
const MAX_LOGS = 100;

/** Runs inside the preview. Passes console output and errors to the screen around it. */
const REPORTER = `(function(){
var send=function(level,parts){var m={type:'preview-console',level:level,message:parts.map(function(p){try{return typeof p==='string'?p:p instanceof Error?String(p):JSON.stringify(p)||String(p)}catch(e){return String(p)}}).join(' ')};
if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify(m));else parent.postMessage(m,'*')};
['log','info','warn','error'].forEach(function(level){var old=console[level];console[level]=function(){send(level,[].slice.call(arguments));old.apply(console,arguments)}});
window.addEventListener('error',function(e){send('error',[e.message])});
window.addEventListener('unhandledrejection',function(e){send('error',[String(e.reason)])});
})()`;

const buildPage = (files: Record<string, string>) => {
  const css = (files['styles.css'] ?? '').replace(/<\/style/gi, '<\\/style');
  const js = (files['script.js'] ?? '').replace(/<\/script/gi, '<\\/script');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>${REPORTER}</script><style>${css}</style></head><body>${files['index.html'] ?? ''}<script>${js}</script></body></html>`;
};

/** `runs` goes up each time the student presses Run, which starts the page again. */
export default function WebPreview({ files, runs }: { files: Record<string, string>; runs: number }) {
  const [settled, setSettled] = useState(files);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(files), UPDATE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [files]);
  const page = buildPage(settled);
  return <Preview key={`${runs}:${page}`} page={page} />;
}

function Preview({ page }: { page: string }) {
  const [logs, setLogs] = useState<{ level: string; message: string }[]>([]);
  const receive = useCallback((message: Record<string, unknown>) => {
    if (message.type !== 'preview-console') return;
    setLogs((list) => [...list, { level: String(message.level), message: String(message.message) }].slice(-MAX_LOGS));
  }, []);
  return (
    <View style={styles.fill}>
      <HtmlFrame page={page} title="Preview of your page" onMessage={receive} style={styles.page} />
      {logs.length ? (
        <ScrollView accessibilityLabel="Console" style={styles.console} contentContainerStyle={styles.lines}>
          {logs.map((log, index) => (
            <Text key={index} selectable style={[styles.line, log.level === 'error' && styles.error]}>
              {log.message}
            </Text>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: color.white },
  page: { flex: 1, backgroundColor: color.white },
  console: { flexGrow: 0, maxHeight: 160, backgroundColor: color.ink900 },
  lines: { paddingHorizontal: 16, paddingVertical: 12 },
  line: { fontFamily: MONO, fontSize: 14, lineHeight: 21, color: color.white },
  error: { color: color.gold },
});
