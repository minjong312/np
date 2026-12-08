// 시안 전용 v4: 툰 동물 손 (헤드리스 캡처용, 게임 코드에는 안 들어감)
// A = 툰 발(굵은 외곽선 + 툰 셰이딩 + 큰 장갑 발 + 들린 발끝 젤리), B = A + 손목이 동물 얼굴
import * as THREE from 'three';

const SK = {
  retriever: { fur: '#e2ac63', top: '#e2ac63', toe: '#f0c88a', inner: '#f3d6a8', ear: '#c98a3f', nose: '#3a2418', tuft: '#f0c88a', floppy: true },
  shiba:     { fur: '#e58a3c', top: '#e58a3c', toe: '#fff6ea', inner: '#fff6ea', ear: '#e58a3c', earIn: '#fff6ea', nose: '#2b1a12', cheek: '#fff6ea' },
  cheese:    { fur: '#f5a34f', top: '#f5a34f', toe: '#fff2e0', inner: '#fff2e0', ear: '#f5a34f', earIn: '#f7b9c4', nose: '#e98a9a', stripe: '#d4782a', whisker: true },
};
const PAD = '#f49fb0', INK = '#1b1410';

// 툰 그라데이션 (3단)
const grad = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
const hullMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

// 공 하나 + 굵은 외곽선(뒤집은 껍질)
function ball(g, r, color, x, y, z, s = [1, 1, 1], line = 0.006) {
  const geo = new THREE.SphereGeometry(r, 28, 20);
  const m = new THREE.Mesh(geo, toon(color)); m.position.set(x, y, z); m.scale.set(...s); g.add(m);
  if (line) { const h = new THREE.Mesh(new THREE.SphereGeometry(r + line, 28, 20), hullMat); h.position.copy(m.position); h.scale.copy(m.scale); g.add(h); }
  return m;
}

function paw(h, k, face) {
  const S = SK[k];
  h.children.forEach(c => c.visible = false);
  const g = new THREE.Group(); h.add(g); g.scale.setScalar(1.15);
  // 팔: 화면 아래로 사라지는 굵고 짧은 원뿔 (떠 있는 소시지 X)
  ball(g, 0.06, S.fur, 0, -0.03, 0.15, [1, 0.95, 1.9]);
  // 손목 털 뭉치 (B안이면 동물 얼굴)
  const cuff = ball(g, 0.064, face ? S.fur : S.toe, 0, -0.004, 0.05, [1.12, 0.98, 0.9]);
  if (S.tuft && !face) [-0.05, 0, 0.05].forEach(x => ball(g, 0.022, S.tuft, x, 0.03, 0.075, [1, 0.7, 1.3], 0.004));
  // 장갑 같은 큰 발
  ball(g, 0.07, S.top, 0, 0.004, -0.04, [1.12, 0.74, 1.0]);
  // 발가락 3개 (밝은 색, 통통)
  [-0.034, 0, 0.034].forEach((x, i) => ball(g, 0.03, S.toe, x, 0.008 + (i === 1 ? 0.004 : 0), -0.095 + (i === 1 ? -0.006 : 0), [1, 0.8, 1], 0.005));
  // 들린 발끝 아래 분홍 젤리 (뒤에서도 보이게 발가락 끝 아래쪽에)
  [-0.034, 0, 0.034].forEach((x, i) => ball(g, 0.012, PAD, x, -0.012, -0.12 + (i === 1 ? -0.006 : 0), [1.1, 0.7, 1], 0.003));
  // 치즈냥: 발등 줄무늬 3개
  if (S.stripe) [-0.026, 0, 0.026].forEach(x => ball(g, 0.008, S.stripe, x, 0.054, -0.03, [1, 0.35, 3.2], 0));
  // 시바: 발등 흰 양말 경계 대신 발가락만 흰색 (이미 toe), 팔 아래 흰 털
  if (k === 'shiba') ball(g, 0.05, S.inner, 0, -0.06, 0.12, [1, 0.5, 1.6], 0);
  // 발끝을 살짝 들어 올림
  g.rotation.x = 0.22;

  if (!face) return;
  // B안: 손목 털 뭉치 = 동물 얼굴 (위쪽, 카메라 쪽을 봄)
  const f = new THREE.Group(); f.position.copy(cuff.position); g.add(f);
  const up = 0.055, back = 0.022; // 얼굴은 털 뭉치 위-뒤쪽 면
  [-1, 1].forEach(sx => {
    if (S.floppy) ball(f, 0.03, S.ear, sx * 0.07, 0.01, 0.0, [0.6, 1.3, 0.9], 0.005);      // 늘어진 귀 (리트리버)
    else { // 세운 귀
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.05, 4), toon(S.ear)); ear.position.set(sx * 0.042, up + 0.012, -0.012); ear.rotation.set(-0.5, Math.PI / 4, sx * -0.25); f.add(ear);
      const eh = new THREE.Mesh(new THREE.ConeGeometry(0.031, 0.058, 4), hullMat); eh.position.copy(ear.position); eh.rotation.copy(ear.rotation); f.add(eh);
      if (S.earIn) { const ei = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.03, 4), toon(S.earIn)); ei.position.set(sx * 0.042, up + 0.008, -0.002); ei.rotation.copy(ear.rotation); f.add(ei); }
    }
    ball(f, 0.0085, INK, sx * 0.026, up - 0.004, back + 0.012, [1, 1.15, 1], 0);              // 점 눈
    ball(f, 0.003, '#ffffff', sx * 0.026 + 0.003, up + 0.0, back + 0.02, [1, 1, 1], 0);       // 눈 하이라이트
    if (S.cheek) ball(f, 0.016, S.cheek, sx * 0.03, up - 0.022, back + 0.01, [1.2, 0.8, 0.6], 0);
    else ball(f, 0.011, '#f6a3b3', sx * 0.04, up - 0.02, back + 0.012, [1.2, 0.7, 0.5], 0);   // 볼 터치
  });
  ball(f, 0.022, S.inner, 0, up - 0.022, back + 0.022, [1.2, 0.8, 0.7], 0);                      // 입 주변
  ball(f, 0.008, S.nose, 0, up - 0.012, back + 0.04, [1.3, 0.9, 1], 0);                            // 코
}

// 스티커: 팔 위에 붙은 평평한 동물 얼굴 (흰 테두리 다이컷)
function stickerTex(k) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const S = SK[k], cx = 128, cy = 138;
  const ears = (fill, white) => {
    if (k === 'retriever') { // 늘어진 귀
      [-1, 1].forEach(sx => { x.beginPath(); x.ellipse(cx + sx * 74, cy + 6, 26, 46, sx * 0.35, 0, 7); x.fillStyle = white ? '#fff' : S.ear; x.fill(); if (!white) { x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); } });
    } else {
      [-1, 1].forEach(sx => { x.beginPath(); x.moveTo(cx + sx * 30, cy - 50); x.lineTo(cx + sx * 76, cy - 96); x.lineTo(cx + sx * 80, cy - 26); x.closePath();
        x.fillStyle = white ? '#fff' : S.ear; x.fill(); if (!white) { x.lineWidth = 5; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke();
          x.beginPath(); x.moveTo(cx + sx * 44, cy - 50); x.lineTo(cx + sx * 70, cy - 78); x.lineTo(cx + sx * 70, cy - 40); x.closePath(); x.fillStyle = S.earIn || '#f7b9c4'; x.fill(); } });
    }
  };
  const face = white => { x.beginPath(); x.ellipse(cx, cy, 72, 62, 0, 0, 7); x.fillStyle = white ? '#fff' : S.fur; x.fill(); if (!white) { x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); } };
  // 흰 테두리 (다이컷): 크게 그린 흰 모양
  x.save(); x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 8; x.shadowOffsetY = 3;
  x.translate(cx, cy); x.scale(1.16, 1.16); x.translate(-cx, -cy); ears(null, true); face(true); x.restore();
  ears(); face();
  if (S.stripe) [-22, 0, 22].forEach(dx => { x.beginPath(); x.moveTo(cx + dx, cy - 60); x.lineTo(cx + dx * 0.8, cy - 38); x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = S.stripe; x.stroke(); });
  if (k !== 'cheese') { x.beginPath(); x.ellipse(cx, cy + 22, 40, 28, 0, 0, 7); x.fillStyle = S.inner; x.fill(); }      // 입 주변
  if (k === 'shiba') [-1, 1].forEach(sx => { x.beginPath(); x.ellipse(cx + sx * 34, cy - 30, 12, 7, 0, 0, 7); x.fillStyle = S.inner; x.fill(); }); // 시바 눈썹 점
  [-1, 1].forEach(sx => {
    x.beginPath(); x.ellipse(cx + sx * 30, cy - 6, 9, 11, 0, 0, 7); x.fillStyle = INK; x.fill();                          // 눈
    x.beginPath(); x.arc(cx + sx * 30 + 3, cy - 10, 3, 0, 7); x.fillStyle = '#fff'; x.fill();
    x.beginPath(); x.ellipse(cx + sx * 48, cy + 16, 13, 8, 0, 0, 7); x.fillStyle = 'rgba(244,140,160,.75)'; x.fill();     // 볼
    if (S.whisker) [-6, 6].forEach(dy => { x.beginPath(); x.moveTo(cx + sx * 56, cy + 22 + dy); x.lineTo(cx + sx * 84, cy + 18 + dy * 2); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); });
  });
  x.beginPath(); x.ellipse(cx, cy + 12, 10, 7, 0, 0, 7); x.fillStyle = S.nose; x.fill();                                    // 코
  x.beginPath(); x.moveTo(cx - 12, cy + 24); x.quadraticCurveTo(cx - 6, cy + 32, cx, cy + 22); x.quadraticCurveTo(cx + 6, cy + 32, cx + 12, cy + 24); x.lineWidth = 3.5; x.strokeStyle = INK; x.stroke(); // ω 입
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function sticker(h, k) {
  const g = h.children[h.children.length - 1]; // paw()가 만든 그룹
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.075), new THREE.MeshBasicMaterial({ map: stickerTex(k), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  m.position.set(0.012, 0.062, 0.062); m.rotation.set(-Math.PI / 2 + 0.55, 0, 0.2); // 팔 윗면에 살짝 비스듬히
  g.add(m);
}

export function apply(k, face, close) {
  const G = window.__game; [G.rHand, G.lHand].forEach(h => { paw(h, k, false); if (face) sticker(h, k); });
  if (close) {
    const p = new THREE.Vector3(); G.rHand.getWorldPosition(p);
    G.camera.position.set(p.x + 0.05, p.y + 0.2, p.z + 0.36); G.camera.lookAt(p.x, p.y + 0.01, p.z - 0.03); G.camera.updateProjectionMatrix();
  }
}
