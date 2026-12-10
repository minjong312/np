// 웹 공개판 만들기: ../index.html → web/dist (GitHub Pages의 gh-pages 브랜치 내용, MS 스토어 PWA용)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const at = p => fileURLToPath(new URL(p, import.meta.url));
rmSync(at('dist'), { recursive: true, force: true }); mkdirSync(at('dist'));
let html = readFileSync(at('../index.html'), 'utf8');
const swap = (a, b) => { if (!html.includes(a)) throw new Error('못 찾음: ' + a); html = html.replace(a, () => b); };
swap('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js', './three.module.min.js'); // 외부 서버 없이 열리게
swap('</head>', '<meta name="description" content="1분 안에 아이스 아메리카노를 만드는 카페 게임">\n<script>if (\'serviceWorker\' in navigator) navigator.serviceWorker.register(\'sw.js\');</script>\n</head>');
writeFileSync(at('dist/index.html'), html);
copyFileSync(at('../toss/node_modules/three/build/three.module.min.js'), at('dist/three.module.min.js'));
copyFileSync(at('../bgm.m4a'), at('dist/bgm.m4a'));
copyFileSync(at('privacy.html'), at('dist/privacy.html'));
copyFileSync(at('manifest.json'), at('dist/manifest.json'));
for (const s of [180, 192, 512]) execFileSync('sips', ['-z', s, s, at('../toss/store/icon-600.png'), '--out', at(`dist/icon-${s}.png`)].map(String), { stdio: 'ignore' });
const files = ['index.html', 'three.module.min.js', 'bgm.m4a', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'privacy.html'];
const h = createHash('sha256'); for (const f of files) h.update(readFileSync(at('dist/' + f)));
writeFileSync(at('dist/sw.js'), readFileSync(at('sw.js'), 'utf8').replace('__VER__', h.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(['./', ...files])));
writeFileSync(at('dist/.nojekyll'), '');
console.log('web/dist 완성');
