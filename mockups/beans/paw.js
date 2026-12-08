// 시안 전용: 게임 장면의 두 손을 동물 손으로 바꿔 보기 (헤드리스 캡처용, 게임 코드에는 안 들어감)
import * as THREE from 'three';

const SKINS = {
  retriever: { fur: '#dba35c', tip: '#e9bd7f', cuff: '#efcc94', line: '#a8702e' },        // 골든 리트리버: 금빛 + 아래 깃털 털
  shiba:     { fur: '#e0893e', tip: '#f8eedf', line: '#c9b69c', sock: true },                  // 시바: 주황 + 흰 양말
  blackcat:  { fur: '#2e2e34', tip: '#3a3a41', line: '#15151a', pad: '#f2a7b5' },              // 까만 고양이
  whitecat:  { fur: '#f6f4ef', tip: '#ffffff', line: '#c9c3b8', pad: '#f2a7b5' },              // 하얀 고양이
  cheese:    { fur: '#f2a14e', tip: '#f7c784', line: '#b8641c', stripe: '#d07a26', cuff: '#fff4e2', pad: '#f2a7b5' }, // 치즈냥이: 주황 줄무늬
  tabby:     { fur: '#9a968f', tip: '#b9b5ad', line: '#4f4c48', stripe: '#55524d', pad: '#f2a7b5' }, // 고등어
  penguin:   { flipper: true, fur: '#23262c', belly: '#f4f2ee' },                          // 펭귄: 날개
};

const LINE = new THREE.LineBasicMaterial({ color: '#111' });
const part = (g, geo, color, x, y, z, s = [1, 1, 1], r = [0, 0, 0], soft = false) => {
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: !soft }));
  m.position.set(x, y, z); m.scale.set(...s); m.rotation.set(...r);
  if (!soft) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), LINE));
  g.add(m); return m;
};

function dress(h, k) {
  const S = SKINS[k];
  h.children.forEach(c => c.visible = false);
  const g = new THREE.Group(); h.add(g);
  if (S.flipper) { // 펭귄: 납작한 날개 (위 검정, 아래 흰색)
    g.scale.setScalar(1.25);
    part(g, new THREE.SphereGeometry(0.075, 24, 16), S.fur, 0, 0, 0.0, [1.0, 0.42, 1.9], [0, 0, 0], true);     // 통통한 날개
    part(g, new THREE.SphereGeometry(0.066, 24, 16), S.belly, 0, -0.012, 0.0, [0.95, 0.34, 1.75], [0, 0, 0], true); // 아래 흰 배
    return;
  }
  // v3: 만화 같은 털 발 — 매끈한 털, 짧은 팔, 큰 털 뭉치 소매, 발등 홈 2줄(발가락 3개)
  g.scale.setScalar(1.2);
  const SP = (r) => new THREE.SphereGeometry(r, 24, 16);
  const soft = (geo, c, x, y, z, sc, rot) => part(g, geo, c, x, y, z, sc, rot, true);
  soft(new THREE.CapsuleGeometry(0.05, 0.08, 8, 16), S.fur, 0, -0.02, 0.13, [1, 1, 1], [Math.PI / 2, 0, 0]);   // 짧은 팔
  soft(SP(0.068), S.sock ? S.tip : (S.cuff || S.fur), 0, -0.006, 0.05, [1.1, 0.95, 0.75]);                      // 털 뭉치 소매
  soft(SP(0.07), S.sock ? S.tip : S.fur, 0, 0, -0.035, [1.08, 0.7, 1.05]);                                        // 둥근 발
  [-0.026, 0, 0.026].forEach(x => soft(SP(0.026), S.sock ? S.tip : S.fur, x, 0.004, -0.088, [1, 0.75, 1]));      // 발가락 볼록 3개
  [-0.013, 0.013].forEach(x => soft(new THREE.CapsuleGeometry(0.0032, 0.03, 4, 8), S.line, x, 0.038, -0.083, [1, 0.5, 1], [Math.PI / 2 - 0.5, 0, 0])); // 발가락 사이 홈 (묻힘)
  if (S.pad) soft(SP(0.016), S.pad, 0, -0.03, -0.1, [1.6, 0.6, 1]);                                               // 발끝 아래 살짝 보이는 젤리
  if (S.stripe) [0.11, 0.15, 0.19].forEach(z => soft(new THREE.CylinderGeometry(0.0505, 0.0505, 0.014, 24), S.stripe, 0, -0.02, z, [1, 1, 1], [Math.PI / 2, 0, 0])); // 팔 줄무늬 띠
}

export function apply(k, close) {
  const G = window.__game; [G.rHand, G.lHand].forEach(h => dress(h, k));
  if (close) { // 상점 미리보기용: 오른손 가까이
    const p = new THREE.Vector3(); G.rHand.getWorldPosition(p);
    G.camera.position.set(p.x + 0.07, p.y + 0.22, p.z + 0.38); G.camera.lookAt(p.x, p.y, p.z - 0.04);
    G.camera.updateProjectionMatrix(); G.camera.__lock = true;
  }
}
