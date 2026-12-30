import React, { useMemo, useState } from 'react';
import { Linking, PixelRatio, View } from 'react-native';
import WebView from 'react-native-webview';
import { color as palette } from '@/theme';
import { KATEX_CSS, TEXT_FONT_CSS } from '@/lib/mathCss';
import { HTML_CSS, type MathHtmlProps } from './mathStyles';

const REPORT = `
var root=document.querySelector('.rich'),last=0;
function report(){var h=Math.ceil(root.getBoundingClientRect().height);if(h!==last){last=h;window.ReactNativeWebView.postMessage(String(h))}}
new ResizeObserver(report).observe(root);document.fonts.ready.then(report);report();true;`;

/** Text with typeset maths. Already drawn by KaTeX here, so the page needs no connection and no script of its own. */
export default function MathHtml({ html, label, size = 17, lineHeight = 1.55, color = palette.ink700, bold, inButton }: MathHtmlProps) {
  // The system text size setting applies to the app's own text by itself, but not inside a web view.
  const scale = Math.min(PixelRatio.getFontScale(), 2);
  const [height, setHeight] = useState(Math.ceil(size * lineHeight * scale));
  const page = useMemo(
    () => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>${KATEX_CSS}${TEXT_FONT_CSS}${HTML_CSS}html,body{margin:0;padding:0;background:transparent;overflow:hidden}
.rich{font:${bold ? 600 : 400} ${size * scale}px/${lineHeight} "Sabi Text",sans-serif;color:${color}}</style></head><body><div class="rich">${html}</div></body></html>`,
    [html, size, lineHeight, color, bold, scale]
  );
  return (
    <View accessible={Boolean(label)} accessibilityLabel={label} pointerEvents={inButton ? 'none' : 'auto'} style={{ height, width: '100%' }}>
      <WebView
        originWhitelist={['*']}
        source={{ html: page }}
        injectedJavaScript={REPORT}
        onMessage={(event) => {
          const next = Number(event.nativeEvent.data);
          if (next > 0) setHeight(next);
        }}
        // Links open outside. The page itself is loaded as about:blank.
        onShouldStartLoadWithRequest={(request) => {
          if (/^https?:/.test(request.url)) {
            void Linking.openURL(request.url);
            return false;
          }
          return true;
        }}
        scrollEnabled={false}
        nestedScrollEnabled
        overScrollMode="never"
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        style={{ flex: 1, backgroundColor: 'transparent' }}
      />
    </View>
  );
}
