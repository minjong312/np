// 시안 전용: 게임 장면의 두 손을 동물 손으로 바꿔 보기 (헤드리스 캡처용, 게임 코드에는 안 들어감)
import * as THREE from 'three';

const SKINS = {
  retriever: { fur: '#d29a52', tip: '#e6b877', toes: true, feather: '#e6b877' },        // 골든 리트리버: 금빛 + 아래 깃털 털
  shiba:     { fur: '#d9853b', tip: '#f6eadb', toes: true, sock: true },                  // 시바: 주황 + 흰 양말
  blackcat:  { fur: '#2b2b30', tip: '#3a3a41', toes: true, pad: '#f2a7b5' },              // 까만 고양이
  whitecat:  { fur: '#f3f1ec', tip: '#ffffff', toes: true, pad: '#f2a7b5' },              // 하얀 고양이
  cheese:    { fur: '#eb9640', tip: '#f7c784', toes: true, stripe: '#c8701f', pad: '#f2a7b5' }, // 치즈냥이: 주황 줄무늬
  tabby:     { fur: '#8d8a84', tip: '#b9b5ad', toes: true, stripe: '#4f4c48', pad: '#f2a7b5' }, // 고등어
  penguin:   { flipper: true, fur: '#23262c', belly: '#f4f2ee' },                          // 펭귄: 날개
};

const LINE = new THREE.LineBasicMaterial({ color: '#111' });
const part = (g, geo, color, x, y, z, s = [1, 1, 1], r = [0, 0, 0]) => {
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true }));
  m.position.set(x, y, z); m.scale.set(...s); m.rotation.set(...r);
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), LINE));
  g.add(m); return m;
};

function dress(h, k) {
  const S = SKINS[k];
  h.children.forEach(c => c.visible = false);
  const g = new THREE.Group(); h.add(g);
  if (S.flipper) { // 펭귄: 납작한 날개 (위 검정, 아래 흰색)
    part(g, new THREE.BoxGeometry(0.1, 0.03, 0.42), S.fur, 0, 0, 0.08, [1, 1, 1], [0, 0, 0]);
    part(g, new THREE.BoxGeometry(0.08, 0.012, 0.36), S.belly, 0, -0.02, 0.09);
    part(g, new THREE.IcosahedronGeometry(0.05, 0), S.fur, 0, 0, -0.13, [1, 0.3, 1.2]);
    return;
  }
  // 팔: 8각 원기둥 털 소매 + 손목 털 뭉치
  part(g, new THREE.CylinderGeometry(0.042, 0.046, 0.26, 8), S.fur, 0, -0.025, 0.17, [1, 1, 1], [Math.PI / 2, 0, 0]);
  part(g, new THREE.IcosahedronGeometry(0.05, 1), S.sock ? S.tip : S.fur, 0, -0.012, 0.05, [1.05, 0.9, 0.75]);
  // 발: 둥근 발 + 큼직한 발가락 4개 (위에서 보이게)
  part(g, new THREE.IcosahedronGeometry(0.058, 1), S.sock ? S.tip : S.fur, 0, 0, -0.025, [1.1, 0.68, 1.05]);
  [[-0.04, -0.07], [-0.014, -0.084], [0.014, -0.084], [0.04, -0.07]].forEach(([x, z]) =>
    part(g, new THREE.IcosahedronGeometry(0.021, 1), S.tip, x, 0.014, z, [1, 0.8, 1]));
  if (S.pad) [[-0.04, -0.084], [-0.014, -0.1], [0.014, -0.1], [0.04, -0.084]].forEach(([x, z]) =>
    part(g, new THREE.IcosahedronGeometry(0.01, 1), S.pad, x, -0.004, z)); // 발끝에 살짝 보이는 젤리
  if (S.stripe) [0.1, 0.16, 0.22, 0.28].forEach(z => part(g, new THREE.CylinderGeometry(0.0455, 0.0465, 0.018, 8), S.stripe, 0, -0.025, z, [1, 1, 1], [Math.PI / 2, 0, 0])); // 팔을 두르는 띠
  if (S.feather) [0.09, 0.15, 0.21].forEach(z => part(g, new THREE.IcosahedronGeometry(0.03, 0), S.feather, 0, -0.07, z, [1.2, 0.8, 1.4]));
}

export function apply(k, close) {
  const G = window.__game; [G.rHand, G.lHand].forEach(h => dress(h, k));
  if (close) { // 상점 미리보기용: 오른손 가까이
    const p = new THREE.Vector3(); G.rHand.getWorldPosition(p);
    G.camera.position.set(p.x + 0.06, p.y + 0.2, p.z + 0.34); G.camera.lookAt(p.x, p.y, p.z - 0.04);
    G.camera.updateProjectionMatrix(); G.camera.__lock = true;
  }
}
