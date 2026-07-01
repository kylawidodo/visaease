// Web stub for react-native-webview (native-only). Renders the HTML source inside
// an <iframe srcDoc>, so canvas-based screens like VisaGlobe actually render on web
// for screenshot-based UI verification. Exposes injectJavaScript()/postMessage() via
// ref and fires onLoad/onLoadEnd, so live canvas updates (e.g. globe filter changes
// pushed with injectJavaScript) work on web too. No native impact.
import React from 'react';

export const WebView = React.forwardRef(function WebView(props, ref) {
  const { source, style, onLoad, onLoadEnd, ...rest } = props || {};
  const iframeRef = React.useRef(null);
  const html = source && typeof source === 'object' ? source.html : undefined;
  const uri = source && typeof source === 'object' ? source.uri : undefined;

  React.useImperativeHandle(
    ref,
    () => ({
      injectJavaScript: (js) => {
        try {
          const win = iframeRef.current && iframeRef.current.contentWindow;
          // srcDoc iframes are same-origin, so we can run the injected script in
          // the frame's context (where the canvas defined window.__applyFilter etc).
          if (win) win.eval(js);
        } catch (e) {
          /* ignore */
        }
      },
      postMessage: (msg) => {
        try {
          const win = iframeRef.current && iframeRef.current.contentWindow;
          if (win) win.postMessage(msg, '*');
        } catch (e) {
          /* ignore */
        }
      },
      reload: () => {
        try {
          const el = iframeRef.current;
          if (el) el.src = el.src;
        } catch (e) {
          /* ignore */
        }
      },
    }),
    []
  );

  const flatStyle = Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean)) : style || {};
  const frameStyle = {
    border: 'none',
    width: '100%',
    height: '100%',
    display: 'block',
    backgroundColor: 'transparent',
    ...flatStyle,
  };
  const handleLoad = () => {
    if (onLoad) onLoad({ nativeEvent: {} });
    if (onLoadEnd) onLoadEnd({ nativeEvent: {} });
  };
  if (uri) {
    return <iframe ref={iframeRef} src={uri} style={frameStyle} title="webview" onLoad={handleLoad} />;
  }
  return <iframe ref={iframeRef} srcDoc={html || ''} style={frameStyle} title="webview" onLoad={handleLoad} />;
});

export default WebView;
