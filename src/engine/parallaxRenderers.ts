import type { WeatherMode } from '../store/gameStore';
import type { LoadedLayerBundle, ProcessedSpriteCanvas } from './layerAssetLoader';
import {
  BUILDING_DEFAULT_GLOWS,
  PlacedBuilding,
  PlacedForegroundItem,
  PlacedStreetProp,
  ZonePortalPlacement,
  ZoneScrollLayout,
} from './parallaxWorld.data';
import {
  MAHAVIRA_ANCHOR_POSITIONS,
  MAHAVIRA_EFFIGY_POSITIONS,
  MahaviraBossVisualState,
} from '../scenes/zoneMahaviraHall';

export interface LightSource2D {
  x: number;
  y: number;
  radius: number;
  color: 'warm' | 'red' | 'white' | 'green';
  intensity: number;
}

const GLOW_RGBA: Record<LightSource2D['color'], [string, string]> = {
  warm: ['rgba(255, 198, 108, ', 'rgba(220, 118, 42, '],
  red: ['rgba(255, 88, 68, ', 'rgba(178, 28, 22, '],
  white: ['rgba(228, 240, 238, ', 'rgba(130, 174, 176, '],
  green: ['rgba(94, 242, 166, ', 'rgba(28, 134, 88, '],
};

// ── Layer 0: Dynamic 4-State Sky, Ink Clouds & Pale Crescent Moon (0.06×) ──
export function drawLayer0Sky(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  horizonY: number,
  cameraX: number,
  mouseOffsetX: number,
  mouseOffsetY: number,
  weather: WeatherMode,
  isSpiritVision: boolean,
  time: number
) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 40);
  if (isSpiritVision) {
    skyGrad.addColorStop(0, '#0f0306');
    skyGrad.addColorStop(0.52, '#2a090e');
    skyGrad.addColorStop(1, '#431116');
  } else if (weather === 'sunny') {
    skyGrad.addColorStop(0, '#1f2b30');
    skyGrad.addColorStop(0.55, '#3b4a4e');
    skyGrad.addColorStop(1, '#586769');
  } else if (weather === 'ash') {
    skyGrad.addColorStop(0, '#0e0b0d');
    skyGrad.addColorStop(0.55, '#21191d');
    skyGrad.addColorStop(1, '#322629');
  } else {
    // Subdued Jiangnan cyan-slate night rain
    skyGrad.addColorStop(0, '#071118');
    skyGrad.addColorStop(0.52, '#132430');
    skyGrad.addColorStop(1, '#203642');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, horizonY + 45);

  // Pale crescent moon / blood moon (0.06× parallax)
  const moonX = w * 0.72 - cameraX * 0.03 + mouseOffsetX * 0.12;
  const moonY = h * 0.16 + mouseOffsetY * 0.12;
  const moonR = Math.max(22, Math.min(38, w * 0.025));

  const halo = ctx.createRadialGradient(moonX, moonY, moonR * 0.2, moonX, moonY, moonR * 4.8);
  if (isSpiritVision) {
    halo.addColorStop(0, 'rgba(230, 68, 56, 0.55)');
    halo.addColorStop(0.4, 'rgba(150, 24, 28, 0.22)');
    halo.addColorStop(1, 'rgba(80, 10, 14, 0)');
  } else {
    halo.addColorStop(0, weather === 'sunny' ? 'rgba(240, 244, 232, 0.42)' : 'rgba(195, 224, 230, 0.36)');
    halo.addColorStop(0.45, 'rgba(120, 165, 180, 0.12)');
    halo.addColorStop(1, 'rgba(20, 40, 52, 0)');
  }
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR * 4.8, 0, Math.PI * 2);
  ctx.fill();

  // Moon disc with crescent shadow
  ctx.save();
  ctx.fillStyle = isSpiritVision ? '#f27868' : weather === 'sunny' ? '#eef2e4' : '#d8e9ec';
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = isSpiritVision ? '#1e060a' : weather === 'sunny' ? '#2c3a3e' : '#0d1b24';
  ctx.beginPath();
  ctx.arc(moonX - moonR * 0.34, moonY - moonR * 0.16, moonR * 0.88, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Drifting ink cloud bands (0.06×)
  const cloudDrift = (cameraX * 0.06 + time * 8) % (w + 600);
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 380 - cloudDrift) % (w + 600) + (w + 600)) % (w + 600) - 300 + mouseOffsetX * 0.18;
    const cy = h * (0.1 + (i % 3) * 0.11) + Math.sin(time * 0.25 + i) * 6 + mouseOffsetY * 0.15;
    const rw = 240 + (i % 3) * 110;
    const rh = 34 + (i % 2) * 20;
    const cg = ctx.createRadialGradient(cx, cy, 10, cx, cy, rw);
    if (isSpiritVision) {
      cg.addColorStop(0, 'rgba(98, 22, 26, 0.28)');
      cg.addColorStop(1, 'rgba(24, 5, 8, 0)');
    } else if (weather === 'sunny') {
      cg.addColorStop(0, 'rgba(182, 198, 196, 0.18)');
      cg.addColorStop(1, 'rgba(60, 74, 78, 0)');
    } else {
      cg.addColorStop(0, 'rgba(66, 98, 114, 0.22)');
      cg.addColorStop(1, 'rgba(12, 24, 34, 0)');
    }
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ── Layer 1: Far Mountains & Ancient Pagoda Ink Scroll (0.22×) ──
export function drawLayer1Mountains(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  horizonY: number,
  cameraX: number,
  mouseOffsetX: number,
  mouseOffsetY: number,
  mountains: ProcessedSpriteCanvas | null,
  weather: WeatherMode,
  isSpiritVision: boolean
) {
  const scrollX = cameraX * 0.22 - mouseOffsetX * 0.32;
  const baseY = horizonY + 12 + mouseOffsetY * 0.22;

  if (mountains) {
    const targetH = Math.max(h * 0.56, horizonY * 0.88);
    const scale = targetH / mountains.height;
    const tileW = Math.max(200, Math.round(mountains.width * scale));
    const drawY = baseY - targetH + 14;
    const startTile = Math.floor(scrollX / tileW) - 1;
    const endTile = Math.ceil((scrollX + w) / tileW) + 1;

    ctx.save();
    ctx.globalAlpha = isSpiritVision ? 0.84 : weather === 'sunny' ? 0.92 : 0.88;
    for (let t = startTile; t <= endTile; t++) {
      const dx = t * tileW - scrollX;
      const mirror = Math.abs(t) % 2 === 1;
      ctx.save();
      if (mirror) {
        ctx.translate(dx + tileW, drawY);
        ctx.scale(-1, 1);
        ctx.drawImage(mountains.canvas, 0, 0, tileW, targetH);
      } else {
        ctx.drawImage(mountains.canvas, dx, drawY, tileW, targetH);
      }
      ctx.restore();
    }
    ctx.restore();
  } else {
    // Graceful ink mountain silhouette while 8K image decodes
    ctx.fillStyle = isSpiritVision ? '#240b0e' : '#16252f';
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    for (let sx = 0; sx <= w + 40; sx += 40) {
      const wx = sx + scrollX;
      const ridge =
        Math.sin(wx * 0.0028) * 65 + Math.sin(wx * 0.0075 + 1.2) * 32 + Math.cos(wx * 0.0014) * 42;
      ctx.lineTo(sx, baseY - 120 - ridge);
    }
    ctx.lineTo(w, baseY);
    ctx.closePath();
    ctx.fill();
  }

  // Soft distance mist blending mountain base into mid-ground roofs
  const mist = ctx.createLinearGradient(0, baseY - h * 0.24, 0, baseY + 18);
  if (isSpiritVision) {
    mist.addColorStop(0, 'rgba(42, 10, 14, 0)');
    mist.addColorStop(1, 'rgba(38, 10, 14, 0.72)');
  } else if (weather === 'sunny') {
    mist.addColorStop(0, 'rgba(92, 106, 108, 0)');
    mist.addColorStop(1, 'rgba(72, 86, 90, 0.56)');
  } else {
    mist.addColorStop(0, 'rgba(26, 44, 54, 0)');
    mist.addColorStop(1, 'rgba(20, 36, 46, 0.74)');
  }
  ctx.fillStyle = mist;
  ctx.fillRect(0, baseY - h * 0.24, w, h * 0.24 + 22);
}

// ── Layer 2: Mid-Distance Jiangnan Horse-Head Roofline Silhouette (0.48×) ──
export function drawLayer2MidRoofs(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  horizonY: number,
  cameraX: number,
  mouseOffsetX: number,
  mouseOffsetY: number,
  isSpiritVision: boolean,
  time: number
) {
  const scrollX = cameraX * 0.48 - mouseOffsetX * 0.58;
  const baseY = horizonY + 10 + mouseOffsetY * 0.45;
  const unitW = 280;
  const startIdx = Math.floor(scrollX / unitW) - 1;
  const endIdx = Math.ceil((scrollX + w) / unitW) + 1;

  ctx.save();
  for (let i = startIdx; i <= endIdx; i++) {
    const x = i * unitW - scrollX;
    const seed = Math.abs((i * 73856093) ^ 19349663);
    const roofH = 92 + (seed % 68);
    const col = isSpiritVision ? '#1c090d' : '#111c24';
    const ridgeCol = isSpiritVision ? '#2c1116' : '#1b2c36';

    // Main distant roof block + Huizhou stepped gable (马头墙)
    ctx.fillStyle = col;
    ctx.fillRect(x + 12, baseY - roofH, unitW - 24, roofH + 14);
    ctx.fillStyle = ridgeCol;
    // Left & right stepped horse-head caps
    ctx.fillRect(x + 4, baseY - roofH - 22, 26, roofH + 22);
    ctx.fillRect(x + 28, baseY - roofH - 12, 18, 18);
    ctx.fillRect(x + unitW - 32, baseY - roofH - 26, 26, roofH + 26);
    ctx.fillRect(x + unitW - 48, baseY - roofH - 14, 18, 18);

    // Sweeping dark eaves
    ctx.beginPath();
    ctx.moveTo(x - 6, baseY - roofH + 8);
    ctx.quadraticCurveTo(x + unitW * 0.5, baseY - roofH - 18, x + unitW + 6, baseY - roofH + 8);
    ctx.lineTo(x + unitW - 6, baseY - roofH + 20);
    ctx.lineTo(x + 6, baseY - roofH + 20);
    ctx.closePath();
    ctx.fill();

    // Distant glimmering window or red/white lantern dot
    if (seed % 3 !== 0) {
      const lx = x + unitW * (0.3 + (seed % 4) * 0.12);
      const ly = baseY - roofH * 0.45;
      const pulse = 0.55 + 0.35 * Math.sin(time * 2.1 + i);
      const isRed = isSpiritVision || seed % 2 === 0;
      const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 20);
      g.addColorStop(0, isRed ? `rgba(255, 118, 86, ${0.72 * pulse})` : `rgba(218, 232, 230, ${0.58 * pulse})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, 20, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Light cyan/crimson veil separating mid-ground roofs from Layer 3 crisp 8K storefronts
  const veil = ctx.createLinearGradient(0, baseY - h * 0.28, 0, baseY + 8);
  veil.addColorStop(0, 'rgba(0,0,0,0)');
  veil.addColorStop(1, isSpiritVision ? 'rgba(28, 7, 10, 0.52)' : 'rgba(13, 24, 32, 0.46)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, baseY - h * 0.28, w, h * 0.28 + 12);
  ctx.restore();
}

// ── Layer 3A: Perspective Wet Blue-Stone Road with Shimmering Lantern Reflections ──
export function drawPerspectiveFlagstoneRoad(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  horizonY: number,
  cameraX: number,
  roadStyle: ZoneScrollLayout['roadStyle'],
  weather: WeatherMode,
  isSpiritVision: boolean,
  lights: LightSource2D[],
  time: number
) {
  const roadH = h - horizonY;
  const grad = ctx.createLinearGradient(0, horizonY, 0, h);
  if (isSpiritVision) {
    grad.addColorStop(0, '#16090c');
    grad.addColorStop(0.45, '#1d0d11');
    grad.addColorStop(1, '#0e0507');
  } else if (roadStyle === 'dirt_mist') {
    grad.addColorStop(0, '#171c1b');
    grad.addColorStop(0.5, '#1d2220');
    grad.addColorStop(1, '#101413');
  } else if (roadStyle === 'temple_stone') {
    grad.addColorStop(0, '#221c19');
    grad.addColorStop(0.45, '#2b2420');
    grad.addColorStop(1, '#16110e');
  } else if (roadStyle === 'canal') {
    grad.addColorStop(0, '#121f26');
    grad.addColorStop(0.48, '#172830');
    grad.addColorStop(1, '#0b151b');
  } else {
    grad.addColorStop(0, '#141f26');
    grad.addColorStop(0.48, '#1b2931');
    grad.addColorStop(1, '#0d151b');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, horizonY, w, roadH);

  // Subtle curb stone strip directly under buildings
  ctx.fillStyle = isSpiritVision ? '#2a1216' : '#26353d';
  ctx.fillRect(0, horizonY - 2, w, 6);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.fillRect(0, horizonY + 4, w, 4);

  // Trapezoidal perspective horizontal stone seams (closer together near horizon, wider toward viewer)
  ctx.save();
  const rows = 9;
  const centerX = w * 0.5;
  for (let r = 1; r <= rows; r++) {
    const t = Math.pow(r / rows, 1.55);
    const y = horizonY + 8 + t * (roadH - 8);
    ctx.strokeStyle = isSpiritVision ? 'rgba(72, 24, 28, 0.34)' : 'rgba(6, 12, 16, 0.42)';
    ctx.lineWidth = 1 + t * 1.3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();

    // Wet specular highlight edge along flagstone lip
    if (weather === 'rain') {
      ctx.strokeStyle = isSpiritVision ? 'rgba(196, 72, 66, 0.12)' : 'rgba(138, 186, 204, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y + 1.5);
      ctx.lineTo(w, y + 1.5);
      ctx.stroke();
    }

    // Staggered vertical stone joints fanning slightly with perspective
    const prevT = Math.pow((r - 1) / rows, 1.55);
    const prevY = horizonY + 8 + prevT * (roadH - 8);
    const spacing = 86 + t * 110;
    const offset = ((r % 2) * spacing * 0.5) - ((cameraX * (0.94 + t * 0.14)) % spacing);
    ctx.strokeStyle = 'rgba(5, 10, 14, 0.36)';
    ctx.lineWidth = 1 + t * 0.8;
    for (let sx = offset - spacing; sx < w + spacing; sx += spacing) {
      const fanTop = sx + (sx - centerX) * 0.04;
      const fanBot = sx + (sx - centerX) * 0.12;
      ctx.beginPath();
      ctx.moveTo(fanTop, prevY);
      ctx.lineTo(fanBot, y);
      ctx.stroke();
    }
  }

  // Wet puddle reflections from building lanterns & doors
  const wetStrength = weather === 'rain' ? 0.28 : weather === 'ash' ? 0.12 : 0.16;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < lights.length; i++) {
    const l = lights[i];
    if (l.x < -140 || l.x > w + 140) continue;
    const reflTop = horizonY + 12;
    const reflH = Math.min(roadH * 0.78, l.radius * 1.45);
    const shimmer = 0.86 + 0.14 * Math.sin(time * 3.4 + i * 1.7);
    const rg = ctx.createLinearGradient(l.x, reflTop, l.x, reflTop + reflH);
    const [c0] = GLOW_RGBA[l.color];
    rg.addColorStop(0, `${c0}${(wetStrength * l.intensity * shimmer).toFixed(3)})`);
    rg.addColorStop(0.5, `${c0}${(wetStrength * 0.42 * l.intensity * shimmer).toFixed(3)})`);
    rg.addColorStop(1, `${c0}0)`);
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(l.x, reflTop + reflH * 0.46, l.radius * 0.34, reflH * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle canal water strip near very bottom in canal zones (paper shop / pier)
  if (roadStyle === 'canal') {
    const canalTop = h - Math.max(24, roadH * 0.15);
    const cg = ctx.createLinearGradient(0, canalTop, 0, h);
    cg.addColorStop(0, isSpiritVision ? 'rgba(32, 6, 10, 0.78)' : 'rgba(8, 22, 30, 0.75)');
    cg.addColorStop(1, isSpiritVision ? 'rgba(18, 3, 6, 0.96)' : 'rgba(5, 14, 20, 0.95)');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = cg;
    ctx.fillRect(0, canalTop, w, h - canalTop);
    ctx.strokeStyle = isSpiritVision ? 'rgba(220, 96, 86, 0.25)' : 'rgba(130, 198, 208, 0.24)';
    ctx.lineWidth = 1.5;
    for (let rx = -((cameraX * 1.05) % 140); rx < w + 140; rx += 140) {
      const ry = canalTop + 8 + ((Math.abs(Math.floor(rx)) % 3) * 6);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 48 + Math.sin(time * 2 + rx) * 10, ry);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ── Layer 3B: 8K Building Stickers + Grounded AO + Procedural Dark-Folklore Secondary Architecture ──
function drawProceduralFolkloreBuilding(
  ctx: CanvasRenderingContext2D,
  b: PlacedBuilding,
  sx: number,
  horizonY: number,
  targetH: number,
  isSpiritVision: boolean,
  ironGateOpen: boolean,
  time: number,
  outLights: LightSource2D[]
) {
  const kind = b.proceduralKind;
  ctx.save();
  ctx.translate(sx, horizonY + (b.sinkPx ?? 0));

  const addGlow = (lx: number, ly: number, radius: number, color: LightSource2D['color'], intensity = 0.75) => {
    outLights.push({ x: sx + lx, y: horizonY + ly, radius, color, intensity });
  };

  if (kind === 'archway') {
    const bw = targetH * 1.15;
    // Tall timber & bluestone memorial archway ("极乐灵佛")
    ctx.fillStyle = '#1b1613';
    [-0.36, -0.17, 0.17, 0.36].forEach((f) => {
      ctx.fillRect(bw * f - 11, -targetH * 0.88, 22, targetH * 0.88);
      ctx.fillStyle = '#332d29';
      ctx.fillRect(bw * f - 17, -28, 34, 28);
      ctx.fillStyle = '#1b1613';
    });
    // Crossbeams & sweeping tiled eaves
    ctx.fillStyle = '#2b1815';
    ctx.fillRect(-bw * 0.44, -targetH * 0.76, bw * 0.88, 28);
    ctx.fillRect(-bw * 0.32, -targetH * 0.92, bw * 0.64, 24);
    ctx.fillStyle = '#161b20';
    // Main roof + side roofs
    const drawRoof = (rx: number, ry: number, rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(rx - rw * 0.56, ry);
      ctx.quadraticCurveTo(rx, ry - rh, rx + rw * 0.56, ry);
      ctx.lineTo(rx + rw * 0.46, ry + 14);
      ctx.lineTo(rx - rw * 0.46, ry + 14);
      ctx.closePath();
      ctx.fill();
    };
    drawRoof(0, -targetH * 0.94, bw * 0.72, 34);
    drawRoof(-bw * 0.32, -targetH * 0.76, bw * 0.36, 22);
    drawRoof(bw * 0.32, -targetH * 0.76, bw * 0.36, 22);
    // Plaque
    ctx.fillStyle = '#1a110c';
    ctx.strokeStyle = '#c89e5c';
    ctx.lineWidth = 2.5;
    ctx.fillRect(-74, -targetH * 0.88, 148, 38);
    ctx.strokeRect(-74, -targetH * 0.88, 148, 38);
    ctx.fillStyle = isSpiritVision ? '#ff6256' : '#ecc982';
    ctx.font = 'bold 22px "Noto Serif SC", KaiTi, serif';
    ctx.textAlign = 'center';
    ctx.fillText(isSpiritVision ? '只入不出' : '极乐灵佛', 0, -targetH * 0.88 + 27);
    addGlow(-bw * 0.25, -targetH * 0.62, 74, 'red', 0.8);
    addGlow(bw * 0.25, -targetH * 0.62, 74, 'red', 0.8);
  } else if (kind === 'brick_alley') {
    const bw = targetH * 0.56;
    // Deep recessed dark-brick alley entrance with wet normal-relief wall inside
    ctx.fillStyle = '#090d11';
    ctx.fillRect(-bw * 0.5, -targetH * 0.92, bw, targetH * 0.92);
    // Flanking grey brick walls
    ctx.fillStyle = '#252d32';
    ctx.fillRect(-bw * 0.5, -targetH * 0.92, bw * 0.22, targetH * 0.92);
    ctx.fillRect(bw * 0.28, -targetH * 0.92, bw * 0.22, targetH * 0.92);
    // Overhead brick arch & wet relief slab inside
    ctx.fillStyle = '#192026';
    ctx.fillRect(-bw * 0.5, -targetH * 0.94, bw, targetH * 0.16);
    ctx.fillStyle = isSpiritVision ? '#2f1418' : '#1b2226';
    ctx.fillRect(-bw * 0.24, -targetH * 0.68, bw * 0.48, targetH * 0.52);
    ctx.strokeStyle = isSpiritVision ? 'rgba(220,66,58,0.65)' : 'rgba(186,154,104,0.32)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-bw * 0.24, -targetH * 0.68, bw * 0.48, targetH * 0.52);
    ctx.fillStyle = isSpiritVision ? '#ff7c6e' : '#bfa783';
    ctx.font = 'bold 14px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText(isSpiritVision ? '名册暗墙' : '夹道暗巷', 0, -targetH * 0.82);
    addGlow(0, -targetH * 0.46, 68, isSpiritVision ? 'red' : 'warm', 0.65);
  } else if (kind === 'opera_stage') {
    const bw = targetH * 1.18;
    // Antique elevated wooden opera stage with red pillars & silk curtains
    ctx.fillStyle = '#252220';
    ctx.fillRect(-bw * 0.48, -targetH * 0.22, bw * 0.96, targetH * 0.22);
    ctx.fillStyle = '#140c0c';
    ctx.fillRect(-bw * 0.44, -targetH * 0.78, bw * 0.88, targetH * 0.56);
    // Crimson lacquer columns
    ctx.fillStyle = '#5c1e1a';
    [-0.42, -0.18, 0.18, 0.42].forEach((f) => {
      ctx.fillRect(bw * f - 8, -targetH * 0.82, 16, targetH * 0.6);
    });
    // Draped red silk banner & drum
    ctx.fillStyle = '#6f1d1b';
    ctx.fillRect(-bw * 0.42, -targetH * 0.78, bw * 0.84, 24);
    ctx.fillStyle = '#3d1d17';
    ctx.beginPath();
    ctx.arc(0, -targetH * 0.34, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d6b174';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Sweeping double eaves
    ctx.fillStyle = '#181e24';
    ctx.beginPath();
    ctx.moveTo(-bw * 0.56, -targetH * 0.82);
    ctx.quadraticCurveTo(0, -targetH * 1.06, bw * 0.56, -targetH * 0.82);
    ctx.lineTo(bw * 0.48, -targetH * 0.76);
    ctx.lineTo(-bw * 0.48, -targetH * 0.76);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ebd098';
    ctx.font = 'bold 18px "Noto Serif SC", KaiTi, serif';
    ctx.textAlign = 'center';
    ctx.fillText(isSpiritVision ? '满座梦人' : '游园古戏台', 0, -targetH * 0.81 + 21);
    addGlow(-bw * 0.3, -targetH * 0.62, 74, 'red', 0.82);
    addGlow(bw * 0.3, -targetH * 0.62, 74, 'red', 0.82);
  } else if (kind === 'school_building') {
    const bw = targetH * 1.68;
    // Republican 2-story brick schoolhouse with flickering emerald emergency corridor lights
    ctx.fillStyle = '#252b2e';
    ctx.fillRect(-bw * 0.48, -targetH * 0.84, bw * 0.96, targetH * 0.84);
    ctx.fillStyle = '#151a1d';
    ctx.beginPath();
    ctx.moveTo(-bw * 0.53, -targetH * 0.84);
    ctx.lineTo(0, -targetH * 1.02);
    ctx.lineTo(bw * 0.53, -targetH * 0.84);
    ctx.closePath();
    ctx.fill();
    // Corridor windows with eerie green flicker
    const flicker = 0.65 + 0.35 * Math.sin(time * 9.5) * Math.sin(time * 2.7);
    for (let r = 0; r < 2; r++) {
      for (let c = -3; c <= 3; c++) {
        if (r === 1 && c === 0) continue;
        const wx = c * (bw * 0.125) - 24;
        const wy = -targetH * (r === 0 ? 0.72 : 0.38);
        ctx.fillStyle = isSpiritVision ? `rgba(190, 44, 42, ${0.42 * flicker})` : `rgba(48, 172, 114, ${0.38 * flicker})`;
        ctx.fillRect(wx, wy, 48, 56);
        ctx.strokeStyle = '#12171a';
        ctx.lineWidth = 3;
        ctx.strokeRect(wx, wy, 48, 56);
      }
    }
    // Main entrance + Plaque
    ctx.fillStyle = '#121818';
    ctx.fillRect(-44, -targetH * 0.42, 88, targetH * 0.42);
    ctx.fillStyle = '#191410';
    ctx.strokeStyle = '#b99762';
    ctx.lineWidth = 2;
    ctx.fillRect(-86, -targetH * 0.54, 172, 30);
    ctx.strokeRect(-86, -targetH * 0.54, 172, 30);
    ctx.fillStyle = '#ebd6aa';
    ctx.font = 'bold 17px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('灵佛镇立小学', 0, -targetH * 0.54 + 21);
    addGlow(-bw * 0.24, -targetH * 0.32, 95, isSpiritVision ? 'red' : 'green', 0.8 * flicker);
    addGlow(bw * 0.24, -targetH * 0.32, 95, isSpiritVision ? 'red' : 'green', 0.8 * flicker);
    addGlow(0, -targetH * 0.25, 105, isSpiritVision ? 'red' : 'green', 0.9 * flicker);
  } else if (kind === 'iron_gate_wall') {
    const bw = targetH * 0.88;
    ctx.fillStyle = '#25292d';
    ctx.fillRect(-bw * 0.5, -targetH * 0.78, bw * 0.24, targetH * 0.78);
    ctx.fillRect(bw * 0.26, -targetH * 0.78, bw * 0.24, targetH * 0.78);
    ctx.fillStyle = '#070a0d';
    ctx.fillRect(-bw * 0.26, -targetH * 0.76, bw * 0.52, targetH * 0.76);
    // Hinged rusty iron gate bars (open smoothly when unlocked)
    ctx.strokeStyle = ironGateOpen ? '#7a6346' : '#5e3c2e';
    ctx.lineWidth = 4;
    const leafW = ironGateOpen ? bw * 0.08 : bw * 0.25;
    ctx.strokeRect(-bw * 0.25, -targetH * 0.72, leafW, targetH * 0.71);
    ctx.strokeRect(bw * 0.25 - leafW, -targetH * 0.72, leafW, targetH * 0.71);
    for (let k = 1; k <= 4; k++) {
      const ox = (leafW / 5) * k;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.25 + ox, -targetH * 0.72);
      ctx.lineTo(-bw * 0.25 + ox, 0);
      ctx.moveTo(bw * 0.25 - ox, -targetH * 0.72);
      ctx.lineTo(bw * 0.25 - ox, 0);
      ctx.stroke();
    }
    if (!ironGateOpen) {
      ctx.fillStyle = '#a86f34';
      ctx.fillRect(-10, -targetH * 0.36, 20, 24);
    }
    addGlow(0, -targetH * 0.55, 72, ironGateOpen ? 'warm' : 'red', 0.65);
  } else if (kind === 'mystery_mansion') {
    const bw = targetH * 1.48;
    // Dilapidated vine-wrapped 2-story Republican mansion
    ctx.fillStyle = '#1d2224';
    ctx.fillRect(-bw * 0.45, -targetH * 0.88, bw * 0.9, targetH * 0.88);
    ctx.fillStyle = '#111518';
    ctx.beginPath();
    ctx.moveTo(-bw * 0.52, -targetH * 0.88);
    ctx.quadraticCurveTo(0, -targetH * 1.08, bw * 0.52, -targetH * 0.88);
    ctx.closePath();
    ctx.fill();
    // Broken columns & dead vines
    ctx.strokeStyle = '#2d3b2d';
    ctx.lineWidth = 3;
    for (let v = -3; v <= 3; v++) {
      ctx.beginPath();
      ctx.moveTo(v * 58, -targetH * 0.86);
      ctx.bezierCurveTo(v * 58 - 22, -targetH * 0.58, v * 58 + 26, -targetH * 0.34, v * 58 - 10, -12);
      ctx.stroke();
    }
    // Dark doorway with dim sutra candle inside
    ctx.fillStyle = '#0a0808';
    ctx.fillRect(-48, -targetH * 0.46, 96, targetH * 0.46);
    addGlow(0, -targetH * 0.28, 108, 'warm', 0.82);
    addGlow(-bw * 0.25, -targetH * 0.66, 62, 'white', 0.52);
  } else if (kind === 'canal_bridge') {
    const bw = targetH * 1.3;
    // Stone arch bridge rising toward the pier
    ctx.fillStyle = '#253138';
    ctx.beginPath();
    ctx.moveTo(-bw * 0.5, 0);
    ctx.quadraticCurveTo(0, -targetH * 0.56, bw * 0.5, 0);
    ctx.lineTo(bw * 0.5, 16);
    ctx.lineTo(-bw * 0.5, 16);
    ctx.closePath();
    ctx.fill();
    // Arch void over canal water
    ctx.fillStyle = '#09141b';
    ctx.beginPath();
    ctx.arc(0, 4, bw * 0.22, Math.PI, 0);
    ctx.fill();
    // Stone railings
    ctx.strokeStyle = '#3d4f58';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-bw * 0.48, -10);
    ctx.quadraticCurveTo(0, -targetH * 0.64, bw * 0.48, -10);
    ctx.stroke();
    addGlow(0, -targetH * 0.46, 84, 'white', 0.72);
  } else if (kind === 'pier_booth') {
    const bw = targetH * 0.92;
    ctx.fillStyle = '#23201b';
    ctx.fillRect(-bw * 0.42, -targetH * 0.76, bw * 0.84, targetH * 0.76);
    ctx.fillStyle = '#151a1d';
    ctx.fillRect(-bw * 0.48, -targetH * 0.84, bw * 0.96, 26);
    // Warm tungsten ticket window
    ctx.fillStyle = isSpiritVision ? '#6e1c1a' : '#c79748';
    ctx.fillRect(-52, -targetH * 0.54, 104, 54);
    ctx.strokeStyle = '#1a1410';
    ctx.lineWidth = 4;
    ctx.strokeRect(-52, -targetH * 0.54, 104, 54);
    ctx.fillStyle = '#f4dfae';
    ctx.font = 'bold 16px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('灵佛渡口售票处', 0, -targetH * 0.64);
    addGlow(0, -targetH * 0.44, 118, isSpiritVision ? 'red' : 'warm', 0.92);
  } else if (kind === 'graveyard_shrine') {
    const bw = targetH * 1.15;
    // Collapsed eerie charnel house silhouette in heavy mist
    ctx.fillStyle = '#1a1d20';
    ctx.fillRect(-bw * 0.42, -targetH * 0.72, bw * 0.84, targetH * 0.72);
    ctx.fillStyle = '#101316';
    ctx.beginPath();
    ctx.moveTo(-bw * 0.52, -targetH * 0.70);
    ctx.lineTo(-bw * 0.1, -targetH * 0.96);
    ctx.lineTo(bw * 0.48, -targetH * 0.64);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#090b0c';
    ctx.fillRect(-38, -targetH * 0.42, 76, targetH * 0.42);
    addGlow(-bw * 0.26, -targetH * 0.48, 76, 'white', 0.78);
    addGlow(bw * 0.26, -targetH * 0.48, 76, 'white', 0.78);
  } else if (kind === 'temple_gate' || kind === 'temple_courtyard' || kind === 'temple_mahavira_facade') {
    const isGrand = kind === 'temple_mahavira_facade';
    const bw = targetH * (isGrand ? 1.56 : 1.18);
    // Crimson Tantric monastery walls & multi-tier gilded eaves
    ctx.fillStyle = isSpiritVision ? '#3e1114' : '#4a1b19';
    ctx.fillRect(-bw * 0.48, -targetH * (isGrand ? 0.76 : 0.66), bw * 0.96, targetH * (isGrand ? 0.76 : 0.66));
    ctx.fillStyle = '#1b1c20';
    ctx.beginPath();
    ctx.moveTo(-bw * 0.55, -targetH * (isGrand ? 0.76 : 0.66));
    ctx.quadraticCurveTo(0, -targetH * (isGrand ? 1.04 : 0.88), bw * 0.55, -targetH * (isGrand ? 0.76 : 0.66));
    ctx.lineTo(bw * 0.48, -targetH * (isGrand ? 0.70 : 0.61));
    ctx.lineTo(-bw * 0.48, -targetH * (isGrand ? 0.70 : 0.61));
    ctx.closePath();
    ctx.fill();

    if (isGrand) {
      // Towering double vermilion doors with golden studs
      ctx.fillStyle = '#661a16';
      ctx.fillRect(-68, -targetH * 0.54, 136, targetH * 0.54);
      ctx.strokeStyle = '#d8a852';
      ctx.lineWidth = 3;
      ctx.strokeRect(-68, -targetH * 0.54, 136, targetH * 0.54);
      ctx.beginPath();
      ctx.moveTo(0, -targetH * 0.54);
      ctx.lineTo(0, 0);
      ctx.stroke();
      // Grand plaque
      ctx.fillStyle = '#180d0b';
      ctx.fillRect(-76, -targetH * 0.68, 152, 42);
      ctx.strokeRect(-76, -targetH * 0.68, 152, 42);
      ctx.fillStyle = '#f5d282';
      ctx.font = 'bold 24px "Noto Serif SC", KaiTi, serif';
      ctx.textAlign = 'center';
      ctx.fillText('大雄宝殿', 0, -targetH * 0.68 + 30);
      addGlow(-96, -targetH * 0.44, 110, 'warm', 0.9);
      addGlow(96, -targetH * 0.44, 110, 'warm', 0.9);
      addGlow(0, -targetH * 0.32, 130, isSpiritVision ? 'red' : 'warm', 0.85);
    } else if (kind === 'temple_gate') {
      ctx.fillStyle = '#140909';
      ctx.beginPath();
      ctx.arc(0, -targetH * 0.12, 54, Math.PI, 0);
      ctx.lineTo(54, 0);
      ctx.lineTo(-54, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f0cc7e';
      ctx.font = 'bold 20px "Noto Serif SC", KaiTi, serif';
      ctx.textAlign = 'center';
      ctx.fillText('密宗古刹', 0, -targetH * 0.52);
      addGlow(-74, -targetH * 0.42, 86, 'red', 0.82);
      addGlow(74, -targetH * 0.42, 86, 'red', 0.82);
    } else {
      // Courtyard wall with moon gate hint
      ctx.fillStyle = '#0c0b0e';
      ctx.beginPath();
      ctx.arc(bw * 0.14, -targetH * 0.25, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#704538';
      ctx.lineWidth = 5;
      ctx.stroke();
      addGlow(bw * 0.14, -targetH * 0.25, 76, 'white', 0.55);
    }
  } else {
    // Generic weathered brick courtyard wall
    const bw = targetH * 1.05;
    ctx.fillStyle = '#252b2e';
    ctx.fillRect(-bw * 0.5, -targetH * 0.56, bw, targetH * 0.56);
    ctx.fillStyle = '#14181b';
    ctx.fillRect(-bw * 0.52, -targetH * 0.62, bw * 1.04, 16);
  }
  ctx.restore();
}

export function drawLayer3Buildings(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  horizonY: number,
  cameraX: number,
  mouseOffsetX: number,
  layout: ZoneScrollLayout,
  bundle: LoadedLayerBundle,
  isSpiritVision: boolean,
  ironGateOpen: boolean,
  time: number,
  outLights: LightSource2D[]
) {
  const scrollX = cameraX - mouseOffsetX * 0.82;

  for (const b of layout.buildings) {
    const sx = b.x - scrollX;
    const targetH = Math.round(h * b.heightRatio);
    if (sx < -targetH * 2.2 || sx > w + targetH * 2.2) continue;

    const customOrCoreSprite = bundle.buildings[b.assetId];
    const useProcedural = Boolean(b.proceduralKind && !bundle.buildings[b.assetId === 'house_filler_wall' ? '__none__' : b.assetId]);

    if (customOrCoreSprite && !useProcedural) {
      const scale = targetH / customOrCoreSprite.height;
      const drawW = Math.round(customOrCoreSprite.width * scale);
      const drawX = Math.round(sx - drawW * 0.5);
      const drawY = Math.round(horizonY - targetH + (b.sinkPx ?? 0));

      // Grounded dark ambient occlusion (AO) contact shadow flush along building base
      const aoGrad = ctx.createRadialGradient(sx, horizonY + 4, drawW * 0.15, sx, horizonY + 6, drawW * 0.56);
      aoGrad.addColorStop(0, 'rgba(2, 4, 6, 0.72)');
      aoGrad.addColorStop(0.65, 'rgba(2, 4, 6, 0.42)');
      aoGrad.addColorStop(1, 'rgba(2, 4, 6, 0)');
      ctx.fillStyle = aoGrad;
      ctx.beginPath();
      ctx.ellipse(sx, horizonY + 5, drawW * 0.54, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      if (b.flipX) {
        ctx.translate(drawX + drawW, drawY);
        ctx.scale(-1, 1);
        ctx.drawImage(customOrCoreSprite.canvas, 0, 0, drawW, targetH);
      } else {
        ctx.drawImage(customOrCoreSprite.canvas, drawX, drawY, drawW, targetH);
      }
      ctx.restore();

      // Optional subtle temperature tint to differentiate repeated filler walls
      if (b.tint) {
        ctx.save();
        ctx.fillStyle = b.tint;
        ctx.fillRect(drawX + drawW * 0.08, drawY + targetH * 0.12, drawW * 0.84, targetH * 0.86);
        ctx.restore();
      }

      // Dynamic breathing lantern & doorway candlelight glow overlay (Additive)
      const glows = b.glows ?? BUILDING_DEFAULT_GLOWS[b.assetId] ?? [];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let gIdx = 0; gIdx < glows.length; gIdx++) {
        const gp = glows[gIdx];
        const u = b.flipX ? 1 - gp.u : gp.u;
        const gx = drawX + u * drawW;
        const gy = drawY + gp.v * targetH;
        const pulse = 0.84 + 0.16 * Math.sin(time * 2.7 + gIdx * 1.9 + b.x * 0.01);
        const rad = gp.radius * (targetH / 460) * pulse;
        const glowCol = isSpiritVision && gp.color === 'warm' ? 'red' : gp.color;
        const [c0, c1] = GLOW_RGBA[glowCol];
        const rg = ctx.createRadialGradient(gx, gy, 2, gx, gy, rad);
        rg.addColorStop(0, `${c0}${(0.34 * gp.intensity * pulse).toFixed(3)})`);
        rg.addColorStop(0.5, `${c1}${(0.15 * gp.intensity * pulse).toFixed(3)})`);
        rg.addColorStop(1, `${c1}0)`);
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(gx, gy, rad, 0, Math.PI * 2);
        ctx.fill();

        outLights.push({
          x: gx,
          y: gy,
          radius: rad * 1.85,
          color: glowCol,
          intensity: gp.intensity * pulse,
        });
      }
      ctx.restore();
    } else {
      // Grounded AO for procedural dark-folklore building
      ctx.fillStyle = 'rgba(2, 4, 6, 0.62)';
      ctx.beginPath();
      ctx.ellipse(sx, horizonY + 5, targetH * 0.62, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      drawProceduralFolkloreBuilding(ctx, b, sx, horizonY, targetH, isSpiritVision, ironGateOpen, time, outLights);
    }
  }
}

// ── Layer 3C: Street Props & Road Signposts / Archways ──
export function drawStreetProp(
  ctx: CanvasRenderingContext2D,
  prop: PlacedStreetProp,
  sx: number,
  sy: number,
  scale: number,
  isSpiritVision: boolean,
  templeCenserLit: boolean,
  time: number,
  outLights: LightSource2D[]
) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(scale, scale);

  // Contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 28, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (prop.kind) {
    case 'vending_machine': {
      ctx.fillStyle = '#6c1b18';
      ctx.fillRect(-24, -84, 48, 84);
      ctx.fillStyle = isSpiritVision ? '#a8221e' : '#f2c894';
      ctx.fillRect(-18, -74, 36, 40);
      ctx.fillStyle = '#181110';
      ctx.fillRect(-16, -24, 32, 14);
      outLights.push({ x: sx, y: sy - 54 * scale, radius: 95, color: isSpiritVision ? 'red' : 'warm', intensity: 0.78 });
      break;
    }
    case 'postbox': {
      ctx.fillStyle = '#1d4d3a';
      ctx.fillRect(-13, -64, 26, 64);
      ctx.fillStyle = '#153a2b';
      ctx.beginPath();
      ctx.arc(0, -64, 15, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#0e1f18';
      ctx.fillRect(-8, -50, 16, 4);
      break;
    }
    case 'notice_board': {
      ctx.fillStyle = '#33241a';
      ctx.fillRect(-34, -78, 6, 78);
      ctx.fillRect(28, -78, 6, 78);
      ctx.fillStyle = '#241a13';
      ctx.fillRect(-36, -74, 72, 46);
      ctx.fillStyle = '#d4c3a1';
      ctx.fillRect(-28, -68, 22, 30);
      ctx.fillStyle = isSpiritVision ? '#8e221e' : '#c9b492';
      ctx.fillRect(4, -66, 24, 32);
      break;
    }
    case 'fortune_stall':
    case 'sugar_stall': {
      const isSugar = prop.kind === 'sugar_stall';
      ctx.fillStyle = '#3c281c';
      ctx.fillRect(-38, -36, 76, 36);
      ctx.fillStyle = '#2e1e15';
      ctx.fillRect(-36, -92, 5, 92);
      ctx.fillRect(31, -92, 5, 92);
      ctx.fillStyle = isSugar ? '#7a2520' : '#4a4334';
      ctx.fillRect(-44, -96, 88, 16);
      ctx.fillStyle = '#f2deb6';
      ctx.font = 'bold 12px "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText(isSugar ? '糖画 · 杂货' : '铁口测字', 0, -84);
      outLights.push({ x: sx, y: sy - 74 * scale, radius: 85, color: isSugar ? 'red' : 'warm', intensity: 0.72 });
      break;
    }
    case 'canal_bench': {
      ctx.fillStyle = '#4c5458';
      ctx.fillRect(-36, -22, 72, 10);
      ctx.fillRect(-28, -12, 10, 12);
      ctx.fillRect(18, -12, 10, 12);
      break;
    }
    case 'checkin_board': {
      const flick = Math.sin(time * 12) > -0.6 ? 1 : 0.25;
      ctx.fillStyle = '#2a2220';
      ctx.fillRect(-34, -84, 68, 52);
      ctx.fillRect(-4, -32, 8, 32);
      ctx.strokeStyle = isSpiritVision ? `rgba(255,68,58,${flick})` : `rgba(246,196,120,${flick})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(-30, -80, 60, 44);
      ctx.fillStyle = isSpiritVision ? '#ff7c70' : '#ffe2a8';
      ctx.font = 'bold 11px "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText(isSpiritVision ? '只记生辰' : '极乐打卡', 0, -55);
      outLights.push({ x: sx, y: sy - 58 * scale, radius: 85, color: isSpiritVision ? 'red' : 'warm', intensity: 0.7 * flick });
      break;
    }
    case 'road_stele': {
      ctx.fillStyle = '#454b4d';
      ctx.fillRect(-16, -68, 32, 68);
      ctx.fillStyle = '#33383a';
      ctx.fillRect(-22, -10, 44, 10);
      break;
    }
    case 'bronze_censer': {
      // Iconic tall bronze three-legged temple censer (STRICTLY NO outdoor kneeling mats!)
      ctx.fillStyle = '#383d36';
      ctx.fillRect(-28, -12, 56, 12);
      ctx.fillStyle = '#464d42';
      ctx.fillRect(-20, -42, 8, 30);
      ctx.fillRect(12, -42, 8, 30);
      ctx.beginPath();
      ctx.ellipse(0, -56, 34, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#9e8554';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (templeCenserLit || isSpiritVision) {
        const smokeCol = isSpiritVision ? 'rgba(220,56,48,0.48)' : 'rgba(218,210,192,0.36)';
        ctx.fillStyle = smokeCol;
        for (let k = 0; k < 3; k++) {
          const drift = Math.sin(time * 2.2 + k) * 9;
          ctx.beginPath();
          ctx.arc(drift, -86 - k * 18, 12 + k * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        outLights.push({ x: sx, y: sy - 72 * scale, radius: 115, color: isSpiritVision ? 'red' : 'warm', intensity: 0.85 });
      }
      break;
    }
    case 'ancient_well': {
      ctx.fillStyle = '#384044';
      ctx.fillRect(-30, -34, 60, 34);
      ctx.fillStyle = '#070c0f';
      ctx.beginPath();
      ctx.ellipse(0, -34, 28, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      // Rising eerie well mist
      ctx.fillStyle = isSpiritVision ? 'rgba(180,32,32,0.35)' : 'rgba(130,185,192,0.28)';
      ctx.beginPath();
      ctx.ellipse(Math.sin(time * 1.5) * 6, -48, 32, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      outLights.push({ x: sx, y: sy - 42 * scale, radius: 95, color: isSpiritVision ? 'red' : 'white', intensity: 0.72 });
      break;
    }
    case 'grave_tablets': {
      for (let i = 0; i < 4; i++) {
        const tx = -78 + i * 52;
        ctx.fillStyle = '#3e3328';
        ctx.fillRect(tx - 7, -48, 14, 48);
        ctx.fillStyle = '#dbd6ca';
        ctx.beginPath();
        ctx.ellipse(tx, -64 + Math.sin(time * 2 + i) * 2, 9, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        outLights.push({ x: sx + tx * scale, y: sy - 64 * scale, radius: 75, color: 'white', intensity: 0.65 });
      }
      break;
    }
    case 'canal_boat': {
      // Black-awning wooden boat moored at the misty canal
      ctx.fillStyle = '#2d2118';
      ctx.beginPath();
      ctx.moveTo(-68, -6);
      ctx.quadraticCurveTo(0, 14, 68, -6);
      ctx.lineTo(54, -22);
      ctx.lineTo(-54, -22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1b1a1c';
      ctx.beginPath();
      ctx.arc(0, -20, 34, Math.PI, 0);
      ctx.fill();
      outLights.push({ x: sx - 46 * scale, y: sy - 26 * scale, radius: 85, color: 'warm', intensity: 0.78 });
      break;
    }
    case 'flagpole': {
      ctx.fillStyle = '#555a5e';
      ctx.fillRect(-3, -170, 6, 170);
      ctx.fillStyle = '#383d40';
      ctx.fillRect(-16, -12, 32, 12);
      break;
    }
    case 'stone_lion': {
      // Subtle plinth highlight (house_lin_gate already has magnificent stone lions!)
      break;
    }
    case 'signpost': {
      ctx.fillStyle = '#2b1e15';
      ctx.fillRect(-4, -76, 8, 76);
      ctx.fillStyle = '#1a120d';
      ctx.strokeStyle = '#c9a05d';
      ctx.lineWidth = 1.6;
      const bw = Math.max(88, (prop.label?.length ?? 5) * 13 + 18);
      ctx.fillRect(-bw * 0.5, -74, bw, 24);
      ctx.strokeRect(-bw * 0.5, -74, bw, 24);
      ctx.fillStyle = '#f2deb6';
      ctx.font = 'bold 12px "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText(prop.label ?? '路牌', 0, -57);
      outLights.push({ x: sx, y: sy - 64 * scale, radius: 64, color: 'warm', intensity: 0.45 });
      break;
    }
    default:
      break;
  }

  ctx.restore();
}

export function drawPortalEdgeCue(
  ctx: CanvasRenderingContext2D,
  p: ZonePortalPlacement,
  sx: number,
  horizonY: number,
  h: number,
  isNear: boolean,
  isSpiritVision: boolean,
  time: number
) {
  if (p.style === 'fog_wall') {
    const fg = ctx.createLinearGradient(sx - 180, 0, sx + 140, 0);
    fg.addColorStop(0, isSpiritVision ? 'rgba(34, 6, 10, 0.92)' : 'rgba(18, 30, 38, 0.92)');
    fg.addColorStop(0.55, isSpiritVision ? 'rgba(42, 10, 14, 0.65)' : 'rgba(26, 44, 54, 0.65)');
    fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(sx - 180, 0, 320, h);
    return;
  }

  if (!isNear) return;
  const pulse = 0.78 + 0.22 * Math.sin(time * 4.2);
  ctx.save();
  ctx.globalAlpha = pulse;
  const py = horizonY - 46;
  ctx.fillStyle = 'rgba(20, 13, 9, 0.90)';
  ctx.strokeStyle = '#e5be76';
  ctx.lineWidth = 1.6;
  const text = `[W / E] ${p.portal.label}`;
  ctx.font = 'bold 13px "Noto Serif SC", serif';
  const tw = ctx.measureText(text).width + 26;
  ctx.fillRect(sx - tw * 0.5, py - 15, tw, 30);
  ctx.strokeRect(sx - tw * 0.5, py - 15, tw, 30);
  ctx.fillStyle = '#fae7c2';
  ctx.textAlign = 'center';
  ctx.fillText(text, sx, py + 5);
  ctx.restore();
}

// ── Layer 4B: Restrained Translucent 2D Atmospheric Lighting Mask ──
export function drawTranslucentLightingMask(
  ctx: CanvasRenderingContext2D,
  lightCanvas: HTMLCanvasElement,
  w: number,
  h: number,
  lights: LightSource2D[],
  weather: WeatherMode,
  isSpiritVision: boolean,
  spiritPulse: number,
  fpMode: number,
  fpCone?: { ox: number; oy: number; tx: number; ty: number; range: number }
) {
  const lw = Math.max(240, Math.round(w * 0.35));
  const lh = Math.max(135, Math.round(h * 0.35));
  if (lightCanvas.width !== lw || lightCanvas.height !== lh) {
    lightCanvas.width = lw;
    lightCanvas.height = lh;
  }
  const lctx = lightCanvas.getContext('2d');
  if (!lctx) return;

  const sx = lw / w;
  const sy = lh / h;

  // Restrained translucent ambient veil — NEVER pitch black so 8K brick, signboards, and cabinets stay sharp!
  lctx.globalCompositeOperation = 'source-over';
  lctx.clearRect(0, 0, lw, lh);
  if (isSpiritVision) {
    lctx.fillStyle = 'rgba(26, 4, 8, 0.44)';
  } else if (weather === 'sunny') {
    lctx.fillStyle = 'rgba(12, 18, 22, 0.24)';
  } else if (weather === 'ash') {
    lctx.fillStyle = 'rgba(14, 10, 14, 0.42)';
  } else {
    lctx.fillStyle = 'rgba(8, 16, 22, 0.38)';
  }
  lctx.fillRect(0, 0, lw, lh);

  // Carve warm clear pools out of the dark mist using destination-out
  lctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < lights.length; i++) {
    const l = lights[i];
    const lx = l.x * sx;
    const ly = l.y * sy;
    const lr = l.radius * sx;
    if (lx < -lr || lx > lw + lr || ly < -lr || ly > lh + lr) continue;
    const g = lctx.createRadialGradient(lx, ly, lr * 0.08, lx, ly, lr);
    g.addColorStop(0, `rgba(0,0,0,${Math.min(0.95, 0.88 * l.intensity).toFixed(2)})`);
    g.addColorStop(0.55, `rgba(0,0,0,${Math.min(0.6, 0.42 * l.intensity).toFixed(2)})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = g;
    lctx.beginPath();
    lctx.arc(lx, ly, lr, 0, Math.PI * 2);
    lctx.fill();
  }

  // First-person flashlight cone carving darkness toward mouse cursor
  if (fpMode > 0.05 && fpCone) {
    const ox = fpCone.ox * sx;
    const oy = fpCone.oy * sy;
    const tx = fpCone.tx * sx;
    const ty = fpCone.ty * sy;
    const angle = Math.atan2(ty - oy, tx - ox);
    const len = fpCone.range * sx;
    const spread = 0.34;
    const cg = lctx.createRadialGradient(ox, oy, 8 * sx, ox, oy, len);
    cg.addColorStop(0, `rgba(0,0,0,${(0.95 * fpMode).toFixed(2)})`);
    cg.addColorStop(0.65, `rgba(0,0,0,${(0.68 * fpMode).toFixed(2)})`);
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = cg;
    lctx.beginPath();
    lctx.moveTo(ox, oy);
    lctx.arc(ox, oy, len, angle - spread, angle + spread);
    lctx.closePath();
    lctx.fill();
  }

  ctx.save();
  ctx.drawImage(lightCanvas, 0, 0, w, h);

  // Subtle warm volumetric beam tint for First-Person oil lamp cone
  if (fpMode > 0.05 && fpCone) {
    ctx.globalCompositeOperation = 'lighter';
    const angle = Math.atan2(fpCone.ty - fpCone.oy, fpCone.tx - fpCone.ox);
    const spread = 0.28;
    const vg = ctx.createRadialGradient(fpCone.ox, fpCone.oy, 10, fpCone.ox, fpCone.oy, fpCone.range * 0.92);
    vg.addColorStop(0, `rgba(255, 206, 124, ${(0.24 * fpMode).toFixed(3)})`);
    vg.addColorStop(0.45, `rgba(240, 152, 68, ${(0.11 * fpMode).toFixed(3)})`);
    vg.addColorStop(1, 'rgba(220, 120, 42, 0)');
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.moveTo(fpCone.ox, fpCone.oy);
    ctx.arc(fpCone.ox, fpCone.oy, fpCone.range * 0.92, angle - spread, angle + spread);
    ctx.closePath();
    ctx.fill();
  }

  // Spirit Vision expanding cinnabar ink-ripple pulse
  if (spiritPulse > 0.01) {
    const r = (1 - spiritPulse) * Math.hypot(w, h) * 0.72;
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = `rgba(218, 46, 42, ${(spiritPulse * 0.75).toFixed(3)})`;
    ctx.lineWidth = 12 * spiritPulse + 2;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.52, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// ── Layer 5: Fast-Parallax Foreground 5-Piece Bokeh Occluders (1.48× ~ 1.65×) ──
export function drawLayer5Foreground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cameraX: number,
  mouseOffsetX: number,
  layout: ZoneScrollLayout,
  bundle: LoadedLayerBundle,
  weather: WeatherMode,
  isSpiritVision: boolean,
  time: number,
  highQuality: boolean
) {
  ctx.save();
  for (const item of layout.foreground) {
    const piece = bundle.fgPieces[item.piece];
    if (!piece) continue;
    const sx = item.x - cameraX * item.parallax + mouseOffsetX * 1.42;
    const src = highQuality && piece.blurred ? piece.blurred : piece.canvas;

    if (item.piece === 'pillar') {
      // Strictly spans top-to-bottom of viewport!
      const drawH = h + 20;
      const drawW = Math.round((piece.width / Math.max(1, piece.height)) * drawH * item.scale);
      if (sx < -drawW || sx > w + drawW) continue;
      ctx.drawImage(src, sx - drawW * 0.5, -10, drawW, drawH);
    } else if (item.piece === 'willow') {
      // Strictly anchored to top screen edge (y = 0) with gentle breeze sway
      const drawH = Math.round(h * 0.62 * item.scale);
      const drawW = Math.round((piece.width / Math.max(1, piece.height)) * drawH);
      if (sx < -drawW || sx > w + drawW) continue;
      const sway = Math.sin(time * 0.95 + item.phase) * 0.025;
      ctx.save();
      ctx.translate(sx, -6);
      ctx.rotate(sway);
      ctx.drawImage(src, -drawW * 0.5, 0, drawW, drawH);
      ctx.restore();
    } else {
      // Hanging foreground lanterns strictly anchored to top edge (y = 0) with staggered breeze sway
      const drawH = Math.round(h * 0.52 * item.scale);
      const drawW = Math.round((piece.width / Math.max(1, piece.height)) * drawH);
      if (sx < -drawW - 60 || sx > w + drawW + 60) continue;
      const sway = Math.sin(time * 1.35 + item.phase) * 0.045;
      ctx.save();
      ctx.translate(sx, -4);
      ctx.rotate(sway);
      ctx.drawImage(src, -drawW * 0.5, 0, drawW, drawH);

      // Soft atmospheric lantern glow halo around foreground lantern body
      ctx.globalCompositeOperation = 'lighter';
      const glowY = drawH * 0.56;
      const isRed = item.piece === 'redLantern' || isSpiritVision;
      const halo = ctx.createRadialGradient(0, glowY, 4, 0, glowY, drawW * 0.85);
      halo.addColorStop(0, isRed ? 'rgba(255, 92, 68, 0.28)' : 'rgba(220, 238, 236, 0.24)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, glowY, drawW * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Ground-hugging cyan/blood mist wisps
  const mistDrift = (cameraX * 1.35 + time * 26) % (w + 480);
  for (let m = 0; m < 4; m++) {
    const mx = ((m * 420 - mistDrift) % (w + 480) + (w + 480)) % (w + 480) - 240;
    const my = h * 0.88 + Math.sin(time * 0.7 + m) * 14;
    const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 240);
    mg.addColorStop(0, isSpiritVision ? 'rgba(130, 22, 26, 0.16)' : 'rgba(128, 178, 190, 0.12)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(mx, my, 240, 46, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Slanted rain streaks or drifting black ash / scorched joss paper
  const particleCount = highQuality ? 78 : 34;
  if (weather === 'rain') {
    ctx.strokeStyle = isSpiritVision ? 'rgba(220, 120, 114, 0.22)' : 'rgba(176, 212, 226, 0.26)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let i = 0; i < particleCount; i++) {
      const rx = ((i * 197.3 - cameraX * 1.45 - time * 180) % (w + 160) + (w + 160)) % (w + 160) - 80;
      const ry = ((i * 89.7 + time * (680 + (i % 5) * 90)) % (h + 100)) - 50;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 9, ry + 26);
    }
    ctx.stroke();
  } else if (weather === 'ash' || isSpiritVision) {
    for (let i = 0; i < Math.floor(particleCount * 0.65); i++) {
      const px = ((i * 173.1 - cameraX * 1.38 + Math.sin(time * 0.8 + i) * 42) % (w + 120) + (w + 120)) % (w + 120) - 60;
      const py = ((i * 71.3 + time * (42 + (i % 4) * 18)) % (h + 80)) - 40;
      const isPaper = i % 5 === 0;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(time * 0.9 + i);
      ctx.fillStyle = isPaper ? 'rgba(204, 178, 122, 0.52)' : isSpiritVision ? 'rgba(218, 66, 56, 0.42)' : 'rgba(34, 30, 32, 0.68)';
      if (isPaper) ctx.fillRect(-5, -3, 10, 6);
      else ctx.fillRect(-2, -2, 4, 4);
      ctx.restore();
    }
  }
  ctx.restore();
}

// ── First-Person Overlay: Anchored Hand Lantern, Umbrella Rim & Peeking Black Cat ──
export function drawFirstPersonOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  fpBlend: number,
  fpHandLantern: ProcessedSpriteCanvas | null,
  hasRedUmbrella: boolean,
  catAlert: boolean,
  isSpiritVision: boolean,
  bobPhase: number,
  bobAmp: number,
  mouseNormX: number,
  mouseNormY: number,
  time: number
): { flameX: number; flameY: number } {
  const slideY = (1 - fpBlend) * 190;
  const swayX = Math.sin(bobPhase) * 12 * bobAmp + mouseNormX * 26;
  const swayY = Math.abs(Math.cos(bobPhase)) * 11 * bobAmp + mouseNormY * 14;

  // 1. Optional translucent crimson oil-paper umbrella rim in top-left when equipped
  if (hasRedUmbrella && fpBlend > 0.08) {
    ctx.save();
    ctx.globalAlpha = fpBlend * 0.78;
    const ux = -30 + swayX * 0.35;
    const uy = -25 - (1 - fpBlend) * 120 + swayY * 0.25;
    const ur = Math.min(w, h) * 0.46;
    const ug = ctx.createRadialGradient(ux, uy, ur * 0.18, ux, uy, ur);
    ug.addColorStop(0, 'rgba(138, 22, 20, 0.92)');
    ug.addColorStop(0.75, 'rgba(164, 30, 26, 0.72)');
    ug.addColorStop(1, 'rgba(110, 18, 16, 0)');
    ctx.fillStyle = ug;
    ctx.beginPath();
    ctx.arc(ux, uy, ur, 0, Math.PI * 0.52);
    ctx.lineTo(ux, uy);
    ctx.closePath();
    ctx.fill();
    // Bamboo umbrella ribs
    ctx.strokeStyle = 'rgba(54, 14, 12, 0.55)';
    ctx.lineWidth = 2;
    for (let r = 0; r < 6; r++) {
      const a = 0.08 + r * 0.22;
      ctx.beginPath();
      ctx.moveTo(ux, uy);
      ctx.lineTo(ux + Math.cos(a) * ur * 0.94, uy + Math.sin(a) * ur * 0.94);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Peeking black cat ears & glowing jade/amber eyes in bottom-left
  const peekWave = Math.sin(time * 0.65);
  const catShow = catAlert ? 1 : peekWave > 0.25 ? Math.min(1, (peekWave - 0.25) * 2.2) : 0;
  if (catShow > 0.02 && fpBlend > 0.2) {
    ctx.save();
    const cx = Math.max(82, w * 0.11) - swayX * 0.18;
    const cy = h + 52 - catShow * 74 * fpBlend + swayY * 0.2;
    ctx.translate(cx, cy);
    ctx.fillStyle = '#0e0c12';
    // Head + two pointed cat ears
    ctx.beginPath();
    ctx.ellipse(0, 16, 36, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-30, 4);
    ctx.lineTo(-22, -26);
    ctx.lineTo(-4, -4);
    ctx.moveTo(30, 4);
    ctx.lineTo(22, -26);
    ctx.lineTo(4, -4);
    ctx.fill();
    // Glowing emerald / alert amber eyes
    const eyeCol = catAlert || isSpiritVision ? '#ff9d3b' : '#58e3a8';
    ctx.fillStyle = eyeCol;
    ctx.beginPath();
    ctx.ellipse(-13, 6, 7, 4.5, -0.1, 0, Math.PI * 2);
    ctx.ellipse(13, 6, 7, 4.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0a0e0c';
    ctx.fillRect(-14, 2, 2.2, 8);
    ctx.fillRect(12, 2, 2.2, 8);
    ctx.restore();
  }

  // 3. Keyed & trimmed `fp_hand_lantern` locked flush to bottom-right screen edge (zero floating!)
  let flameX = w * 0.78;
  let flameY = h * 0.72;

  if (fpHandLantern) {
    const targetH = Math.min(h * 0.66, 560);
    const scale = targetH / fpHandLantern.height;
    const drawW = fpHandLantern.width * scale;
    const drawH = targetH;
    // Anchor bottom-right flush past edge by +24px so head-bob / mouse tilt NEVER exposes a floating severed sleeve!
    const dx = w - drawW + 26 + swayX;
    const dy = h - drawH + 22 + swayY + slideY;

    flameX = dx + drawW * 0.21;
    flameY = dy + drawH * 0.64;

    ctx.save();
    ctx.globalAlpha = fpBlend;
    ctx.drawImage(fpHandLantern.canvas, dx, dy, drawW, drawH);

    // Real warm breathing flame bloom inside brass oil lantern globe
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.88 + 0.12 * Math.sin(time * 7.2);
    const fg = ctx.createRadialGradient(flameX, flameY, 3, flameX, flameY, drawW * 0.36 * pulse);
    fg.addColorStop(0, 'rgba(255, 232, 160, 0.56)');
    fg.addColorStop(0.45, 'rgba(255, 168, 72, 0.24)');
    fg.addColorStop(1, 'rgba(220, 108, 32, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(flameX, flameY, drawW * 0.36 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return { flameX, flameY };
}

// ── Mahavira Hall 2.5D Boss Arena Renderer (preserves 100% of 3-Phase Boss Battle at 60fps!) ──
export function drawMahaviraHallArena(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  playerX: number,
  playerZ: number,
  playerSprite: HTMLCanvasElement | null,
  playerFlipX: boolean,
  catSprite: HTMLCanvasElement | null,
  bossVisual: MahaviraBossVisualState,
  isSpiritVision: boolean,
  lampBoost: boolean,
  time: number
) {
  // Project hall coordinates x ∈ [-8..8], z ∈ [-4..6.8] to screen
  const project = (wx: number, wz: number) => {
    const depth = (wz + 4.2) / 11.2; // 0 = altar back, 1 = hall front
    const spread = 0.56 + depth * 0.44;
    const sx = w * 0.5 + (wx / 8.5) * (w * 0.44) * spread;
    const sy = h * 0.34 + depth * (h * 0.56);
    const scale = 0.65 + depth * 0.55;
    return { sx, sy, scale };
  };

  // Crimson temple interior backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, isSpiritVision ? '#1c0407' : '#140809');
  bg.addColorStop(0.42, isSpiritVision ? '#330a10' : '#261110');
  bg.addColorStop(1, '#0d0606');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Overhead golden incense light shafts
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = -1; i <= 1; i++) {
    const bx = w * 0.5 + i * w * 0.16;
    const beam = ctx.createLinearGradient(bx, 0, bx, h * 0.72);
    beam.addColorStop(0, isSpiritVision ? 'rgba(220, 48, 42, 0.18)' : 'rgba(242, 198, 114, 0.16)');
    beam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(bx - 36, 0);
    ctx.lineTo(bx + 36, 0);
    ctx.lineTo(bx + 110, h * 0.72);
    ctx.lineTo(bx - 110, h * 0.72);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Perspective hall stone floor
  const fl = project(-8, -3.5);
  const fr = project(8, -3.5);
  const bl = project(-8, 6.8);
  const br = project(8, 6.8);
  ctx.fillStyle = isSpiritVision ? '#220b0f' : '#1e1512';
  ctx.beginPath();
  ctx.moveTo(fl.sx, fl.sy);
  ctx.lineTo(fr.sx, fr.sy);
  ctx.lineTo(br.sx, br.sy);
  ctx.lineTo(bl.sx, bl.sy);
  ctx.closePath();
  ctx.fill();

  // Red carpet aisle
  const cl = project(-1.8, -3.4);
  const cr = project(1.8, -3.4);
  const cbl = project(-2.2, 6.8);
  const cbr = project(2.2, 6.8);
  ctx.fillStyle = '#4e1414';
  ctx.beginPath();
  ctx.moveTo(cl.sx, cl.sy);
  ctx.lineTo(cr.sx, cr.sy);
  ctx.lineTo(cbr.sx, cbr.sy);
  ctx.lineTo(cbl.sx, cbl.sy);
  ctx.closePath();
  ctx.fill();

  // Vermilion hall columns & swaying sutras
  [-6.8, -4.4, 4.4, 6.8].forEach((px, idx) => {
    const p = project(px, idx % 2 === 0 ? 1.5 : -2.2);
    ctx.fillStyle = '#521714';
    ctx.fillRect(p.sx - 16 * p.scale, 0, 32 * p.scale, p.sy);
    // Swaying crimson banner
    const sway = Math.sin(time * 1.8 + idx) * 8;
    ctx.fillStyle = '#8b241e';
    ctx.beginPath();
    ctx.moveTo(p.sx - 8, 12);
    ctx.lineTo(p.sx + 8, 12);
    ctx.lineTo(p.sx + 10 + sway, h * 0.34);
    ctx.lineTo(p.sx - 10 + sway, h * 0.34);
    ctx.closePath();
    ctx.fill();
  });

  // Grand Lotus Dais & Thousand-Arm Flesh Buddha silhouette at back center (0, -2.8)
  const altar = project(0, -2.8);
  ctx.save();
  ctx.translate(altar.sx, altar.sy);
  const bossAwake = bossVisual.phase >= 1 || isSpiritVision;
  const armCount = bossAwake ? 14 : 6;
  for (let a = 0; a < armCount; a++) {
    const ang = -Math.PI + ((a + 0.5) / armCount) * Math.PI;
    const wave = Math.sin(time * (bossAwake ? 2.6 : 0.9) + a * 0.7) * 0.1;
    const len = 128 + (a % 2) * 34;
    ctx.strokeStyle = bossAwake ? '#c94c3e' : '#b88f4a';
    ctx.lineWidth = bossAwake ? 7 : 5;
    ctx.beginPath();
    ctx.moveTo(0, -96);
    ctx.quadraticCurveTo(
      Math.cos(ang + wave) * len * 0.6,
      -96 + Math.sin(ang + wave) * len * 0.5,
      Math.cos(ang + wave) * len,
      -96 + Math.sin(ang + wave) * len
    );
    ctx.stroke();
  }
  // Halo mandorla
  const halo = ctx.createRadialGradient(0, -104, 18, 0, -104, 155);
  halo.addColorStop(0, bossAwake ? 'rgba(235, 62, 48, 0.55)' : 'rgba(244, 198, 102, 0.42)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -104, 155, 0, Math.PI * 2);
  ctx.fill();
  // Buddha torso & lotus throne
  ctx.fillStyle = bossAwake ? '#6b2320' : '#9c783c';
  ctx.beginPath();
  ctx.ellipse(0, -82, 44, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -148, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b2416';
  ctx.beginPath();
  ctx.ellipse(0, -16, 118, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d6a452';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Boss Phase 1: Red Shockwave Telegraph Ring
  if (bossVisual.shockwave.active) {
    const sw = project(bossVisual.shockwave.x, bossVisual.shockwave.z);
    const rx = bossVisual.shockwave.radius * 38 * sw.scale;
    const ry = rx * 0.42;
    ctx.save();
    ctx.strokeStyle = '#ff4438';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(sw.sx, sw.sy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(230, 38, 32, ${(0.18 + bossVisual.shockwave.progress * 0.36).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(sw.sx, sw.sy, rx * bossVisual.shockwave.progress, ry * bossVisual.shockwave.progress, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Boss Phase 1: 3 Flesh Anchors (visible in Spirit Vision)
  if (bossVisual.phase === 1) {
    MAHAVIRA_ANCHOR_POSITIONS.forEach((a, i) => {
      const sealed = bossVisual.sealedAnchors[i];
      if (!isSpiritVision && !sealed) return;
      const p = project(a.x, a.z);
      ctx.save();
      ctx.translate(p.sx, p.sy);
      ctx.fillStyle = sealed ? 'rgba(236, 198, 108, 0.35)' : 'rgba(232, 48, 42, 0.55)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 32 * p.scale, 15 * p.scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = sealed ? '#f5d482' : '#ff6c5c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = sealed ? '#ffe8a8' : '#ffd8d2';
      ctx.font = 'bold 12px "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText(sealed ? `已定身 · ${a.label}` : `血肉锚点 · ${a.label}`, 0, -20 * p.scale);
      ctx.restore();
    });
  }

  // Boss Phase 2: 3 Paper Effigies
  if (bossVisual.phase === 2) {
    MAHAVIRA_EFFIGY_POSITIONS.forEach((ef, i) => {
      const p = project(ef.x, ef.z);
      const nearLamp = Math.hypot(playerX - ef.x, playerZ - ef.z) < (lampBoost ? 4.8 : 3.2);
      const isTrue = i === bossVisual.trueEffigyIndex;
      ctx.save();
      ctx.translate(p.sx, p.sy);
      ctx.scale(p.scale, p.scale);
      ctx.fillStyle = isTrue && nearLamp ? '#7c1a18' : '#3a3430';
      ctx.fillRect(-18, -88, 36, 86);
      ctx.fillStyle = '#e8dfd0';
      ctx.beginPath();
      ctx.arc(0, -104, 15, 0, Math.PI * 2);
      ctx.fill();
      if (isTrue && nearLamp) {
        ctx.strokeStyle = '#ff4438';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-16, -80);
        ctx.lineTo(16, -24);
        ctx.moveTo(16, -80);
        ctx.lineTo(-16, -24);
        ctx.stroke();
      }
      ctx.fillStyle = isTrue && nearLamp ? '#ffaba2' : '#d6c2a2';
      ctx.font = 'bold 12px "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText(isTrue && nearLamp ? '真核纸替（血线显现）' : ef.label, 0, -128);
      ctx.restore();
    });
  }

  // Player & Black Cat in Hall
  const pp = project(playerX, playerZ);
  const cp = project(playerX - 0.9, playerZ + 0.3);

  // Oil lamp aura around player
  const auraR = (lampBoost ? 240 : 165) * pp.scale;
  const lg = ctx.createRadialGradient(pp.sx, pp.sy - 48 * pp.scale, 8, pp.sx, pp.sy - 48 * pp.scale, auraR);
  lg.addColorStop(0, 'rgba(255, 206, 118, 0.34)');
  lg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(pp.sx, pp.sy - 48 * pp.scale, auraR, 0, Math.PI * 2);
  ctx.fill();

  if (catSprite) {
    const ch = 56 * cp.scale;
    ctx.drawImage(catSprite, cp.sx - ch * 0.5, cp.sy - ch, ch, ch);
  }
  if (playerSprite) {
    const ph = 148 * pp.scale;
    ctx.save();
    ctx.translate(pp.sx, pp.sy);
    if (playerFlipX) ctx.scale(-1, 1);
    ctx.drawImage(playerSprite, -ph * 0.5, -ph, ph, ph);
    ctx.restore();
  }
}
