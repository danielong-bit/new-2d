import type { ZoneId, WalkPortal } from '../data/worldMap';
import type { OutdoorZoneId } from '../data/openWorld.data';
import type { HotspotDefinition } from '../data/questsAndGates';
import type { EngineSnapshot } from './townEngine.constants';
import type { MahaviraBossVisualState } from '../scenes/zoneMahaviraHall';
import type { BuildingAssetId, ForegroundPieceKey } from './layerAssetLoader';

export interface WorldEngineHandle {
  getPlayerPosition: () => { x: number; z: number };
  getMetrics: () => { geometries: number; textures: number; fps: number };
  getTelemetry: () => { geometries: number; textures: number; fps: number; x: number; y: number; z: number; yawDeg: number };
  setQuality: (q: 'high' | 'low') => void;
  setShowColliders: (v: boolean) => void;
  setScenicBench: (v: boolean) => void;
  petCat: () => void;
  triggerInteractionFromUI: () => void;
  syncMahaviraBoss: (visual: MahaviraBossVisualState) => void;
  previewAsset: (kind: string, url: string, scale?: number, offsetY?: number) => void;
  teleportWorld: (x: number, z: number) => void;
  toggleFirstPerson: (force?: boolean) => boolean;
  isFirstPerson: () => boolean;
  triggerDollyPortal: (portal: WalkPortal) => void;
}

export interface BuildingGlowPoint {
  /** Normalized 0..1 inside the trimmed building image */
  u: number;
  v: number;
  radius: number;
  color: 'warm' | 'red' | 'white' | 'green';
  intensity: number;
}

export interface PlacedBuilding {
  id: string;
  assetId: BuildingAssetId;
  /** Center X in world street pixels */
  x: number;
  /** Target height as fraction of viewport height (0.50..0.72) */
  heightRatio: number;
  /** Extra vertical sink into road horizon in pixels (positive = lower, e.g. house_lin_gate = 10) */
  sinkPx?: number;
  flipX?: boolean;
  /** Subtle warm/cool tint overlay to vary repeated filler houses */
  tint?: string;
  /** Optional procedural style when assetId is not one of the 5 core 8K buildings */
  proceduralKind?:
    | 'archway'
    | 'brick_alley'
    | 'courtyard_wall'
    | 'opera_stage'
    | 'school_building'
    | 'iron_gate_wall'
    | 'mystery_mansion'
    | 'canal_bridge'
    | 'pier_booth'
    | 'graveyard_shrine'
    | 'temple_gate'
    | 'temple_courtyard'
    | 'temple_mahavira_facade';
  label?: string;
  glows?: BuildingGlowPoint[];
}

export interface PlacedStreetProp {
  id: string;
  kind:
    | 'vending_machine'
    | 'postbox'
    | 'notice_board'
    | 'fortune_stall'
    | 'sugar_stall'
    | 'canal_bench'
    | 'checkin_board'
    | 'road_stele'
    | 'bronze_censer'
    | 'ancient_well'
    | 'grave_tablets'
    | 'canal_boat'
    | 'flagpole'
    | 'stone_lion'
    | 'lantern_post'
    | 'signpost';
  x: number;
  /** 0 = near shopfront, 1 = front road edge */
  depth: number;
  label?: string;
  direction?: 'left' | 'right' | 'forward';
}

export interface PlacedForegroundItem {
  piece: ForegroundPieceKey;
  /** Position in foreground parallax space (will be multiplied by parallaxFactor) */
  x: number;
  parallax: number;
  scale: number;
  phase: number;
}

export interface ZonePortalPlacement {
  portal: WalkPortal;
  /** X position on the long street in pixels */
  x: number;
  /** Depth 0..1 */
  depth: number;
  /** Visual style at the street edge or junction */
  style: 'arch_left' | 'arch_right' | 'alley_sign' | 'fog_wall' | 'iron_gate';
  targetStreetX?: number;
}

export interface ZoneHotspotPlacement {
  hotspotId: string;
  x: number;
  depth: number;
}

export interface ZoneNpcPlacement {
  npcId: string;
  x: number;
  depth: number;
}

export interface ZoneScrollLayout {
  zoneId: OutdoorZoneId;
  worldWidth: number;
  defaultSpawnX: number;
  defaultSpawnDepth: number;
  /** Road visual flavor */
  roadStyle: 'cobble' | 'canal' | 'school' | 'dirt_mist' | 'temple_stone';
  /** Horizon line ratio of viewport height (where buildings meet road) */
  horizonRatio: number;
  /** Walkable road bottom ratio of viewport height */
  roadBottomRatio: number;
  buildings: PlacedBuilding[];
  props: PlacedStreetProp[];
  foreground: PlacedForegroundItem[];
  hotspots: ZoneHotspotPlacement[];
  npcs: ZoneNpcPlacement[];
  portals: ZonePortalPlacement[];
  /** Map SVG anchor & span for real-time player pin on [M] map */
  mapStart: { mx: number; my: number };
  mapEnd: { mx: number; my: number };
}

export const BUILDING_DEFAULT_GLOWS: Partial<Record<BuildingAssetId, BuildingGlowPoint[]>> = {
  shop_noodle: [
    { u: 0.14, v: 0.59, radius: 68, color: 'warm', intensity: 0.72 },
    { u: 0.28, v: 0.69, radius: 72, color: 'warm', intensity: 0.8 },
    { u: 0.39, v: 0.68, radius: 58, color: 'warm', intensity: 0.65 },
    { u: 0.61, v: 0.68, radius: 58, color: 'warm', intensity: 0.65 },
    { u: 0.72, v: 0.69, radius: 74, color: 'red', intensity: 0.85 },
    { u: 0.86, v: 0.59, radius: 68, color: 'warm', intensity: 0.72 },
  ],
  shop_apothecary: [
    { u: 0.15, v: 0.65, radius: 64, color: 'red', intensity: 0.75 },
    { u: 0.27, v: 0.65, radius: 68, color: 'red', intensity: 0.82 },
    { u: 0.50, v: 0.76, radius: 112, color: 'warm', intensity: 0.9 },
    { u: 0.73, v: 0.65, radius: 68, color: 'red', intensity: 0.82 },
    { u: 0.85, v: 0.65, radius: 64, color: 'red', intensity: 0.75 },
  ],
  shop_paper: [
    { u: 0.20, v: 0.31, radius: 56, color: 'white', intensity: 0.72 },
    { u: 0.32, v: 0.31, radius: 56, color: 'white', intensity: 0.72 },
    { u: 0.68, v: 0.31, radius: 56, color: 'white', intensity: 0.72 },
    { u: 0.80, v: 0.31, radius: 56, color: 'white', intensity: 0.72 },
    { u: 0.20, v: 0.64, radius: 64, color: 'white', intensity: 0.82 },
    { u: 0.32, v: 0.64, radius: 64, color: 'white', intensity: 0.82 },
    { u: 0.50, v: 0.75, radius: 96, color: 'warm', intensity: 0.78 },
    { u: 0.68, v: 0.64, radius: 64, color: 'white', intensity: 0.82 },
    { u: 0.80, v: 0.64, radius: 64, color: 'white', intensity: 0.82 },
  ],
  house_lin_gate: [
    { u: 0.25, v: 0.45, radius: 82, color: 'white', intensity: 0.86 },
    { u: 0.75, v: 0.45, radius: 82, color: 'white', intensity: 0.86 },
    { u: 0.50, v: 0.35, radius: 74, color: 'warm', intensity: 0.55 },
  ],
  house_filler_wall: [
    { u: 0.41, v: 0.69, radius: 68, color: 'red', intensity: 0.82 },
    { u: 0.30, v: 0.43, radius: 44, color: 'warm', intensity: 0.42 },
    { u: 0.58, v: 0.43, radius: 44, color: 'warm', intensity: 0.42 },
  ],
};

function makeStandardForeground(worldWidth: number, mood: 'street' | 'funeral' | 'mist' | 'temple'): PlacedForegroundItem[] {
  const items: PlacedForegroundItem[] = [];
  const step = mood === 'street' ? 680 : 720;
  const seq: ForegroundPieceKey[] =
    mood === 'funeral'
      ? ['willow', 'whiteLanternA', 'pillar', 'whiteLanternB', 'willow', 'whiteLanternA']
      : mood === 'temple'
        ? ['pillar', 'redLantern', 'willow', 'whiteLanternB', 'pillar', 'redLantern']
        : mood === 'mist'
          ? ['willow', 'whiteLanternB', 'willow', 'whiteLanternA', 'pillar']
          : ['willow', 'redLantern', 'pillar', 'whiteLanternA', 'redLantern', 'willow', 'whiteLanternB', 'pillar'];

  let idx = 0;
  for (let wx = 260; wx < worldWidth - 200; wx += step) {
    const piece = seq[idx % seq.length];
    items.push({
      piece,
      x: wx + ((idx % 3) - 1) * 65,
      parallax: piece === 'pillar' ? 1.62 : piece === 'willow' ? 1.52 : 1.56,
      scale: piece === 'pillar' ? 1.02 : piece === 'willow' ? 0.92 : 0.78,
      phase: idx * 1.37,
    });
    idx++;
  }
  return items;
}

export const ZONE_SCROLL_LAYOUTS: Record<OutdoorZoneId, ZoneScrollLayout> = {
  // ⑨ 入镇牌坊 (3800px)
  zone_9_archway: {
    zoneId: 'zone_9_archway',
    worldWidth: 3800,
    defaultSpawnX: 1180,
    defaultSpawnDepth: 0.52,
    roadStyle: 'cobble',
    horizonRatio: 0.67,
    roadBottomRatio: 0.95,
    mapStart: { mx: 165, my: 605 },
    mapEnd: { mx: 345, my: 535 },
    buildings: [
      { id: 'arch_wall_l', assetId: 'house_filler_wall', x: 520, heightRatio: 0.54, tint: 'rgba(10,20,28,0.22)' },
      { id: 'arch_main', assetId: 'archway_gate', x: 1460, heightRatio: 0.68, proceduralKind: 'archway', label: '极乐灵佛坊' },
      { id: 'arch_wall_m', assetId: 'house_filler_wall', x: 2320, heightRatio: 0.58, flipX: true },
      { id: 'arch_wall_r', assetId: 'house_filler_wall', x: 3060, heightRatio: 0.60, tint: 'rgba(18,14,10,0.16)' },
      { id: 'arch_end', assetId: 'house_filler_wall', x: 3640, heightRatio: 0.56, flipX: true },
    ],
    props: [
      { id: 'p_stele', kind: 'road_stele', x: 1050, depth: 0.14, label: '修路功德碑' },
      { id: 'p_checkin', kind: 'checkin_board', x: 1940, depth: 0.16, label: '网红打卡牌' },
      { id: 'p_sign_lin', kind: 'signpost', x: 2880, depth: 0.22, label: '↘ 南巷 · 林家老宅', direction: 'forward' },
      { id: 'p_sign_street', kind: 'signpost', x: 3480, depth: 0.24, label: '→ ① 主要大街', direction: 'right' },
    ],
    foreground: makeStandardForeground(3800, 'mist'),
    hotspots: [
      { hotspotId: 'archway_warmth_stele', x: 1050, depth: 0.24 },
      { hotspotId: 'archway_checkin_board', x: 1940, depth: 0.26 },
    ],
    npcs: [],
    portals: [
      {
        x: 240, depth: 0.45, style: 'fog_wall',
        portal: {
          id: 'portal_archway_fog', label: '浓雾归途（已封死）', x: -10.8, z: 1.0, radius: 2.2, targetZone: null,
          blockedMessage: '浓雾像墙一样堵住了回去的路。灯火探入三寸便被吞没，隐约听见镇中传来低沉的铜钟余响。',
        },
      },
      {
        x: 2880, depth: 0.28, style: 'alley_sign', targetStreetX: 520,
        portal: { id: 'portal_archway_to_lin', label: '↘ 拐入南巷前往 ⑤ 林家老宅', x: 8.2, z: 3.1, radius: 2.0, targetZone: 'zone_5_lin_house' },
      },
      {
        x: 3560, depth: 0.48, style: 'arch_right', targetStreetX: 460,
        portal: { id: 'portal_archway_to_street', label: '→ 沿青石道前往 ① 主要大街', x: 10.8, z: 0.4, radius: 2.2, targetZone: 'zone_1_street' },
      },
    ],
  },

  // ① 超长主要大街 (6200px — 零空旷！百草堂、赵记茶面摊、马头墙封门民居、暗巷、古戏台、贩卖机肩并肩无缝排满！)
  zone_1_street: {
    zoneId: 'zone_1_street',
    worldWidth: 6200,
    defaultSpawnX: 1120,
    defaultSpawnDepth: 0.50,
    roadStyle: 'cobble',
    horizonRatio: 0.67,
    roadBottomRatio: 0.95,
    mapStart: { mx: 390, my: 375 },
    mapEnd: { mx: 695, my: 340 },
    buildings: [
      { id: 'st_fill_0', assetId: 'house_filler_wall', x: 340, heightRatio: 0.59, flipX: true, tint: 'rgba(12,20,28,0.16)' },
      { id: 'st_apothecary', assetId: 'shop_apothecary', x: 1160, heightRatio: 0.63 },
      { id: 'st_fill_1', assetId: 'house_filler_wall', x: 1960, heightRatio: 0.58, tint: 'rgba(20,16,12,0.10)' },
      { id: 'st_noodle', assetId: 'shop_noodle', x: 2780, heightRatio: 0.63 },
      { id: 'st_alley', assetId: 'house_filler_wall', x: 3460, heightRatio: 0.56, proceduralKind: 'brick_alley', label: '法线暗巷' },
      { id: 'st_fill_2', assetId: 'house_filler_wall', x: 4040, heightRatio: 0.60, flipX: true },
      { id: 'st_fill_3', assetId: 'house_filler_wall', x: 4780, heightRatio: 0.57, tint: 'rgba(14,18,24,0.18)' },
      { id: 'st_opera', assetId: 'house_filler_wall', x: 5480, heightRatio: 0.62, proceduralKind: 'opera_stage', label: '灵佛古戏台' },
      { id: 'st_fill_4', assetId: 'house_filler_wall', x: 6040, heightRatio: 0.58 },
    ],
    props: [
      { id: 'p_postbox', kind: 'postbox', x: 660, depth: 0.24, label: '民国绿邮筒' },
      { id: 'p_sugar', kind: 'sugar_stall', x: 1620, depth: 0.28, label: '杂货糖画摊' },
      { id: 'p_notice', kind: 'notice_board', x: 2240, depth: 0.20, label: '街道公告栏' },
      { id: 'p_vending', kind: 'vending_machine', x: 4420, depth: 0.22, label: '诡异贩卖机' },
      { id: 'p_fortune', kind: 'fortune_stall', x: 4920, depth: 0.28, label: '测字算命摊' },
      { id: 'p_sign_school', kind: 'signpost', x: 220, depth: 0.34, label: '← ③ 古镇学校', direction: 'left' },
      { id: 'p_sign_arch', kind: 'signpost', x: 520, depth: 0.72, label: '↙ ⑨ 入镇牌坊', direction: 'left' },
      { id: 'p_sign_lin', kind: 'signpost', x: 1960, depth: 0.24, label: '↓ ⑤ 林家老宅', direction: 'forward' },
      { id: 'p_sign_paper', kind: 'signpost', x: 4220, depth: 0.26, label: '↓ ⑥ 纸扎铺水巷', direction: 'forward' },
      { id: 'p_sign_temple', kind: 'signpost', x: 5980, depth: 0.34, label: '→ ② 密宗古刹', direction: 'right' },
    ],
    foreground: makeStandardForeground(6200, 'street'),
    hotspots: [
      { hotspotId: 'leisure_green_postbox', x: 660, depth: 0.32 },
      { hotspotId: 'street_warmth_herb_prescriptions', x: 930, depth: 0.26 },
      { hotspotId: 'street_apothecary_door', x: 1160, depth: 0.22 },
      { hotspotId: 'street_npc_sun_doctor', x: 1360, depth: 0.34 },
      { hotspotId: 'leisure_sugar_stall', x: 1620, depth: 0.34 },
      { hotspotId: 'leisure_notice_board', x: 2240, depth: 0.28 },
      { hotspotId: 'street_warmth_chalkboard', x: 2540, depth: 0.26 },
      { hotspotId: 'street_npc_zhao_noodle', x: 2860, depth: 0.34 },
      { hotspotId: 'street_alley_wall', x: 3460, depth: 0.22 },
      { hotspotId: 'street_npc_geng_watchman', x: 3780, depth: 0.34 },
      { hotspotId: 'street_vending_machine', x: 4420, depth: 0.28 },
      { hotspotId: 'leisure_fortune_stall', x: 4920, depth: 0.34 },
      { hotspotId: 'street_back_alley_door', x: 5180, depth: 0.24 },
      { hotspotId: 'leisure_opera_stage', x: 5500, depth: 0.32 },
    ],
    npcs: [
      { npcId: 'npc_sun_doctor', x: 1360, depth: 0.30 },
      { npcId: 'npc_zhao_noodle', x: 2860, depth: 0.30 },
      { npcId: 'npc_geng_watchman', x: 3780, depth: 0.30 },
    ],
    portals: [
      {
        x: 180, depth: 0.45, style: 'arch_left', targetStreetX: 3320,
        portal: { id: 'portal_street_to_school', label: '← 西行前往 ③ 古镇学校', x: -12.3, z: 0.2, radius: 2.1, targetZone: 'zone_3_school' },
      },
      {
        x: 520, depth: 0.78, style: 'alley_sign', targetStreetX: 3340,
        portal: { id: 'portal_street_to_archway', label: '↙ 返回 ⑨ 入镇牌坊', x: -10.4, z: 3.1, radius: 1.9, targetZone: 'zone_9_archway' },
      },
      {
        x: 1960, depth: 0.24, style: 'alley_sign', targetStreetX: 1900,
        portal: { id: 'portal_street_to_lin', label: '↓ 拐入南巷前往 ⑤ 林家老宅', x: -3.8, z: 3.1, radius: 1.9, targetZone: 'zone_5_lin_house' },
      },
      {
        x: 4220, depth: 0.26, style: 'alley_sign', targetStreetX: 1120,
        portal: { id: 'portal_street_to_paper', label: '↓ 南行前往 ⑥ 纸扎铺（青雾水巷）', x: 5.5, z: 3.1, radius: 1.9, targetZone: 'zone_6_paper_shop' },
      },
      {
        x: 6020, depth: 0.45, style: 'arch_right', targetStreetX: 460,
        portal: { id: 'portal_street_to_temple', label: '→ 北上山道前往 ② 密宗古刹', x: 12.6, z: 0.4, radius: 2.2, targetZone: 'zone_2_temple' },
      },
    ],
  },

  // ⑤ 林家老宅 (3800px — house_lin_gate 精装核心 + 两侧马头墙封门民居 + 石狮探出路面)
  zone_5_lin_house: {
    zoneId: 'zone_5_lin_house',
    worldWidth: 3800,
    defaultSpawnX: 1900,
    defaultSpawnDepth: 0.56,
    roadStyle: 'cobble',
    horizonRatio: 0.67,
    roadBottomRatio: 0.95,
    mapStart: { mx: 455, my: 515 },
    mapEnd: { mx: 595, my: 505 },
    buildings: [
      { id: 'lin_fill_0', assetId: 'house_filler_wall', x: 420, heightRatio: 0.58, flipX: true },
      { id: 'lin_fill_1', assetId: 'house_filler_wall', x: 1100, heightRatio: 0.59, tint: 'rgba(12,18,24,0.14)' },
      { id: 'lin_gate', assetId: 'house_lin_gate', x: 1920, heightRatio: 0.64, sinkPx: 11 },
      { id: 'lin_fill_2', assetId: 'house_filler_wall', x: 2740, heightRatio: 0.59, flipX: true },
      { id: 'lin_fill_3', assetId: 'house_filler_wall', x: 3440, heightRatio: 0.58, tint: 'rgba(16,14,18,0.16)' },
    ],
    props: [
      { id: 'p_lin_lion', kind: 'stone_lion', x: 1620, depth: 0.20, label: '风化石狮子' },
      { id: 'p_lin_bench', kind: 'canal_bench', x: 3060, depth: 0.30, label: '巷口垂柳石凳' },
      { id: 'p_lin_sign_st', kind: 'signpost', x: 1180, depth: 0.28, label: '↑ 返回 ① 主要大街', direction: 'forward' },
      { id: 'p_lin_sign_paper', kind: 'signpost', x: 3580, depth: 0.36, label: '→ ⑥ 纸扎铺水巷', direction: 'right' },
    ],
    foreground: makeStandardForeground(3800, 'funeral'),
    hotspots: [
      { hotspotId: 'lin_house_stone_lion', x: 1620, depth: 0.28 },
      { hotspotId: 'lin_house_main_door', x: 1920, depth: 0.24 },
      { hotspotId: 'lin_house_warmth_shoes', x: 2260, depth: 0.28 },
      { hotspotId: 'leisure_canal_bench', x: 3060, depth: 0.34 },
    ],
    npcs: [],
    portals: [
      {
        x: 200, depth: 0.45, style: 'arch_left', targetStreetX: 2880,
        portal: { id: 'portal_lin_to_archway', label: '← 西行前往 ⑨ 入镇牌坊', x: -9.8, z: 1.4, radius: 2.0, targetZone: 'zone_9_archway' },
      },
      {
        x: 1180, depth: 0.28, style: 'alley_sign', targetStreetX: 1960,
        portal: { id: 'portal_lin_to_street', label: '↑ 返回 ① 主要大街', x: 0.0, z: 3.4, radius: 1.9, targetZone: 'zone_1_street' },
      },
      {
        x: 3620, depth: 0.45, style: 'arch_right', targetStreetX: 460,
        portal: { id: 'portal_lin_to_paper', label: '→ 东行前往 ⑥ 纸扎铺', x: 9.8, z: 1.4, radius: 2.0, targetZone: 'zone_6_paper_shop' },
      },
    ],
  },

  // ⑥ 纸扎铺水巷 (4200px — 并排精装展示 house_lin_gate / house_filler_wall / shop_paper 陰德紙扎鋪 + 运河石桥)
  zone_6_paper_shop: {
    zoneId: 'zone_6_paper_shop',
    worldWidth: 4200,
    defaultSpawnX: 1120,
    defaultSpawnDepth: 0.52,
    roadStyle: 'canal',
    horizonRatio: 0.67,
    roadBottomRatio: 0.95,
    mapStart: { mx: 615, my: 535 },
    mapEnd: { mx: 755, my: 565 },
    buildings: [
      { id: 'pap_fill_0', assetId: 'house_filler_wall', x: 420, heightRatio: 0.58 },
      { id: 'pap_fill_1', assetId: 'house_filler_wall', x: 1140, heightRatio: 0.58, flipX: true, tint: 'rgba(10,20,26,0.18)' },
      { id: 'pap_fill_2', assetId: 'house_filler_wall', x: 1840, heightRatio: 0.59, tint: 'rgba(18,16,22,0.16)' },
      { id: 'pap_shop', assetId: 'shop_paper', x: 2660, heightRatio: 0.64 },
      { id: 'pap_bridge', assetId: 'house_filler_wall', x: 3560, heightRatio: 0.56, proceduralKind: 'canal_bridge', label: '青雾石拱桥' },
    ],
    props: [
      { id: 'p_pap_bench', kind: 'canal_bench', x: 1620, depth: 0.30, label: '青雾水巷石凳' },
      { id: 'p_pap_sign_st', kind: 'signpost', x: 1080, depth: 0.24, label: '↑ 北返 ① 主要大街', direction: 'forward' },
      { id: 'p_pap_sign_pier', kind: 'signpost', x: 3960, depth: 0.34, label: '→ 过桥前往 ⑦ 码头渡口', direction: 'right' },
    ],
    foreground: makeStandardForeground(4200, 'funeral'),
    hotspots: [
      { hotspotId: 'paper_shop_warmth_ledger', x: 1960, depth: 0.26 },
      { hotspotId: 'paper_shop_npc_sun', x: 2380, depth: 0.34 },
      { hotspotId: 'canal_paper_shop_door', x: 2680, depth: 0.24 },
    ],
    npcs: [
      { npcId: 'npc_sun_paper', x: 2380, depth: 0.30 },
    ],
    portals: [
      {
        x: 200, depth: 0.45, style: 'arch_left', targetStreetX: 3420,
        portal: { id: 'portal_paper_to_lin', label: '← 西行前往 ⑤ 林家老宅', x: -10.2, z: 1.0, radius: 2.0, targetZone: 'zone_5_lin_house' },
      },
      {
        x: 1080, depth: 0.26, style: 'alley_sign', targetStreetX: 4220,
        portal: { id: 'portal_paper_to_street', label: '↑ 北返 ① 主要大街', x: -6.2, z: 2.0, radius: 1.7, targetZone: 'zone_1_street' },
      },
      {
        x: 4000, depth: 0.45, style: 'arch_right', targetStreetX: 460,
        portal: { id: 'portal_paper_to_pier', label: '→ 过石桥前往 ⑦ 码头渡口', x: 10.2, z: 1.0, radius: 2.0, targetZone: 'zone_7_pier' },
      },
    ],
  },

  // ③ 古镇学校 (3800px)
  zone_3_school: {
    zoneId: 'zone_3_school',
    worldWidth: 3800,
    defaultSpawnX: 3180,
    defaultSpawnDepth: 0.50,
    roadStyle: 'school',
    horizonRatio: 0.67,
    roadBottomRatio: 0.95,
    mapStart: { mx: 195, my: 430 },
    mapEnd: { mx: 335, my: 415 },
    buildings: [
      { id: 'sch_gate', assetId: 'house_filler_wall', x: 460, heightRatio: 0.58, proceduralKind: 'iron_gate_wall', label: '西墙封锁铁门' },
      { id: 'sch_fill_0', assetId: 'house_filler_wall', x: 1120, heightRatio: 0.56, tint: 'rgba(10,28,22,0.20)' },
      { id: 'sch_hall', assetId: 'school_hall', x: 2040, heightRatio: 0.66, proceduralKind: 'school_building', label: '灵佛小学教学楼' },
      { id: 'sch_fill_1', assetId: 'house_filler_wall', x: 2980, heightRatio: 0.58, flipX: true },
      { id: 'sch_fill_2', assetId: 'house_filler_wall', x: 3580, heightRatio: 0.57 },
    ],
    props: [
      { id: 'p_flag', kind: 'flagpole', x: 1560, depth: 0.24, label: '锈蚀操场旗杆' },
      { id: 'p_sch_sign_st', kind: 'signpost', x: 3580, depth: 0.34, label: '→ 返回 ① 主要大街', direction: 'right' },
    ],
    foreground: makeStandardForeground(3800, 'mist'),
    hotspots: [
      { hotspotId: 'school_locked_iron_gate', x: 480, depth: 0.34 },
      { hotspotId: 'school_warmth_notebook', x: 1480, depth: 0.36 },
      { hotspotId: 'school_corridor_door', x: 2040, depth: 0.24 },
      { hotspotId: 'school_npc_shen_liang', x: 2540, depth: 0.34 },
    ],
    npcs: [
      { npcId: 'npc_shen_liang_school', x: 2540, depth: 0.30 },
    ],
    portals: [
      {
        x: 240, depth: 0.45, style: 'iron_gate', targetStreetX: 3320,
        portal: {
          id: 'portal_school_to_mystery', label: '← 穿过铁门前往 ④ 神秘老宅', x: -11.2, z: 0.8, radius: 2.1,
          targetZone: 'zone_4_mystery_house', requiresIronGate: true,
        },
      },
      {
        x: 3620, depth: 0.45, style: 'arch_right', targetStreetX: 460,
        portal: { id: 'portal_school_to_street', label: '→ 东返 ① 主要大街', x: 11.2, z: 1.4, radius: 2.1, targetZone: 'zone_1_street' },
      },
    ],
  },

  // ④ 神秘老宅 (3600px)
  zone_4_mystery_house: {
    zoneId: 'zone_4_mystery_house',
    worldWidth: 3600,
    defaultSpawnX: 3060,
    defaultSpawnDepth: 0.50,
    roadStyle: 'dirt_mist',
    horizonRatio: 0.67,
    roadBottomRatio: 0.95,
    mapStart: { mx: 112, my: 312 },
    mapEnd: { mx: 192, my: 328 },
    buildings: [
      { id: 'mys_fill_0', assetId: 'house_filler_wall', x: 520, heightRatio: 0.56, tint: 'rgba(8,14,18,0.34)' },
      { id: 'mys_mansion', assetId: 'mystery_mansion', x: 1620, heightRatio: 0.67, proceduralKind: 'mystery_mansion', label: '枯藤二层旧宅' },
      { id: 'mys_fill_1', assetId: 'house_filler_wall', x: 2560, heightRatio: 0.57, flipX: true, tint: 'rgba(10,16,20,0.28)' },
      { id: 'mys_wall_r', assetId: 'house_filler_wall', x: 3260, heightRatio: 0.55, proceduralKind: 'courtyard_wall' },
    ],
    props: [
      { id: 'p_mys_sign', kind: 'signpost', x: 3360, depth: 0.34, label: '→ 返回 ③ 古镇学校', direction: 'right' },
    ],
    foreground: makeStandardForeground(3600, 'funeral'),
    hotspots: [
      { hotspotId: 'mystery_house_study', x: 1620, depth: 0.24 },
      { hotspotId: 'mystery_warmth_copybook', x: 2380, depth: 0.28 },
    ],
    npcs: [],
    portals: [
      {
        x: 3420, depth: 0.45, style: 'arch_right', targetStreetX: 520,
        portal: { id: 'portal_mystery_to_school', label: '→ 穿回铁门返回 ③ 古镇学校', x: 10.2, z: 1.2, radius: 2.1, targetZone: 'zone_3_school' },
      },
    ],
  },

  // ⑦ 码头渡口 (3800px)
  zone_7_pier: {
    zoneId: 'zone_7_pier',
    worldWidth: 3800,
    defaultSpawnX: 720,
    defaultSpawnDepth: 0.50,
    roadStyle: 'canal',
    horizonRatio: 0.67,
    roadBottomRatio: 0.95,
    mapStart: { mx: 815, my: 635 },
    mapEnd: { mx: 965, my: 625 },
    buildings: [
      { id: 'pier_fill_0', assetId: 'house_filler_wall', x: 480, heightRatio: 0.57, tint: 'rgba(8,20,28,0.22)' },
      { id: 'pier_booth', assetId: 'pier_booth', x: 1360, heightRatio: 0.60, proceduralKind: 'pier_booth', label: '灵佛渡口售票亭' },
      { id: 'pier_fill_1', assetId: 'house_filler_wall', x: 2260, heightRatio: 0.55, flipX: true, tint: 'rgba(10,18,26,0.28)' },
      { id: 'pier_fill_2', assetId: 'house_filler_wall', x: 3260, heightRatio: 0.54, proceduralKind: 'courtyard_wall' },
    ],
    props: [
      { id: 'p_boat', kind: 'canal_boat', x: 2660, depth: 0.22, label: '青雾乌篷木舟' },
      { id: 'p_pier_sign_grave', kind: 'signpost', x: 3560, depth: 0.34, label: '→ ⑧ 荒山乱葬岗', direction: 'right' },
    ],
    foreground: makeStandardForeground(3800, 'mist'),
    hotspots: [
      { hotspotId: 'pier_ticket_booth', x: 1360, depth: 0.26 },
      { hotspotId: 'pier_laojiang_npc', x: 2140, depth: 0.34 },
      { hotspotId: 'pier_warmth_letter', x: 2760, depth: 0.30 },
    ],
    npcs: [
      { npcId: 'npc_jiang_boatman', x: 2140, depth: 0.30 },
    ],
    portals: [
      {
        x: 200, depth: 0.45, style: 'arch_left', targetStreetX: 3760,
        portal: { id: 'portal_pier_to_paper', label: '← 西返 ⑥ 纸扎铺（石拱桥）', x: -10.5, z: 1.2, radius: 2.1, targetZone: 'zone_6_paper_shop' },
      },
      {
        x: 3620, depth: 0.45, style: 'arch_right', targetStreetX: 480,
        portal: { id: 'portal_pier_to_graveyard', label: '→ 东上荒坡前往 ⑧ 荒山乱葬岗', x: 10.5, z: 1.2, radius: 2.1, targetZone: 'zone_8_graveyard' },
      },
    ],
  },

  // ⑧ 荒山乱葬岗 (4000px)
  zone_8_graveyard: {
    zoneId: 'zone_8_graveyard',
    worldWidth: 4000,
    defaultSpawnX: 720,
    defaultSpawnDepth: 0.52,
    roadStyle: 'dirt_mist',
    horizonRatio: 0.67,
    roadBottomRatio: 0.95,
    mapStart: { mx: 1055, my: 535 },
    mapEnd: { mx: 1145, my: 410 },
    buildings: [
      { id: 'grv_wall_0', assetId: 'house_filler_wall', x: 520, heightRatio: 0.50, proceduralKind: 'courtyard_wall' },
      { id: 'grv_shrine', assetId: 'graveyard_shrine', x: 2880, heightRatio: 0.61, proceduralKind: 'graveyard_shrine', label: '荒郊旧义庄' },
    ],
    props: [
      { id: 'p_grv_tablets', kind: 'grave_tablets', x: 1920, depth: 0.24, label: '无名木牌与四白灯' },
      { id: 'p_grv_sign_temple', kind: 'signpost', x: 3740, depth: 0.34, label: '→ 北行山径 · ② 密宗古刹', direction: 'right' },
    ],
    foreground: makeStandardForeground(4000, 'funeral'),
    hotspots: [
      { hotspotId: 'graveyard_warmth_tablets', x: 1120, depth: 0.28 },
      { hotspotId: 'graveyard_nameless_tablets', x: 1920, depth: 0.28 },
      { hotspotId: 'graveyard_charnel_silhouette', x: 2880, depth: 0.26 },
    ],
    npcs: [],
    portals: [
      {
        x: 200, depth: 0.45, style: 'arch_left', targetStreetX: 3360,
        portal: { id: 'portal_grave_to_pier', label: '← 西下返回 ⑦ 码头渡口', x: -11.0, z: 1.2, radius: 2.1, targetZone: 'zone_7_pier' },
      },
      {
        x: 3820, depth: 0.45, style: 'arch_right', targetStreetX: 3960,
        portal: { id: 'portal_grave_to_temple', label: '→ 北行山径前往 ② 密宗古刹', x: 11.0, z: 1.0, radius: 2.1, targetZone: 'zone_2_temple' },
      },
    ],
  },

  // ② 密宗古刹 (4600px — 山门、智净法师、青铜大香炉[无蒲团]、巍峨大雄宝殿大门、月洞门渗雾古井)
  zone_2_temple: {
    zoneId: 'zone_2_temple',
    worldWidth: 4600,
    defaultSpawnX: 760,
    defaultSpawnDepth: 0.54,
    roadStyle: 'temple_stone',
    horizonRatio: 0.67,
    roadBottomRatio: 0.95,
    mapStart: { mx: 755, my: 225 },
    mapEnd: { mx: 945, my: 180 },
    buildings: [
      { id: 'tmp_gate', assetId: 'temple_gate', x: 640, heightRatio: 0.64, proceduralKind: 'temple_gate', label: '密宗古刹山门' },
      { id: 'tmp_wall_l', assetId: 'house_filler_wall', x: 1460, heightRatio: 0.58, proceduralKind: 'temple_courtyard' },
      { id: 'tmp_mahavira', assetId: 'temple_hall', x: 2480, heightRatio: 0.70, proceduralKind: 'temple_mahavira_facade', label: '大雄宝殿' },
      { id: 'tmp_wall_r', assetId: 'house_filler_wall', x: 3560, heightRatio: 0.58, proceduralKind: 'temple_courtyard' },
      { id: 'tmp_fill_r', assetId: 'house_filler_wall', x: 4260, heightRatio: 0.56, flipX: true, tint: 'rgba(42,14,14,0.26)' },
    ],
    props: [
      { id: 'p_censer', kind: 'bronze_censer', x: 2240, depth: 0.34, label: '青铜大香炉' },
      { id: 'p_well', kind: 'ancient_well', x: 3640, depth: 0.28, label: '月洞门渗雾古井' },
    ],
    foreground: makeStandardForeground(4600, 'temple'),
    hotspots: [
      { hotspotId: 'temple_warmth_old_wishes', x: 1120, depth: 0.34 },
      { hotspotId: 'temple_npc_zhijing', x: 1680, depth: 0.34 },
      { hotspotId: 'temple_bronze_censer', x: 2240, depth: 0.38 },
      { hotspotId: 'temple_grand_hall_gate', x: 2660, depth: 0.22 },
      { hotspotId: 'temple_ancient_well', x: 3640, depth: 0.30 },
    ],
    npcs: [
      { npcId: 'npc_zhijing_monk', x: 1680, depth: 0.30 },
    ],
    portals: [
      {
        x: 200, depth: 0.48, style: 'arch_left', targetStreetX: 5720,
        portal: { id: 'portal_temple_to_street', label: '← 下山返回 ① 主要大街', x: -12.6, z: 3.0, radius: 2.2, targetZone: 'zone_1_street' },
      },
      {
        x: 4400, depth: 0.48, style: 'arch_right', targetStreetX: 3540,
        portal: { id: 'portal_temple_to_graveyard', label: '→ 东行山径前往 ⑧ 荒山乱葬岗', x: 12.6, z: 2.8, radius: 2.2, targetZone: 'zone_8_graveyard' },
      },
    ],
  },
};

export function resolveScrollSpawnX(zoneId: OutdoorZoneId, pendingSpawn: { x: number; z: number } | null): number {
  const layout = ZONE_SCROLL_LAYOUTS[zoneId];
  if (!pendingSpawn) return layout.defaultSpawnX;
  // Direct pixel spawn encoded when x > 60 (used by dolly portal transitions)
  if (pendingSpawn.x > 60) {
    return Math.max(120, Math.min(layout.worldWidth - 120, pendingSpawn.x));
  }
  // Legacy Three.js open-world coordinates (e.g. -75, -46, 36) fall back to default zone entrance
  if (Math.abs(pendingSpawn.x) > 16) {
    return layout.defaultSpawnX;
  }
  // Map local coordinate x ∈ [-14..14] proportionally onto the scroll street
  const norm = Math.max(0.08, Math.min(0.92, (pendingSpawn.x + 14) / 28));
  return Math.round(norm * layout.worldWidth);
}

/** Converts current zone + scroll X to continuous [M] InkMap pixel coordinates */
export function scrollPosToMapPixel(zoneId: ZoneId, scrollX: number): { mx: number; my: number } {
  if (zoneId === 'zone_2_mahavira_hall') return { mx: 908, my: 118 };
  const layout = ZONE_SCROLL_LAYOUTS[zoneId];
  const t = Math.max(0, Math.min(1, scrollX / Math.max(1, layout.worldWidth)));
  return {
    mx: layout.mapStart.mx + (layout.mapEnd.mx - layout.mapStart.mx) * t,
    my: layout.mapStart.my + (layout.mapEnd.my - layout.mapStart.my) * t,
  };
}

export type ParallaxEngineCallbacks = {
  onNearbyHotspotChange: (hotspot: HotspotDefinition | null, catAlert: boolean) => void;
  onNearbyPortalChange: (portal: WalkPortal | null) => void;
  onTriggerInteract: (hotspot: HotspotDefinition) => void;
  onTriggerPortal: (portal: WalkPortal) => void;
  onConsumePendingSpawn: () => void;
  onFirstPersonChange?: (active: boolean) => void;
};

export interface ParallaxWorldProps {
  snapshot: EngineSnapshot;
  equippedHandId: string | null;
  quality: 'high' | 'low';
  callbacks: ParallaxEngineCallbacks;
  onHandleReady: (handle: WorldEngineHandle | null) => void;
}
