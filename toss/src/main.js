// 토스 인앱 연결: 가로 고정 · 기록 저장소 · 뒤로가기 · 나갈 때 확인창
import { User, Screen, Storage, graniteEvent, closeView, loadFullScreenAd, showFullScreenAd } from '@apps-in-toss/web-framework';

const KEYS = ['aaJangin.best60', 'aaJangin.bestLap', 'aaJangin.best3', 'aaJangin.mute', 'aaJangin.hand', 'aaJangin.beans', 'aaJangin.owned', 'aaJangin.led', 'aaJangin.adDay', 'aaJangin.mission', 'aaJangin.pid', 'aaJangin.practice'];
const safe = async (fn) => { try { return await fn(); } catch (e) { return undefined; } };

// 1) 가로 고정
safe(() => Screen.setOrientation({ type: 'landscape' }));

// 2) 기록: 토스 저장소 → localStorage로 먼저 채우고, 저장할 때마다 토스 저장소에도 씀 (재접속해도 유지)
for (const k of KEYS) {
  const v = await safe(() => Storage.getItem(k));
  if (v != null) try { localStorage.setItem(k, v); } catch (e) {}
}
const origSet = Storage.setItem && localStorage.setItem.bind(localStorage);
if (origSet) localStorage.setItem = (k, v) => { origSet(k, v); if (KEYS.includes(k)) safe(() => Storage.setItem(k, String(v))); };

// 2.2) 사용자 식별: 토스 사용자 식별키(앱마다 다른 익명 값)를 한 번 더 섞어 랭킹 번호로 씀 → 기기를 바꿔도 같은 사람. 키 원본은 서버에 안 보냄
//      2초 안에 못 받으면 저장된 번호로 그냥 시작
const userKey = await Promise.race([safe(() => User.getAnonymousKey()), new Promise(r => setTimeout(r, 2000))]);
if (userKey?.hash) await safe(async () => {
  const b = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('aa-jangin:' + userKey.hash))).slice(0, 16);
  b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
  const id = [...b].map(x => x.toString(16).padStart(2, '0')).join('').replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5');
  if (localStorage.getItem('aaJangin.pid') !== id) localStorage.setItem('aaJangin.pid', id);
});

// 2.5) 보상형 광고: 콘솔에서 만든 광고 그룹 ID를 넣으면 버튼이 나타남 (비어 있으면 광고 버튼 숨김)
const AD_REWARD_ID = '';
if (AD_REWARD_ID && loadFullScreenAd?.isSupported?.() && showFullScreenAd?.isSupported?.()) {
  let ready = false;
  const preload = () => { ready = false; safe(() => loadFullScreenAd({ options: { adGroupId: AD_REWARD_ID }, onEvent: e => { if (e.type === 'loaded') ready = true; }, onError: () => {} })); };
  preload();
  window.__rewardAd = () => new Promise(res => {
    if (!ready) { preload(); res(false); return; }
    let earned = false;
    try { showFullScreenAd({ options: { adGroupId: AD_REWARD_ID },
      onEvent: e => { if (e.type === 'userEarnedReward') earned = true;
        if (e.type === 'dismissed' || e.type === 'failedToShow') { preload(); res(earned); } },
      onError: () => { preload(); res(false); } }); } catch (e) { res(false); }
  });
}

// 3) 나갈 때 확인창
const ov = document.createElement('div');
ov.className = 'ov hidden'; ov.id = 'ovExit';
ov.innerHTML = '<h2>게임을 종료할까요?</h2><div class="row"><button class="btn btn-primary" id="exitNo">계속하기</button><button class="btn btn-secondary" id="exitYes">종료</button></div>';
document.body.appendChild(ov);
const showExit = (on) => ov.classList.toggle('hidden', !on);
ov.querySelector('#exitNo').onclick = () => showExit(false);
ov.querySelector('#exitYes').onclick = () => { showExit(false); safe(() => Screen.setOrientation({ type: 'portrait' })); safe(() => (Screen.close ?? closeView)()); };

// 4) 안드로이드 뒤로가기: 확인창 닫기 > 설명 닫기 > 게임 중이면 일시 정지 켜기/끄기 > 메뉴면 종료 확인
safe(() => graniteEvent.addEventListener('backEvent', { onEvent: () => {
  const g = window.__game, help = document.getElementById('ovHelp');
  if (!ov.classList.contains('hidden')) showExit(false);
  else if (help && !help.classList.contains('hidden')) document.getElementById('helpClose').click();
  else if (!document.getElementById('ovShop').classList.contains('hidden')) document.getElementById('shopClose').click();
  else if (!document.getElementById('ovRank').classList.contains('hidden')) document.getElementById('rankClose').click();
  else if (g && g.phase === 'play') g.pauseGame(!g.paused);
  else showExit(true);
} }));

await import('./game.js');
