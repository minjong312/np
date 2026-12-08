// 시안 전용 v6: 팔~손목~발이 하나로 이어진 매끈한 장갑 모양 (공 이어 붙이기 X)
import * as THREE from 'three';

// 털 색: tip = 발끝, cuff = 손목 띠
const SK = {
  retriever: { fur: '#f0cf94', cuff: '#f7e2bb', tip: '#f0cf94' },              // 연한 크림 금색
  shiba:     { fur: '#e58a3c', cuff: '#e58a3c', tip: '#fff4e6' },              // 주황 + 흰 양말
  cheese:    { fur: '#f5a34f', cuff: '#fff2e0', tip: '#f5a34f', stripe: '#d4782a' },
};
const INK = '#1b1410';
const grad = (() => { const d = new Uint8Array([95, 175, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();

// 옆에서 본 윤곽 (z: 앞(-)→뒤(+), r: 반지름). 발끝 둥글 → 발 살짝 넓음 → 손목 살짝 잘록 → 팔은 뒤로 갈수록 조금 굵어짐
const PROFILE = [[-0.122, 0], [-0.119, 0.02], [-0.112, 0.036], [-0.1, 0.05], [-0.084, 0.062], [-0.065, 0.07], [-0.0505, 0.073], [-0.0495, 0.073],
  [-0.03, 0.073], [-0.01, 0.068], [0.009, 0.06], [0.011, 0.059], [0.03, 0.056], [0.05, 0.056], [0.064, 0.057], [0.066, 0.057],
  [0.085, 0.058], [0.0855, 0.058], [0.1, 0.058], [0.1005, 0.058], [0.12, 0.058], [0.1205, 0.058], [0.135, 0.058], [0.1355, 0.058], [0.14, 0.058], [0.17, 0.055], [0.19, 0.047], [0.203, 0.034], [0.21, 0.018], [0.212, 0]]; // 발 넓게 → 손목 살짝 잘록 → 짧은 팔, 끝은 둥글게 닫음

function shape(S) {
  const pts = PROFILE.map(([z, r]) => new THREE.Vector2(r, z));
  const geo = new THREE.LatheGeometry(pts, 40); // y축 둘레 → z축 방향으로 눕힘
  geo.rotateX(Math.PI / 2);
  // 위아래로 살짝 납작하게 (손등 느낌)
  const p = geo.attributes.position, col = [];
  const c = { fur: new THREE.Color(S.fur), cuff: new THREE.Color(S.cuff), tip: new THREE.Color(S.tip), stripe: S.stripe && new THREE.Color(S.stripe) };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const wide = z < 0.01 ? 1.14 : (z < 0.05 ? 1.14 - (z - 0.01) / 0.04 * 0.14 : 1);
    p.setX(i, x * wide); p.setY(i, y * 0.78); // 발은 옆으로 넓게(장갑), 전체는 살짝 납작
    let k = z < -0.05 ? c.tip : (z > 0.01 && z < 0.065 ? c.cuff : c.fur); // 경계에 점을 두 개씩 둬서 색이 또렷하게 끊김
    if (c.stripe && y > -0.01 && ((z > 0.0855 && z < 0.1) || (z > 0.1205 && z < 0.135))) k = c.stripe; // 팔 윗면 줄무늬 2줄
    col.push(k.r, k.g, k.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}
function outline(geo, w) { // 법선 방향으로 부풀린 뒤집힌 껍질 = 굵은 외곽선
  const g = geo.clone(), p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * w, p.getY(i) + n.getY(i) * w, p.getZ(i) + n.getZ(i) * w);
  return g;
}

function paw(h, k) {
  const S = SK[k];
  h.children.forEach(c => c.visible = false);
  const g = new THREE.Group(); h.add(g); g.scale.setScalar(1.12);
  const geo = shape(S);
  const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad }));
  const hull = new THREE.Mesh(outline(geo, 0.0055), new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }));
  m.position.set(0, -0.01, 0.02); hull.position.copy(m.position);
  g.add(m, hull); g.rotation.x = 0.15;
}

export function apply(k, close) {
  const G = window.__game; [G.rHand, G.lHand].forEach(h => paw(h, k));
  if (close) {
    const p = new THREE.Vector3(); G.rHand.getWorldPosition(p);
    G.camera.position.set(p.x + 0.05, p.y + 0.2, p.z + 0.36); G.camera.lookAt(p.x, p.y + 0.01, p.z - 0.03); G.camera.updateProjectionMatrix();
  }
}
