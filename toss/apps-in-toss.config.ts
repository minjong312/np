import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'coffemachine', // 앱인토스 콘솔에 등록한 앱 이름과 같아야 업로드됨
  permissions: [],
  navigationBar: { transparentBackground: true, withTitle: false, theme: 'dark' },
  webView: { bounces: false, pullToRefreshEnabled: false, overScrollMode: 'never', allowsBackForwardNavigationGestures: false },
  webBundleDir: 'dist',
});
