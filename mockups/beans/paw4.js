// 시안 전용 v7: 참고 이미지(일러스트 고양이 손등) 스타일 — 일자 팔 + 끝 둥글 + 발가락 볼록 3개, 진한 같은 계열 외곽선, 납작한 색
import * as THREE from 'three';

const SK = {
  retriever: { fur: '#f2d39b', line: '#c99a55' },                                         // 연한 크림 금색
  shiba:     { fur: '#e8913f', line: '#b0601d', sock: '#fff6ea' },                         // 주황 + 흰 양말
  cheese:    { fur: '#f3a95a', line: '#c3772c', stripe: '#d27d2e' },                       // 치즈 + 한쪽 굵은 줄무늬
};
// 2단 툰 (거의 납작, 아래쪽만 살짝 어둡게)
const grad = (() => { const d = new Uint8Array([205, 255]); const t = new THREE.DataTexture(d, 2, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();

const R = 0.06, TIP = -0.1, BACK = 0.34;
function shape(S) {
  // 옆 윤곽: 끝 반구 → 일자 팔 → 뒤 끝 닫음
  const pts = [];
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI / 2; pts.push(new THREE.Vector2(Math.sin(a) * R, TIP + (1 - Math.cos(a)) * R)); }
  [[-0.0302, R], [-0.0298, R], [-0.0212, R], [-0.0208, R], [-0.0082, R], [-0.0078, R], [0.0008, R], [0.0012, R], [0.0138, R], [0.0142, R], [0.0228, R], [0.0232, R], [0.05, R], [0.1, R], [0.14, R], [0.18, R], [0.22, R], [0.26, R], [0.3, R], [0.33, R * 0.6], [BACK, 0]].forEach(([z, r]) => pts.push(new THREE.Vector2(r, z)));
  const geo = new THREE.LatheGeometry(pts, 48); geo.rotateX(Math.PI / 2);
  const p = geo.attributes.position, col = [];
  const C = k => new THREE.Color(k), fur = C(S.fur), sock = S.sock && C(S.sock), stripe = S.stripe && C(S.stripe);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    y *= 0.72;                                                       // 손등처럼 납작
    // 발가락 볼록 3개: 끝부분 윗면에서 x 방향으로 3갈래 물결
    const near = Math.max(0, Math.min(1, (TIP + 0.06 - z) / 0.06));   // 끝 구간만
    if (near > 0 && y > -0.01) { const t = x / R; z -= 0.016 * near * Math.pow(Math.abs(Math.cos(1.5 * Math.PI * t)), 0.45); } // 둥근 볼록, 사이만 오목 // 위쪽 끝에 발가락 3개
    p.setXYZ(i, x, y, z);
    let c = fur;
    if (sock && z < -0.03) c = sock;
    if (stripe && y > 0 && x > -0.018 && [[-0.03, -0.021], [-0.008, 0.001], [0.014, 0.023]].some(([a, b]) => z > a && z < b)) c = stripe; // 오른쪽에서 들어오는 띠 3줄 (참고 이미지처럼)
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}
function outline(geo, w) { const g = geo.clone(), p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * w, p.getY(i) + n.getY(i) * w, p.getZ(i) + n.getZ(i) * w); return g; }

function paw(h, k) {
  const S = SK[k];
  h.children.forEach(c => c.visible = false);
  const g = new THREE.Group(); h.add(g); g.scale.setScalar(1.05);
  const geo = shape(S);
  const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad }));
  const hull = new THREE.Mesh(outline(geo, 0.0065), new THREE.MeshBasicMaterial({ color: S.line, side: THREE.BackSide }));
  g.add(m, hull); g.rotation.x = 0.12;
}

export function apply(k, close) {
  const G = window.__game; [G.rHand, G.lHand].forEach(h => paw(h, k));
  if (close) { const p = new THREE.Vector3(); G.rHand.getWorldPosition(p);
    G.camera.position.set(p.x + 0.05, p.y + 0.26, p.z + 0.42); G.camera.lookAt(p.x, p.y, p.z + 0.02); G.camera.updateProjectionMatrix(); }
}
