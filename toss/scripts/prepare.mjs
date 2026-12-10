// 웹 버전 ../index.html → 토스용 index.html + src/game.js 생성 (게임 코드는 한 곳에서만 고침)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
let html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const cut = (re, what) => { if (!re.test(html)) throw new Error('못 찾음: ' + what); html = html.replace(re, ''); };
cut(/<meta name="apple-mobile-web-app-capable"[^>]*>\n/, 'apple meta');
cut(/<meta name="mobile-web-app-capable"[^>]*>\n/, 'mobile meta');
cut(/<meta name="apple-mobile-web-app-status-bar-style"[^>]*>\n/, 'status meta');
cut(/<meta name="apple-mobile-web-app-title"[^>]*>\n/, 'title meta');
cut(/<link rel="manifest"[^>]*>\n/, 'manifest');
cut(/<link rel="apple-touch-icon"[^>]*>\n/, 'icon');
cut(/<script type="importmap">[\s\S]*?<\/script>\n?/, 'importmap');
const m = html.match(/<script type="module">([\s\S]*?)<\/script>/);
if (!m) throw new Error('못 찾음: 게임 스크립트');
writeFileSync(new URL('../src/game.js', import.meta.url), '// 자동 생성 (scripts/prepare.mjs) — 고치지 말고 ../index.html을 고치세요\n' + m[1]);
html = html.replace(m[0], '<script type="module" src="/src/main.js"></script>');
// 토스 표시는 맨 앞에서 (CSS가 바로 적용되게)
html = html.replace('<script>', '<script>document.documentElement.classList.add(\'toss\');</script>\n<script>');
writeFileSync(new URL('../index.html', import.meta.url), html);
// 배경 음악: public/에 두면 vite가 그대로 dist로 복사
mkdirSync(new URL('../public/', import.meta.url), { recursive: true });
copyFileSync(new URL('../../bgm.m4a', import.meta.url), new URL('../public/bgm.m4a', import.meta.url));
console.log('prepare: index.html, src/game.js 생성');
