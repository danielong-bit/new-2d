export {generateNormalAndRoughnessMaps} from './facadeMaps';
export type CoreLayerKey =
  | 'far_mountains'
  | 'fg_lanterns'
  | 'fp_hand_lantern'
  | 'shop_noodle'
  | 'shop_apothecary'
  | 'shop_paper'
  | 'house_lin_gate'
  | 'house_filler_wall';

export type BuildingAssetId =
  | 'shop_noodle'
  | 'shop_apothecary'
  | 'shop_paper'
  | 'house_lin_gate'
  | 'house_filler_wall'
  | 'shop_flower'
  | 'archway_gate'
  | 'school_hall'
  | 'mystery_mansion'
  | 'pier_booth'
  | 'graveyard_shrine'
  | 'temple_gate'
  | 'temple_hall';

export type ForegroundPieceKey =
  | 'willow'
  | 'pillar'
  | 'whiteLanternA'
  | 'whiteLanternB'
  | 'redLantern';

export interface ProcessedSpriteCanvas {
  canvas: HTMLCanvasElement;
  blurred?: HTMLCanvasElement;
  width: number;
  height: number;
}

export interface LayerAssetStatus {
  key: string;
  label: string;
  category: 'backdrop' | 'foreground' | 'firstPerson' | 'building' | 'customBuilding' | 'room';
  loaded: boolean;
  custom: boolean;
  sourceUrl: string;
  width: number;
  height: number;
  previewUrl?: string;
}

export interface LoadedLayerBundle {
  farMountains: ProcessedSpriteCanvas | null;
  fpHandLantern: ProcessedSpriteCanvas | null;
  fgPieces: Partial<Record<ForegroundPieceKey, ProcessedSpriteCanvas>>;
  buildings: Partial<Record<string, ProcessedSpriteCanvas>>;
  rooms: Partial<Record<string, string>>;
  statuses: Record<string, LayerAssetStatus>;
  version: number;
}

interface CoreAssetSpec {
  key: CoreLayerKey;
  label: string;
  category: LayerAssetStatus['category'];
  basePath: string;
  fallbackUrl: string;
  maxWidth: number;
  mode: 'mountains' | 'fg' | 'fp_lantern' | 'building';
}

export const CORE_LAYER_SPECS: CoreAssetSpec[] = [
  {
    key: 'far_mountains',
    label: '远山古寺宝塔水墨长卷',
    category: 'backdrop',
    basePath: './assets/layers/far_mountains',
    fallbackUrl: '/assets/aistudio/far_mountains_a1bf64a7.png',
    maxWidth: 2200,
    mode: 'mountains',
  },
  {
    key: 'fg_lanterns',
    label: '前景 5 件套横条（垂柳/木柱/丧灯/红灯）',
    category: 'foreground',
    basePath: './assets/layers/fg_lanterns',
    fallbackUrl: '/assets/aistudio/fg_lanterns_8e2ecfab.png',
    maxWidth: 2200,
    mode: 'fg',
  },
  {
    key: 'fp_hand_lantern',
    label: '第一人称黑袖右手提黄铜油灯',
    category: 'firstPerson',
    basePath: './assets/layers/fp_hand_lantern',
    fallbackUrl: '/assets/aistudio/fp_hand_lantern_2a2ab9cb.png',
    maxWidth: 1600,
    mode: 'fp_lantern',
  },
  {
    key: 'shop_noodle',
    label: '趙記茶面攤（二层木廊+蒸笼）',
    category: 'building',
    basePath: './assets/layers/buildings/shop_noodle',
    fallbackUrl: '/assets/aistudio/shop_noodle_d42cb19e.png',
    maxWidth: 1480,
    mode: 'building',
  },
  {
    key: 'shop_apothecary',
    label: '百草堂药铺（黑葫芦+百子柜）',
    category: 'building',
    basePath: './assets/layers/buildings/shop_apothecary',
    fallbackUrl: '/assets/aistudio/shop_apothecary_4e7e0523.png',
    maxWidth: 1480,
    mode: 'building',
  },
  {
    key: 'shop_paper',
    label: '陰德紙扎鋪（白奠灯+纸人纸马）',
    category: 'building',
    basePath: './assets/layers/buildings/shop_paper',
    fallbackUrl: '/assets/aistudio/shop_paper_a8527b51.png',
    maxWidth: 1480,
    mode: 'building',
  },
  {
    key: 'house_lin_gate',
    label: '林家老宅朱漆大门（撕裂囍字+石狮）',
    category: 'building',
    basePath: './assets/layers/buildings/house_lin_gate',
    fallbackUrl: '/assets/aistudio/house_lin_gate_b03b9455.png',
    maxWidth: 1480,
    mode: 'building',
  },
  {
    key: 'house_filler_wall',
    label: '马头墙封门老民居（通用街屋）',
    category: 'building',
    basePath: './assets/layers/buildings/house_filler_wall',
    fallbackUrl: '/assets/aistudio/house_filler_wall_0048df55.png',
    maxWidth: 1480,
    mode: 'building',
  },
];

export const EXTRA_BUILDING_SLOTS: Array<{ id: BuildingAssetId; label: string }> = [
  { id: 'shop_flower', label:'幽蘭花鋪' },
  { id: 'archway_gate', label: '⑨ 入镇牌坊（自定义贴纸槽）' },
  { id: 'school_hall', label: '③ 灵佛小学教学楼（自定义贴纸槽）' },
  { id: 'mystery_mansion', label: '④ 枯藤神秘老宅（自定义贴纸槽）' },
  { id: 'pier_booth', label: '⑦ 青雾渡口售票亭（自定义贴纸槽）' },
  { id: 'graveyard_shrine', label: '⑧ 乱葬岗旧义庄（自定义贴纸槽）' },
  { id: 'temple_gate', label: '② 密宗古刹山门（自定义贴纸槽）' },
  { id: 'temple_hall', label: '② 大雄宝殿正门（自定义贴纸槽）' },
];

export const MULTI_ROOM_SKIN_SLOTS: Array<{ id: string; label: string }> = [
  { id: 'paper_shop_foyer', label: '⑥ 纸扎铺 · 铺前迎客廊' },
  { id: 'paper_shop_counter', label: '⑥ 纸扎铺 · 柜台辨伪厅' },
  { id: 'paper_shop_workbench', label: '⑥ 纸扎铺 · 红线工作台' },
  { id: 'paper_shop_backroom', label: '⑥ 纸扎铺 · 阴冷后堂暗库' },
  { id: 'lin_house_porch', label: '⑤ 林家老宅 · 朱漆门廊' },
  { id: 'lin_house_altar', label: '⑤ 林家老宅 · 正堂供桌' },
  { id: 'lin_house_bedroom', label: '⑤ 林家老宅 · 尘封旧厢房' },
  { id: 'school_corridor', label: '③ 古镇学校 · 绿灯走廊' },
  { id: 'school_classroom', label: '③ 古镇学校 · 民国教室' },
  { id: 'school_gate_alley', label: '③ 古镇学校 · 西墙铁门道' },
  { id: 'mystery_hall', label: '④ 神秘老宅 · 枯藤门厅' },
  { id: 'mystery_study', label: '④ 神秘老宅 · 智净书案' },
  { id: 'mystery_shrine', label: '④ 神秘老宅 · 尘封秘龛' },
  { id: 'temple_gate_room', label: '② 密宗古刹 · 山门前殿' },
  { id: 'temple_censer', label: '② 密宗古刹 · 内院青铜炉' },
  { id: 'temple_well', label: '② 密宗古刹 · 后院古井' },
];

/**
 * Strict neon green-screen removal that 100% preserves dark-green willow leaves,
 * distant mountain pines, and mossy roof tiles while eliminating bright #00ff00
 * backdrops and semi-transparent neon fringes.
 */
export function removeNeonGreenScreen(
  img: HTMLImageElement,
  mode: 'mountains' | 'fg' | 'fp_lantern' | 'building',
  maxWidth = 1600
): HTMLCanvasElement {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const scale = natW > maxWidth ? maxWidth / natW : 1;
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);

  const frame = ctx.getImageData(0, 0, w, h);
  const d = frame.data;

  // Pass 1: Strict neon green knockout + smooth halo edge feathering + foliage-safe despill
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const a = d[i + 3];
    if (a === 0) continue;

    const maxRB = r > b ? r : b;
    const excess = g - maxRB;

    // 1. Primary strict neon green backdrop knockout (preserves dark foliage & moss where g <= 165 or excess <= 80)
    if (g > 165 && r < 115 && b < 115 && excess > 80) {
      d[i + 3] = 0;
      continue;
    }

    // 2. Secondary neon green glow transition band (e.g. mist over neon green, lantern glow rim)
    // Dark willow leaves / roof moss / mountain pines have low g (< 128) or balanced r/b, so keep threshold high enough to protect them.
    if (g > 138 && excess > 34 && maxRB < 175) {
      // Compute smooth feather factor: 0 at safe foliage boundary, 1 at full neon screen
      const gStrength = Math.min(1, Math.max(0, (excess - 34) / 48));
      const neonFactor = Math.min(1, Math.max(0, (g - 138) / 42));
      const cut = gStrength * (0.45 + 0.55 * neonFactor);

      // For mountains mist & glowing lantern rims, smoothly blend alpha and warm/neutralize spill
      if (mode === 'mountains') {
        // Soft cloud mist sitting against neon green sky has higher R & B (~120..170)
        const mistKeep = maxRB > 108 ? Math.min(1, (maxRB - 105) / 68) : 0;
        const nextAlpha = a * Math.max(mistKeep * 0.65, 1 - cut);
        d[i + 3] = Math.round(Math.max(0, Math.min(255, nextAlpha)));
        d[i + 1] = Math.min(g, maxRB + 6);
      } else if (mode === 'fp_lantern') {
        // Preserve warm amber flame glow around the lantern glass while killing bright green spill
        const nextAlpha = a * (1 - cut);
        d[i + 3] = Math.round(Math.max(0, Math.min(255, nextAlpha)));
        const clampedG = Math.min(g, maxRB + 6);
        d[i] = Math.min(255, Math.round(r + Math.max(0, g - clampedG) * 0.22));
        d[i + 1] = clampedG;
        d[i + 2] = Math.max(0, Math.round(b * 0.92));
      } else {
        // Buildings & foreground (protect dark willow leaves with g < 138, despill bright neon fringe)
        const nextAlpha = a * (1 - cut);
        d[i + 3] = Math.round(Math.max(0, Math.min(255, nextAlpha)));
        d[i + 1] = Math.min(g, maxRB + 6);
      }
      continue;
    }

    // 3. Subtle despill ONLY on pixels with noticeable neon green contamination (leaving dark moss/willow lush)
    if (g > 85 && excess > 29 && g > maxRB * 1.45) {
      d[i + 1] = Math.min(g, maxRB + 6);
      if (mode === 'fp_lantern') {
        d[i] = Math.min(255, r + 10);
      }
    }
  }

  // Pass 2: 1-pixel fringe cleanup on border pixels touching fully transparent green-screen pixels
  // (removes any residual 1px lime halo on red lantern, hand, or roof eaves without touching interior foliage)
  const copyAlpha = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) copyAlpha[p] = d[p * 4 + 3];

  for (let y = 1; y < h - 1; y++) {
    const row = y * w;
    for (let x = 1; x < w - 1; x++) {
      const p = row + x;
      const a = copyAlpha[p];
      if (a <= 12) continue;
      const touchesVoid =
        copyAlpha[p - 1] < 20 ||
        copyAlpha[p + 1] < 20 ||
        copyAlpha[p - w] < 20 ||
        copyAlpha[p + w] < 20;
      if (!touchesVoid) continue;

      const idx = p * 4;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      const maxRB = r > b ? r : b;
      const excess = g - maxRB;

      if (mode === 'fg' && excess > 0) d[idx+1] = maxRB;
      if (g > 110 && excess > 16) {
        d[idx + 1] = Math.min(g, maxRB + (mode === "fg" ? 0 : 4));
        if (mode === 'fp_lantern') {
          d[idx] = Math.min(255, r + 14);
          d[idx + 1] = Math.min(255, d[idx + 1] + 5);
        }
        if (excess > 45 && g > 130) {
          d[idx + 3] = Math.round(a * 0.45);
        }
      }
    }
  }

  ctx.putImageData(frame, 0, 0);
  return canvas;
}

/**
 * Tightly trims transparent margins around a keyed canvas.
 * Ensures buildings rest flush on the ground horizon and fp_hand_lantern anchors cleanly to bottom-right.
 */
export function autoTrimCanvas(
  source: HTMLCanvasElement,
  alphaThreshold = 20,
  pad = 0
): ProcessedSpriteCanvas {
  const w = source.width;
  const h = source.height;
  const ctx = source.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { canvas: source, width: w, height: h };

  const d = ctx.getImageData(0, 0, w, h).data;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    const rowBase = y * w;
    for (let x = 0; x < w; x++) {
      if (d[(rowBase + x) * 4 + 3] > alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { canvas: source, width: w, height: h };
  }

  const x0 = Math.max(0, minX - pad);
  const y0 = Math.max(0, minY - pad);
  const cw = Math.min(w - x0, maxX - minX + 1 + pad * 2);
  const ch = Math.min(h - y0, maxY - minY + 1 + pad * 2);

  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const octx = out.getContext('2d');
  if (octx) octx.drawImage(source, x0, y0, cw, ch, 0, 0, cw, ch);

  return { canvas: out, width: cw, height: ch };
}

function createBlurredCopy(source: HTMLCanvasElement, blurPx = 1.8): HTMLCanvasElement {
  const pad = Math.ceil(blurPx * 3);
  const out = document.createElement('canvas');
  out.width = source.width + pad * 2;
  out.height = source.height + pad * 2;
  const ctx = out.getContext('2d');
  if (!ctx) return source;
  ctx.filter = `blur(${blurPx}px)`;
  ctx.drawImage(source, pad, pad);
  ctx.filter = 'none';
  return out;
}

/**
 * Automatically splits the horizontal `fg_lanterns` strip into 5 independent sprites
 * (`willow`, `pillar`, `whiteLanternA`, `whiteLanternB`, `redLantern`) using vertical
 * transparent-gap projection and tight per-sprite auto-trimming.
 */
export function splitFgLanternsStrip(
  keyedStrip: HTMLCanvasElement
): Partial<Record<ForegroundPieceKey, ProcessedSpriteCanvas>> {
  const w = keyedStrip.width;
  const h = keyedStrip.height;
  const ctx = keyedStrip.getContext('2d', { willReadFrequently: true });
  if (!ctx) return {};

  const d = ctx.getImageData(0, 0, w, h).data;
  const colCounts = new Int32Array(w);
  for (let x = 0; x < w; x++) {
    let cnt = 0;
    for (let y = 0; y < h; y++) {
      if (d[(y * w + x) * 4 + 3] > 24) cnt++;
    }
    colCounts[x] = cnt;
  }

  // Extract contiguous non-empty horizontal spans separated by transparent vertical gaps
  const spans: Array<{ start: number; end: number; mass: number }> = [];
  let inSpan = false;
  let start = 0;
  let mass = 0;
  const gapTolerance = Math.max(4, Math.round(w * 0.004));
  let gapRun = 0;

  for (let x = 0; x < w; x++) {
    if (colCounts[x] > 2) {
      if (!inSpan) {
        inSpan = true;
        start = x;
        mass = 0;
      }
      mass += colCounts[x];
      gapRun = 0;
    } else if (inSpan) {
      gapRun++;
      if (gapRun >= gapTolerance) {
        const end = x - gapRun;
        if (end - start >= 12 && mass > 120) {
          spans.push({ start, end, mass });
        }
        inSpan = false;
        gapRun = 0;
      }
    }
  }
  if (inSpan) {
    const end = w - 1;
    if (end - start >= 12 && mass > 120) spans.push({ start, end, mass });
  }

  // Merge small fragmented spans if > 5 (e.g. a dangling willow twig slightly separated from main branch)
  while (spans.length > 5) {
    let bestIdx = 0;
    let smallestGap = Infinity;
    for (let i = 0; i < spans.length - 1; i++) {
      const gap = spans[i + 1].start - spans[i].end;
      if (gap < smallestGap) {
        smallestGap = gap;
        bestIdx = i;
      }
    }
    spans[bestIdx] = {
      start: spans[bestIdx].start,
      end: spans[bestIdx + 1].end,
      mass: spans[bestIdx].mass + spans[bestIdx + 1].mass,
    };
    spans.splice(bestIdx + 1, 1);
  }

  // Fallback equal slices only if an unexpected custom strip has fewer than 5 spans
  const keys: ForegroundPieceKey[] = ['willow', 'pillar', 'whiteLanternA', 'whiteLanternB', 'redLantern'];
  const result: Partial<Record<ForegroundPieceKey, ProcessedSpriteCanvas>> = {};
  const finalSpans =
    spans.length === 5
      ? spans
      : keys.map((_, idx) => ({
          start: Math.floor((idx * w) / 5),
          end: Math.floor(((idx + 1) * w) / 5) - 1,
          mass: 1,
        }));

  finalSpans.forEach((span, idx) => {
    const key = keys[idx];
    const sw = Math.max(1, span.end - span.start + 1);
    const slice = document.createElement('canvas');
    slice.width = sw;
    slice.height = h;
    const sctx = slice.getContext('2d');
    if (sctx) sctx.drawImage(keyedStrip, span.start, 0, sw, h, 0, 0, sw, h);
    const trimmed = autoTrimCanvas(slice, 20, 2);
    const blurPx = key === 'pillar' ? 2.1 : key === 'willow' ? 1.5 : 1.7;
    trimmed.blurred = createBlurredCopy(trimmed.canvas, blurPx);
    result[key] = trimmed;
  });

  return result;
}

export function localLayerUrl(path:string){
  return (globalThis as {lingfoArt?:Record<string,string>}).lingfoArt?.[path] ?? path;
}

function loadImageWithCandidates(urls: string[]): Promise<{ img: HTMLImageElement; url: string }> {
  return new Promise((resolve, reject) => {
    let idx = 0;
    const tryNext = () => {
      if (idx >= urls.length) return reject(new Error(`All asset candidates failed: ${urls.join(', ')}`));
      const url = urls[idx++];
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve({ img, url });
      img.onerror = tryNext;
      img.src = localLayerUrl(url);
    };
    tryNext();
  });
}

function makeThumbnail(canvas: HTMLCanvasElement, maxDim = 180): string {
  const s = Math.min(1, maxDim / Math.max(canvas.width, canvas.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(canvas.width * s));
  c.height = Math.max(1, Math.round(canvas.height * s));
  const ctx = c.getContext('2d');
  if (ctx) ctx.drawImage(canvas, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

// ── Singleton Live Asset Manager with F9 Hot-Swap Support ──
class LayerAssetManager {
  private bundle: LoadedLayerBundle = {
    farMountains: null,
    fpHandLantern: null,
    fgPieces: {},
    buildings: {},
    rooms: {},
    statuses: {},
    version: 0,
  };
  private listeners = new Set<(b: LoadedLayerBundle) => void>();
  private initialized = false;

  constructor() {
    for (const spec of CORE_LAYER_SPECS) {
      this.bundle.statuses[spec.key] = {
        key: spec.key,
        label: spec.label,
        category: spec.category,
        loaded: false,
        custom: false,
        sourceUrl: `${spec.basePath}.png`,
        width: 0,
        height: 0,
      };
    }
    for (const slot of EXTRA_BUILDING_SLOTS) {
      this.bundle.statuses[slot.id] = {
        key: slot.id,
        label: slot.label,
        category: 'customBuilding',
        loaded: false,
        custom: false,
        sourceUrl: `./assets/layers/buildings/${slot.id}.png`,
        width: 0,
        height: 0,
      };
    }
  }

  public getBundle(): LoadedLayerBundle {
    return this.bundle;
  }

  public subscribe(fn: (b: LoadedLayerBundle) => void): () => void {
    this.listeners.add(fn);
    this.ensureLoaded();
    fn(this.bundle);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    this.bundle = { ...this.bundle, version: this.bundle.version + 1 };
    this.listeners.forEach((fn) => fn(this.bundle));
  }

  public ensureLoaded() {
    if (this.initialized || typeof document === 'undefined') return;
    this.initialized = true;

    // Load all 8 core 8K assets asynchronously so boot stays instant and 60fps
    CORE_LAYER_SPECS.forEach((spec) => {
      const candidates = [`${spec.basePath}.png`, `${spec.basePath}.jpg`, spec.fallbackUrl];
      loadImageWithCandidates(candidates)
        .then(({ img, url }) => {
          this.ingestCoreAsset(spec, img, url, false);
        })
        .catch(() => {
          // Graceful procedural fallback inside Parallax25DWorld if offline file missing
        });
    });

    // Silently probe optional extra building replacement slots (`layers/buildings/{id}.png|.jpg`)
    EXTRA_BUILDING_SLOTS.forEach((slot) => {
      const candidates = [
        `./assets/layers/buildings/${slot.id}.png`,
        `./assets/layers/buildings/${slot.id}.jpg`,
      ];
      loadImageWithCandidates(candidates)
        .then(({ img, url }) => {
          this.ingestBuildingSlot(slot.id, slot.label, img, url, false);
        })
        .catch(() => {
          // Optional slot not present yet — procedural dark-folklore building renders seamlessly
        });
    });
  }

  private ingestCoreAsset(spec: CoreAssetSpec, img: HTMLImageElement, url: string, isCustom: boolean) {
    const keyed = removeNeonGreenScreen(img, spec.mode, 8192);

    if (spec.key === 'far_mountains') {
      // Trim only bottom empty space if any, keep full width for seamless mirrored scrolling
      const proc: ProcessedSpriteCanvas = { canvas: keyed, width: keyed.width, height: keyed.height };
      this.bundle.farMountains = proc;
      this.bundle.statuses[spec.key] = {
        key: spec.key,
        label: spec.label,
        category: spec.category,
        loaded: true,
        custom: isCustom,
        sourceUrl: url,
        width: img.naturalWidth,
        height: img.naturalHeight,
        previewUrl: makeThumbnail(keyed, 200),
      };
    } else if (spec.key === 'fg_lanterns') {
      this.bundle.fgPieces = splitFgLanternsStrip(keyed);
      this.bundle.statuses[spec.key] = {
        key: spec.key,
        label: spec.label,
        category: spec.category,
        loaded: true,
        custom: isCustom,
        sourceUrl: url,
        width: img.naturalWidth,
        height: img.naturalHeight,
        previewUrl: makeThumbnail(keyed, 220),
      };
    } else if (spec.key === 'fp_hand_lantern') {
      const trimmed = autoTrimCanvas(keyed, 18, 0);
      this.bundle.fpHandLantern = trimmed;
      this.bundle.statuses[spec.key] = {
        key: spec.key,
        label: spec.label,
        category: spec.category,
        loaded: true,
        custom: isCustom,
        sourceUrl: url,
        width: img.naturalWidth,
        height: img.naturalHeight,
        previewUrl: makeThumbnail(trimmed.canvas, 180),
      };
    } else {
      const trimmed = autoTrimCanvas(keyed, 22, 0);
      this.bundle.buildings[spec.key] = trimmed;
      this.bundle.statuses[spec.key] = {
        key: spec.key,
        label: spec.label,
        category: spec.category,
        loaded: true,
        custom: isCustom,
        sourceUrl: url,
        width: img.naturalWidth,
        height: img.naturalHeight,
        previewUrl: makeThumbnail(trimmed.canvas, 180),
      };
    }

    this.emit();
  }

  private ingestBuildingSlot(id: string, label: string, img: HTMLImageElement, url: string, isCustom: boolean) {
    const keyed = removeNeonGreenScreen(img, 'building', 8192);
    const trimmed = autoTrimCanvas(keyed, 22, 0);
    this.bundle.buildings[id] = trimmed;
    this.bundle.statuses[id] = {
      key: id,
      label,
      category: 'customBuilding',
      loaded: true,
      custom: isCustom,
      sourceUrl: url,
      width: img.naturalWidth,
      height: img.naturalHeight,
      previewUrl: makeThumbnail(trimmed.canvas, 180),
    };
    this.emit();
  }

  public async overrideLayerFromDataUrl(key: string, dataUrl: string): Promise<void> {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('图片读取失败'));
      img.src = dataUrl;
    });

    const coreSpec = CORE_LAYER_SPECS.find((s) => s.key === key);
    if (coreSpec) {
      this.ingestCoreAsset(coreSpec, img, '自定义热替换', true);
      return;
    }

    const extraSpec = EXTRA_BUILDING_SLOTS.find((s) => s.id === key);
    if (extraSpec) {
      this.ingestBuildingSlot(extraSpec.id, extraSpec.label, img, '自定义热替换', true);
      return;
    }

    // Paper Bride room skin hot-swap
    this.bundle.rooms[key] = dataUrl;
    const roomMeta = MULTI_ROOM_SKIN_SLOTS.find((r) => r.id === key);
    this.bundle.statuses[`room:${key}`] = {
      key: `room:${key}`,
      label: roomMeta?.label ?? key,
      category: 'room',
      loaded: true,
      custom: true,
      sourceUrl: '自定义热替换',
      width: img.naturalWidth,
      height: img.naturalHeight,
      previewUrl: dataUrl,
    };
    this.emit();
  }

  public resetLayer(key: string) {
    const coreSpec = CORE_LAYER_SPECS.find((s) => s.key === key);
    if (coreSpec) {
      const candidates = [`${coreSpec.basePath}.png`, `${coreSpec.basePath}.jpg`, coreSpec.fallbackUrl];
      loadImageWithCandidates(candidates)
        .then(({ img, url }) => this.ingestCoreAsset(coreSpec, img, url, false))
        .catch(() => {});
      return;
    }
    if (this.bundle.buildings[key]) {
      delete this.bundle.buildings[key];
      const extraSpec = EXTRA_BUILDING_SLOTS.find((s) => s.id === key);
      if (extraSpec) {
        this.bundle.statuses[key] = {
          key,
          label: extraSpec.label,
          category: 'customBuilding',
          loaded: false,
          custom: false,
          sourceUrl: `./assets/layers/buildings/${key}.png`,
          width: 0,
          height: 0,
        };
      }
      this.emit();
      return;
    }
    if (this.bundle.rooms[key]) {
      delete this.bundle.rooms[key];
      delete this.bundle.statuses[`room:${key}`];
      this.emit();
    }
  }
}

export const layerAssetManager = new LayerAssetManager();
