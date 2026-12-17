import React, { useEffect, useRef } from 'react';
import { ZONE_BY_ID, WalkPortal } from '../data/worldMap';
import { isOutdoorZone, OutdoorZoneId } from '../data/openWorld.data';
import { HotspotDefinition, SCENE_HOTSPOTS, evaluateHotspotGate } from '../data/questsAndGates';
import { LEISURE_SPOTS } from '../data/leisureSpots';
import { CORE_NPCS, NPC_BY_ID, computeNpcStage } from '../data/npcs';
import { picture } from '../data/artBook';
import { LIN_WALK_SHEET_URL } from './chromaKey.utils';
import { loadNormalizedLinSheet, NormalizedSpriteSheet } from './SpriteSheetNormalizer';
import { createBlackCatSprites, createThreeStateNpcSprites, CatSpriteFrames, ThreeStateNpcSprites } from './pixelSprites';
import { layerAssetManager, LoadedLayerBundle } from './layerAssetLoader';
import { soundManager } from './soundManager';
import {
  ParallaxWorldProps,
  WorldEngineHandle,
  ZONE_SCROLL_LAYOUTS,
  ZonePortalPlacement,
  resolveScrollSpawnX,
} from './parallaxWorld.data';
import {
  LightSource2D,
  drawFirstPersonOverlay,
  drawLayer0Sky,
  drawLayer1Mountains,
  drawLayer2MidRoofs,
  drawLayer3Buildings,
  drawLayer5Foreground,
  drawMahaviraHallArena,
  drawPerspectiveFlagstoneRoad,
  drawPortalEdgeCue,
  drawStreetProp,
  drawTranslucentLightingMask,
} from './parallaxRenderers';
import type { MahaviraBossVisualState } from '../scenes/zoneMahaviraHall';

const HOTSPOT_BY_ID: Record<string, HotspotDefinition> = Object.fromEntries([
  ...SCENE_HOTSPOTS.map((h) => [h.id, h]),
  ...LEISURE_SPOTS.map((l) => [
    l.id,
    {
      id: l.id,
      zoneId: 'zone_1_street' as const,
      kind: 'inspect' as const,
      label: l.label,
      sublabel: l.sublabel,
      x: l.x,
      y: 1.4,
      z: l.z,
      interactRadius: l.radius,
    },
  ]),
]);

const MOVE_KEYS = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD',
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'ShiftLeft', 'ShiftRight',
]);

function getTextureCanvas(tex: { image: unknown } | undefined): HTMLCanvasElement | null {
  if (!tex || !tex.image) return null;
  if (tex.image instanceof HTMLCanvasElement) return tex.image;
  return null;
}

export const Parallax25DWorld: React.FC<ParallaxWorldProps> = ({
  snapshot,
  equippedHandId,
  quality,
  callbacks,
  onHandleReady,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;
  const equippedHandRef = useRef(equippedHandId);
  equippedHandRef.current = equippedHandId;
  const qualityRef = useRef(quality);
  qualityRef.current = quality;
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const lightCanvas = document.createElement('canvas');
    let disposed = false;
    let rafId = 0;

    // ── Live 8K Layers + Normalized Lin 12-frame Sheet + Black Cat + 7 Three-State NPCs ──
    let bundle: LoadedLayerBundle = layerAssetManager.getBundle();
    const unsubLayers = layerAssetManager.subscribe((next) => {
      bundle = next;
    });

    let linSheet: NormalizedSpriteSheet | null = null;
    let cancelLinLoad = loadNormalizedLinSheet(picture('sprites/lin_walk', LIN_WALK_SHEET_URL), (sheet) => {
      if (!disposed) linSheet = sheet;
    });

    const catFrames: CatSpriteFrames = createBlackCatSprites();
    const npcSpritesMap = new Map<string, ThreeStateNpcSprites>();
    for (const npc of CORE_NPCS) {
      npcSpritesMap.set(npc.id, createThreeStateNpcSprites(npc.spriteArchetype));
    }

    // ── Runtime State ──
    const keys = new Set<string>();
    const mouse = { nx: 0, ny: 0, sx: window.innerWidth * 0.5, sy: window.innerHeight * 0.5 };
    const smoothMouse = { nx: 0, ny: 0 };

    const initZone = snapshotRef.current.zoneId;
    const initialOutdoor = isOutdoorZone(initZone);
    const runtime = {
      activeZoneId: initZone,
      scrollX: initialOutdoor ? resolveScrollSpawnX(initZone, snapshotRef.current.pendingSpawn) : 0,
      depth: initialOutdoor ? ZONE_SCROLL_LAYOUTS[initZone].defaultSpawnDepth : 0.52,
      // Mahavira Hall arena coordinates (matches MahaviraBossController x∈[-7.5..7.5], z∈[-2.5..6.4])
      hallX: 0,
      hallZ: 4.8,
      cameraX: 0,
      facing: 'right' as 'front' | 'back' | 'left' | 'right',
      walkCycle: 0,
      isMoving: false,
      stepTimer: 0,
      // Cat follower state
      catX: 0,
      catDepth: 0.56,
      catFacing: 'right' as 'left' | 'right',
      catStep: 0,
      catAlert: false,
      petTimer: 0,
      scenicMode: false,
      showColliders: false,
      // First-person [V] camera blend (0 = third person, 1 = first person 1.28×)
      firstPersonTarget: false,
      firstPersonBlend: 0,
      headBobPhase: 0,
      headBobAmp: 0,
      // Spirit vision ink-ripple pulse
      prevSpirit: snapshotRef.current.isSpiritVision,
      spiritPulse: 0,
      // Dolly-In portal transition state
      dolly: {
        active: false,
        progress: 0,
        switched: false,
        portal: null as WalkPortal | null,
        targetStreetX: undefined as number | undefined,
      },
      // Nearby interactables
      nearestHotspot: null as HotspotDefinition | null,
      nearestPortal: null as ZonePortalPlacement | null,
      // Boss visuals
      bossVisual: {
        phase: 0,
        sealedAnchors: [false, false, false],
        trueEffigyIndex: 0,
        inspectedEffigies: [false, false, false],
        shockwave: { active: false, x: 0, z: 2.2, progress: 0, radius: 2.45 },
      } as MahaviraBossVisualState,
      // Telemetry
      fps: 60,
      frameCounter: 0,
      fpsTimer: performance.now(),
    };

    if (initialOutdoor) {
      runtime.catX = runtime.scrollX - 92;
      runtime.catDepth = Math.min(0.92, runtime.depth + 0.06);
      runtime.cameraX = Math.max(0, runtime.scrollX - window.innerWidth * 0.5);
    }

    const triggerDollyTransition = (placement: ZonePortalPlacement) => {
      const portal = placement.portal;
      if (runtime.dolly.active) return;
      if (!portal.targetZone) {
        callbacksRef.current.onTriggerPortal(portal);
        return;
      }
      if (portal.requiresIronGate && !snapshotRef.current.schoolIronGateUnlocked) {
        const ironSpot = HOTSPOT_BY_ID['school_locked_iron_gate'];
        if (ironSpot) callbacksRef.current.onTriggerInteract(ironSpot);
        return;
      }
      soundManager.playStep(true);
      soundManager.playPaperRustle();
      runtime.dolly = {
        active: true,
        progress: 0,
        switched: false,
        portal,
        targetStreetX: placement.targetStreetX,
      };
    };

    // ── Expose WorldEngineHandle for App, TownMapModal, DevConsole, MahaviraBossController ──
    const handle: WorldEngineHandle = {
      getPlayerPosition: () => {
        if (!isOutdoorZone(snapshotRef.current.zoneId)) {
          return { x: runtime.hallX, z: runtime.hallZ };
        }
        return { x: runtime.scrollX, z: runtime.depth };
      },
      getMetrics: () => ({
        geometries: 6,
        textures: Object.values(bundle.statuses).filter((s) => s.loaded).length + 12,
        fps: runtime.fps,
      }),
      getTelemetry: () => ({
        geometries: 6,
        textures: Object.values(bundle.statuses).filter((s) => s.loaded).length + 12,
        fps: runtime.fps,
        x: isOutdoorZone(snapshotRef.current.zoneId) ? runtime.scrollX : runtime.hallX,
        y: runtime.depth,
        z: isOutdoorZone(snapshotRef.current.zoneId) ? runtime.depth : runtime.hallZ,
        yawDeg: runtime.firstPersonTarget ? 1 : 0,
      }),
      setQuality: (q) => {
        qualityRef.current = q;
      },
      setShowColliders: (v) => {
        runtime.showColliders = v;
      },
      setScenicBench: (v) => {
        runtime.scenicMode = v;
      },
      petCat: () => {
        runtime.petTimer = 1.2;
      },
      triggerInteractionFromUI: () => {
        if (runtime.nearestHotspot) callbacksRef.current.onTriggerInteract(runtime.nearestHotspot);
        else if (runtime.nearestPortal) triggerDollyTransition(runtime.nearestPortal);
      },
      syncMahaviraBoss: (visual) => {
        runtime.bossVisual = visual;
      },
      previewAsset: (kind, url) => {
        if (kind === 'player') {
          cancelLinLoad();
          const resolved = url || picture('sprites/lin_walk', LIN_WALK_SHEET_URL);
          cancelLinLoad = loadNormalizedLinSheet(resolved, (sheet) => {
            if (!disposed) linSheet = sheet;
          });
        } else if (url) {
          void layerAssetManager.overrideLayerFromDataUrl(kind, url);
        }
      },
      teleportWorld: (x, z) => {
        if (!isOutdoorZone(snapshotRef.current.zoneId)) {
          runtime.hallX = Math.max(-7.4, Math.min(7.4, x));
          runtime.hallZ = Math.max(-2.2, Math.min(6.4, z));
          return;
        }
        const layout = ZONE_SCROLL_LAYOUTS[snapshotRef.current.zoneId];
        runtime.scrollX = Math.max(120, Math.min(layout.worldWidth - 120, x));
        runtime.depth = Math.max(0.12, Math.min(0.92, z));
        runtime.catX = runtime.scrollX - 90;
        runtime.scenicMode = false;
      },
      toggleFirstPerson: (force) => {
        if (!isOutdoorZone(snapshotRef.current.zoneId)) return false;
        const next = force !== undefined ? force : !runtime.firstPersonTarget;
        runtime.firstPersonTarget = next;
        soundManager.playPaperRustle();
        callbacksRef.current.onFirstPersonChange?.(next);
        return next;
      },
      isFirstPerson: () => runtime.firstPersonTarget,
      triggerDollyPortal: (portal) => {
        triggerDollyTransition({ portal, x: runtime.scrollX, depth: runtime.depth, style: 'alley_sign' });
      },
    };
    onHandleReady(handle);

    // ── Input Listeners ──
    const onResize = () => {
      const dpr = qualityRef.current === 'high' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };
    onResize();

    const onKeyDown = (e: KeyboardEvent) => {
      if (snapshotRef.current.isPaused || e.defaultPrevented || runtime.dolly.active) return;
      if (MOVE_KEYS.has(e.code)) {
        keys.add(e.code);
        runtime.scenicMode = false;
      }
      if (!e.repeat && (e.code === 'KeyE' || e.code === 'Space')) {
        if (runtime.nearestHotspot) {
          e.preventDefault();
          callbacksRef.current.onTriggerInteract(runtime.nearestHotspot);
        } else if (runtime.nearestPortal) {
          e.preventDefault();
          triggerDollyTransition(runtime.nearestPortal);
        }
      } else if (!e.repeat && (e.code === 'KeyW' || e.code === 'ArrowUp')) {
        // Walking forward into a junction archway/signpost triggers seamless dolly-in transition
        if (runtime.nearestPortal && !runtime.nearestHotspot && runtime.depth <= 0.38) {
          e.preventDefault();
          triggerDollyTransition(runtime.nearestPortal);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
    const onBlur = () => keys.clear();
    const onPointerMove = (e: PointerEvent) => {
      mouse.sx = e.clientX;
      mouse.sy = e.clientY;
      mouse.nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      mouse.ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // ── Main 60FPS Game Loop ──
    let lastTs = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      const snap = snapshotRef.current;
      const outdoor = isOutdoorZone(snap.zoneId);

      // Sync zone change / pending spawn
      if (snap.zoneId !== runtime.activeZoneId || snap.pendingSpawn) {
        runtime.activeZoneId = snap.zoneId;
        if (isOutdoorZone(snap.zoneId)) {
          const layout = ZONE_SCROLL_LAYOUTS[snap.zoneId];
          runtime.scrollX = resolveScrollSpawnX(snap.zoneId, snap.pendingSpawn);
          runtime.depth = layout.defaultSpawnDepth;
          runtime.catX = runtime.scrollX - 92;
          runtime.catDepth = Math.min(0.92, runtime.depth + 0.05);
          runtime.cameraX = Math.max(0, Math.min(Math.max(0, layout.worldWidth - window.innerWidth), runtime.scrollX - window.innerWidth * 0.5));
        } else {
          runtime.hallX = snap.pendingSpawn?.x ?? 0;
          runtime.hallZ = snap.pendingSpawn?.z ?? 4.8;
          if (runtime.firstPersonTarget) {
            runtime.firstPersonTarget = false;
            callbacksRef.current.onFirstPersonChange?.(false);
          }
        }
        if (snap.pendingSpawn) callbacksRef.current.onConsumePendingSpawn();
        runtime.nearestHotspot = null;
        runtime.nearestPortal = null;
        callbacksRef.current.onNearbyHotspotChange(null, false);
        callbacksRef.current.onNearbyPortalChange(null);
      }

      if (snap.isPaused) keys.clear();

      // Spirit vision ink-ripple pulse
      if (snap.isSpiritVision !== runtime.prevSpirit) {
        runtime.prevSpirit = snap.isSpiritVision;
        if (snap.isSpiritVision) runtime.spiritPulse = 1.0;
        soundManager.playSpiritToggle(snap.isSpiritVision);
      }
      if (runtime.spiritPulse > 0) runtime.spiritPulse = Math.max(0, runtime.spiritPulse - dt * 2.4);

      // Smooth mouse parallax & 0.35s First-Person transition
      smoothMouse.nx += (mouse.nx - smoothMouse.nx) * Math.min(1, dt * 7);
      smoothMouse.ny += (mouse.ny - smoothMouse.ny) * Math.min(1, dt * 7);
      const fpTarget = outdoor && runtime.firstPersonTarget ? 1 : 0;
      const fpSpeed = dt / 0.35;
      if (runtime.firstPersonBlend < fpTarget) runtime.firstPersonBlend = Math.min(fpTarget, runtime.firstPersonBlend + fpSpeed);
      else if (runtime.firstPersonBlend > fpTarget) runtime.firstPersonBlend = Math.max(fpTarget, runtime.firstPersonBlend - fpSpeed);

      // Dolly-In Zoom transition progression
      if (runtime.dolly.active) {
        runtime.dolly.progress += dt * 2.25;
        if (runtime.dolly.progress >= 0.52 && !runtime.dolly.switched && runtime.dolly.portal) {
          runtime.dolly.switched = true;
          const p = runtime.dolly.portal;
          callbacksRef.current.onTriggerPortal({
            ...p,
            targetSpawn: runtime.dolly.targetStreetX !== undefined ? { x: runtime.dolly.targetStreetX, z: 0 } : p.targetSpawn,
          });
        }
        if (runtime.dolly.progress >= 1.0) {
          runtime.dolly.active = false;
          runtime.dolly.progress = 0;
          runtime.dolly.portal = null;
        }
      }

      // Movement update
      const dpr = qualityRef.current === 'high' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
      const vw = canvas.width / dpr;
      const vh = canvas.height / dpr;

      let moveX = 0;
      let moveY = 0;
      if (!snap.isPaused && !runtime.dolly.active) {
        if (keys.has('KeyA') || keys.has('ArrowLeft')) moveX -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) moveX += 1;
        if (keys.has('KeyW') || keys.has('ArrowUp')) moveY -= 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) moveY += 1;
      }
      const running = keys.has('ShiftLeft') || keys.has('ShiftRight');
      runtime.isMoving = moveX !== 0 || moveY !== 0;

      if (runtime.isMoving) {
        const len = Math.hypot(moveX, moveY) || 1;
        moveX /= len;
        moveY /= len;

        if (Math.abs(moveX) >= Math.abs(moveY)) {
          runtime.facing = moveX < 0 ? 'left' : 'right';
        } else {
          runtime.facing = moveY < 0 ? 'back' : 'front';
        }
        runtime.walkCycle += dt * (running ? 9.4 : 6.4);
        runtime.headBobPhase += dt * (running ? 11.2 : 7.8);
        runtime.headBobAmp += (1 - runtime.headBobAmp) * Math.min(1, dt * 10);

        runtime.stepTimer -= dt;
        if (runtime.stepTimer <= 0) {
          soundManager.playStep(running);
          runtime.stepTimer = running ? 0.27 : 0.40;
        }

        if (isOutdoorZone(snap.zoneId)) {
          const layout = ZONE_SCROLL_LAYOUTS[snap.zoneId];
          const speedX = running ? 500 : 320;
          const speedDepth = running ? 0.62 : 0.42;
          runtime.scrollX = Math.max(96, Math.min(layout.worldWidth - 96, runtime.scrollX + moveX * speedX * dt));
          runtime.depth = Math.max(0.10, Math.min(0.94, runtime.depth + moveY * speedDepth * dt));
        } else {
          const speed = running ? 6.6 : 4.4;
          runtime.hallX = Math.max(-7.2, Math.min(7.2, runtime.hallX + moveX * speed * dt));
          runtime.hallZ = Math.max(-1.6, Math.min(6.4, runtime.hallZ + moveY * speed * dt));
        }
      } else {
        runtime.walkCycle = 0;
        runtime.headBobAmp += (0 - runtime.headBobAmp) * Math.min(1, dt * 8);
      }

      if (runtime.petTimer > 0) runtime.petTimer = Math.max(0, runtime.petTimer - dt);

      // ── Render Frame ──
      ctx.save();
      ctx.scale(dpr, dpr);

      if (!outdoor) {
        // Mahavira Hall 3-Phase Boss Arena
        const row = runtime.facing === 'front' ? 0 : runtime.facing === 'back' ? 2 : 1;
        const col = runtime.isMoving ? Math.floor(runtime.walkCycle) % 4 : 0;
        const playerCanvas = linSheet ? getTextureCanvas(linSheet.frames[row]?.[col]) : null;
        const catTex = runtime.facing === 'left' ? catFrames.left[0] : catFrames.right[0];
        drawMahaviraHallArena(
          ctx,
          vw,
          vh,
          runtime.hallX,
          runtime.hallZ,
          playerCanvas,
          runtime.facing === 'left',
          getTextureCanvas(catTex),
          runtime.bossVisual,
          snap.isSpiritVision,
          snap.lampBoostActive,
          elapsed
        );

        // Proximity checks in Mahavira Hall
        const altarSpot = HOTSPOT_BY_ID['mahavira_altar_trigger'];
        const nearAltar = altarSpot && Math.hypot(runtime.hallX - altarSpot.x, runtime.hallZ - altarSpot.z) < 3.1 ? altarSpot : null;
        const exitPortal = ZONE_BY_ID.zone_2_mahavira_hall.portals[0];
        const nearExit = !nearAltar && Math.hypot(runtime.hallX - exitPortal.x, runtime.hallZ - exitPortal.z) < 2.2
          ? { portal: exitPortal, x: 0, depth: 0.9, style: 'alley_sign' as const }
          : null;

        if (nearAltar?.id !== runtime.nearestHotspot?.id) {
          runtime.nearestHotspot = nearAltar;
          callbacksRef.current.onNearbyHotspotChange(nearAltar, Boolean(nearAltar));
        }
        if (nearExit?.portal.id !== runtime.nearestPortal?.portal.id) {
          runtime.nearestPortal = nearExit;
          callbacksRef.current.onNearbyPortalChange(nearExit?.portal ?? null);
        }
      } else {
        // ── Outdoor 6-Layer 2.5D Parallax Long-Scroll World ──
        const layout = ZONE_SCROLL_LAYOUTS[snap.zoneId as OutdoorZoneId];
        const maxCamX = Math.max(0, layout.worldWidth - vw);
        const targetCamX = Math.max(0, Math.min(maxCamX, runtime.scrollX - vw * 0.5));
        runtime.cameraX += (targetCamX - runtime.cameraX) * Math.min(1, dt * 8.5);

        // Cat follows Lin Xiaozhan smoothly
        const desiredCatX = runtime.scrollX + (runtime.facing === 'left' ? 88 : -88);
        const desiredCatDepth = Math.min(0.92, runtime.depth + 0.05);
        const cdx = desiredCatX - runtime.catX;
        const cdd = desiredCatDepth - runtime.catDepth;
        if (Math.abs(cdx) > 8 || Math.abs(cdd) > 0.02) {
          runtime.catX += cdx * Math.min(1, dt * 4.2);
          runtime.catDepth += cdd * Math.min(1, dt * 4.2);
          if (Math.abs(cdx) > 4) runtime.catFacing = cdx < 0 ? 'left' : 'right';
          runtime.catStep += dt * 7;
        }

        // Hotspot & Portal Proximity Detection
        let foundHotspot: HotspotDefinition | null = null;
        let bestDist = 148;
        for (const hs of layout.hotspots) {
          const def = HOTSPOT_BY_ID[hs.hotspotId];
          if (!def) continue;
          const dist = Math.hypot(runtime.scrollX - hs.x, (runtime.depth - hs.depth) * 260);
          if (dist < bestDist) {
            bestDist = dist;
            foundHotspot = def;
          }
        }

        let foundPortal: ZonePortalPlacement | null = null;
        if (!foundHotspot) {
          let bestP = 158;
          for (const pp of layout.portals) {
            const dist = Math.hypot(runtime.scrollX - pp.x, (runtime.depth - pp.depth) * 240);
            if (dist < bestP) {
              bestP = dist;
              foundPortal = pp;
            }
          }
        }

        const nextAlert = Boolean(
          foundHotspot &&
            (foundHotspot.kind === 'puzzle_gate' ||
              foundHotspot.id === 'street_vending_machine' ||
              evaluateHotspotGate(foundHotspot, snap) === 'SURFACE_LOCKED')
        );

        if (foundHotspot?.id !== runtime.nearestHotspot?.id || nextAlert !== runtime.catAlert) {
          runtime.nearestHotspot = foundHotspot;
          runtime.catAlert = nextAlert;
          callbacksRef.current.onNearbyHotspotChange(foundHotspot, nextAlert);
        }
        if (foundPortal?.portal.id !== runtime.nearestPortal?.portal.id) {
          runtime.nearestPortal = foundPortal;
          callbacksRef.current.onNearbyPortalChange(foundPortal?.portal ?? null);
        }

        // Smooth eased camera zoom (First-Person 1.28× + Dolly-In transition + Scenic Bench pull-back)
        const easeFp = runtime.firstPersonBlend * runtime.firstPersonBlend * (3 - 2 * runtime.firstPersonBlend);
        const dollyZoom = runtime.dolly.active
          ? runtime.dolly.progress < 0.52
            ? 1 + (runtime.dolly.progress / 0.52) * 0.26
            : 1.26 - ((runtime.dolly.progress - 0.52) / 0.48) * 0.26
          : 1;
        const scenicScale = runtime.scenicMode ? 0.94 : 1;
        const zoom = (1 + easeFp * 0.28) * dollyZoom * scenicScale;
        const headBobY = easeFp > 0.05 ? Math.sin(runtime.headBobPhase * 2) * 6.5 * runtime.headBobAmp * easeFp : 0;

        const mouseOffsetX = -smoothMouse.nx * (18 + easeFp * 14);
        const mouseOffsetY = -smoothMouse.ny * (9 + easeFp * 8);
        const horizonY = Math.round(vh * layout.horizonRatio);
        const roadBottomY = Math.round(vh * layout.roadBottomRatio);
        const depthToY = (d: number) => horizonY + 18 + d * (roadBottomY - horizonY - 18);
        const depthToScale = (d: number) => 0.85 + d * 0.27; // 0.85× near shopfronts -> 1.12× near camera

        ctx.save();
        ctx.translate(vw * 0.5, vh * 0.56 + headBobY);
        ctx.scale(zoom, zoom);
        ctx.translate(-vw * 0.5, -vh * 0.56);

        // Layer 0: Sky & Crescent Moon (0.06×)
        drawLayer0Sky(ctx, vw, vh, horizonY, runtime.cameraX, mouseOffsetX, mouseOffsetY, snap.weather, snap.isSpiritVision, elapsed);

        // Layer 1: Far Mountains & Ancient Pagoda Scroll (0.22×)
        drawLayer1Mountains(ctx, vw, vh, horizonY, runtime.cameraX, mouseOffsetX, mouseOffsetY, bundle.farMountains, snap.weather, snap.isSpiritVision);

        // Layer 2: Mid-Distance Jiangnan Horse-Head Roofs (0.48×)
        drawLayer2MidRoofs(ctx, vw, vh, horizonY, runtime.cameraX, mouseOffsetX, mouseOffsetY, snap.isSpiritVision, elapsed);

        // Collect 2D dynamic light sources from Layer 3 buildings, props & Lin's oil lamp
        const lights: LightSource2D[] = [];
        const scrollX = runtime.cameraX - mouseOffsetX * 0.82;

        // Layer 3A: Perspective Wet Blue-Stone Road (before buildings draw, or reflections after lights collected)
        // Draw buildings first into light list? Road goes under buildings, so draw road base, then buildings, then wet reflection pass!
        drawPerspectiveFlagstoneRoad(ctx, vw, vh, horizonY, scrollX, layout.roadStyle, snap.weather, snap.isSpiritVision, [], elapsed);

        // Layer 3B: Dense Shoulder-to-Shoulder 8K Building Stickers + Grounded AO + Breathing Candle Glow
        drawLayer3Buildings(
          ctx, vw, vh, horizonY, runtime.cameraX, mouseOffsetX, layout, bundle,
          snap.isSpiritVision, snap.schoolIronGateUnlocked, elapsed, lights
        );

        // Second pass on wet road for shimmering vertical puddle reflections of building lights
        if (lights.length > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const wetStrength = snap.weather === 'rain' ? 0.26 : 0.14;
          for (let i = 0; i < lights.length; i++) {
            const l = lights[i];
            if (l.x < -120 || l.x > vw + 120) continue;
            const reflH = Math.min((vh - horizonY) * 0.72, l.radius * 0.95);
            const shimmer = 0.85 + 0.15 * Math.sin(elapsed * 3.2 + i * 1.4);
            const g = ctx.createLinearGradient(l.x, horizonY + 6, l.x, horizonY + 6 + reflH);
            const col = l.color === 'red' ? '255,96,74' : l.color === 'white' ? '210,235,232' : l.color === 'green' ? '92,238,164' : '255,196,104';
            g.addColorStop(0, `rgba(${col},${(wetStrength * l.intensity * shimmer).toFixed(3)})`);
            g.addColorStop(1, `rgba(${col},0)`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.ellipse(l.x, horizonY + 8 + reflH * 0.45, l.radius * 0.24, reflH * 0.5, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Layer 4: Y-Sorted Props, Warmth Motes, 7 Three-State NPCs, Black Cat & Lin Xiaozhan
        type Renderable = { y: number; draw: () => void };
        const renderables: Renderable[] = [];

        // Street Props
        for (const prop of layout.props) {
          const sx = prop.x - scrollX;
          if (sx < -220 || sx > vw + 220) continue;
          const sy = depthToY(prop.depth);
          const sc = depthToScale(prop.depth);
          renderables.push({
            y: sy,
            draw: () => drawStreetProp(ctx, prop, sx, sy, sc, snap.isSpiritVision, snap.templeCenserLit, elapsed, lights),
          });
        }

        // Warmth Memory golden floating motes
        for (const hs of layout.hotspots) {
          const def = HOTSPOT_BY_ID[hs.hotspotId];
          if (!def || def.kind !== 'warmth' || !def.warmthMemoryId) continue;
          const collected = snap.collectedWarmthIds?.includes(def.warmthMemoryId);
          if (collected) continue;
          const sx = hs.x - scrollX;
          if (sx < -100 || sx > vw + 100) continue;
          const sy = depthToY(hs.depth);
          renderables.push({
            y: sy - 2,
            draw: () => {
              const bob = Math.sin(elapsed * 2.8 + hs.x) * 8;
              const mg = ctx.createRadialGradient(sx, sy - 42 + bob, 2, sx, sy - 42 + bob, 26);
              mg.addColorStop(0, 'rgba(255, 232, 152, 0.92)');
              mg.addColorStop(0.45, 'rgba(232, 174, 78, 0.42)');
              mg.addColorStop(1, 'rgba(232, 174, 78, 0)');
              ctx.fillStyle = mg;
              ctx.beginPath();
              ctx.arc(sx, sy - 42 + bob, 26, 0, Math.PI * 2);
              ctx.fill();
              lights.push({ x: sx, y: sy - 42 + bob, radius: 75, color: 'warm', intensity: 0.72 });
            },
          });
        }

        // 7 Three-State NPCs
        for (const npcP of layout.npcs) {
          const profile = NPC_BY_ID[npcP.npcId];
          const spriteSet = npcSpritesMap.get(npcP.npcId);
          if (!profile || !spriteSet) continue;
          const sx = npcP.x - scrollX;
          if (sx < -140 || sx > vw + 140) continue;
          const sy = depthToY(npcP.depth);
          const sc = depthToScale(npcP.depth);
          const stage = computeNpcStage(profile, {
            isSpiritVision: snap.isSpiritVision,
            bloodSeals: snap.bloodSeals,
            currentAct: snap.currentAct,
          });
          const tex = stage === 2 ? spriteSet.stage2 : stage === 1 ? spriteSet.stage1 : spriteSet.stage0;
          const npcCanvas = getTextureCanvas(tex);

          renderables.push({
            y: sy,
            draw: () => {
              const drawH = Math.round(162 * sc);
              const drawW = Math.round(drawH * (64 / 96));
              // Ground shadow
              ctx.fillStyle = 'rgba(0,0,0,0.52)';
              ctx.beginPath();
              ctx.ellipse(sx, sy + 2, drawW * 0.36, 9 * sc, 0, 0, Math.PI * 2);
              ctx.fill();
              if (npcCanvas) {
                const breathe = Math.sin(elapsed * 2.1 + npcP.x) * 2;
                ctx.save();
                ctx.imageSmoothingEnabled = false;
                ctx.drawImage(npcCanvas, sx - drawW * 0.5, sy - drawH + breathe, drawW, drawH);
                ctx.restore();
              }
              // Subtle name plaque above NPC
              ctx.fillStyle = 'rgba(18, 12, 9, 0.78)';
              ctx.font = '600 11px "Noto Serif SC", serif';
              const tag = stage === 2 ? `${profile.name} · 畸变` : profile.name;
              const tw = ctx.measureText(tag).width + 14;
              ctx.fillRect(sx - tw * 0.5, sy - drawH - 22, tw, 18);
              ctx.fillStyle = stage === 2 ? '#ff968a' : '#ecd7b2';
              ctx.textAlign = 'center';
              ctx.fillText(tag, sx, sy - drawH - 9);
            },
          });
        }

        // Black Cat Follower (always visible in third person; peeks in bottom-left during first person)
        if (easeFp < 0.85) {
          const catSx = runtime.catX - scrollX;
          const catSy = depthToY(runtime.catDepth);
          const catSc = depthToScale(runtime.catDepth);
          const stepIdx = Math.floor(runtime.catStep) % 4;
          const catTex = runtime.catAlert
            ? runtime.catFacing === 'left' ? catFrames.alertLeft : catFrames.alertRight
            : runtime.catFacing === 'left' ? catFrames.left[stepIdx] : catFrames.right[stepIdx];
          const catCanvas = getTextureCanvas(catTex);

          renderables.push({
            y: catSy,
            draw: () => {
              ctx.save();
              ctx.globalAlpha = 1 - easeFp;
              const size = Math.round(62 * catSc);
              ctx.fillStyle = 'rgba(0,0,0,0.45)';
              ctx.beginPath();
              ctx.ellipse(catSx, catSy + 2, size * 0.34, 6 * catSc, 0, 0, Math.PI * 2);
              ctx.fill();
              if (catCanvas) {
                ctx.imageSmoothingEnabled = false;
                ctx.drawImage(catCanvas, catSx - size * 0.5, catSy - size + 4, size, size);
              }
              // Warm petting sparkle when [F] pressed
              if (runtime.petTimer > 0) {
                ctx.fillStyle = `rgba(255, 224, 138, ${Math.min(1, runtime.petTimer)})`;
                ctx.font = 'bold 14px serif';
                ctx.textAlign = 'center';
                ctx.fillText('✦', catSx, catSy - size - (1.2 - runtime.petTimer) * 20);
              }
              ctx.restore();
            },
          });
        }

        // Lin Xiaozhan 12-Frame Normalized Sprite (hidden smoothly in First-Person mode)
        const linSx = runtime.scrollX - scrollX;
        const linSy = depthToY(runtime.depth);
        const linSc = depthToScale(runtime.depth);
        const lampSwingX = Math.sin(runtime.walkCycle * 1.1) * (runtime.isMoving ? 9 : 2);
        const lampRange = (210 + snap.oilLampRangeBonus * 26 + (snap.lampBoostActive ? 135 : 0)) * linSc;

        // Lin's swaying oil lamp light pool (always illuminates world!)
        lights.push({
          x: linSx + (runtime.facing === 'left' ? -24 : 24) + lampSwingX,
          y: linSy - 82 * linSc,
          radius: lampRange,
          color: snap.isSpiritVision ? 'red' : 'warm',
          intensity: snap.lampBoostActive ? 1.12 : 0.92,
        });

        if (easeFp < 0.85) {
          const row = runtime.facing === 'front' ? 0 : runtime.facing === 'back' ? 2 : 1;
          const col = runtime.isMoving ? Math.floor(runtime.walkCycle) % 4 : 0;
          const linCanvas = linSheet ? getTextureCanvas(linSheet.frames[row]?.[col]) : null;
          renderables.push({
            y: linSy,
            draw: () => {
              ctx.save();
              ctx.globalAlpha = 1 - easeFp;
              const drawSize = Math.round(174 * linSc);
              // Grounded contact shadow scaled by road depth
              ctx.fillStyle = 'rgba(0,0,0,0.56)';
              ctx.beginPath();
              ctx.ellipse(linSx, linSy + 3, 30 * linSc, 9 * linSc, 0, 0, Math.PI * 2);
              ctx.fill();
              if (linCanvas) {
                ctx.save();
                ctx.translate(linSx, linSy + 3);
                if (runtime.facing === 'left') ctx.scale(-1, 1);
                ctx.imageSmoothingEnabled = false;
                ctx.drawImage(linCanvas, -drawSize * 0.5, -drawSize, drawSize, drawSize);
                ctx.restore();
              }
              ctx.restore();
            },
          });
        }

        // Strict Y-axis Painter's Sort (zero clipping, zero floating!)
        renderables.sort((a, b) => a.y - b.y);
        for (let i = 0; i < renderables.length; i++) renderables[i].draw();

        // Portal edge fog walls & signpost prompts
        for (const pp of layout.portals) {
          const px = pp.x - scrollX;
          if (px < -240 || px > vw + 240) continue;
          drawPortalEdgeCue(
            ctx, pp, px, horizonY, vh,
            runtime.nearestPortal?.portal.id === pp.portal.id,
            snap.isSpiritVision, elapsed
          );
        }

        // Optional [F9] debug collider overlay
        if (runtime.showColliders) {
          ctx.save();
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.72)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(0, horizonY + 14, vw, roadBottomY - horizonY - 14);
          for (const hs of layout.hotspots) {
            const hx = hs.x - scrollX;
            const hy = depthToY(hs.depth);
            ctx.beginPath();
            ctx.arc(hx, hy, 26, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Compute First-Person flame coordinates before lighting mask so cone aims right from the wick!
        const fpLampOriginX = vw - 220 + Math.sin(runtime.headBobPhase) * 12 * runtime.headBobAmp + smoothMouse.nx * 26;
        const fpLampOriginY = vh - 190 + Math.abs(Math.cos(runtime.headBobPhase)) * 11 * runtime.headBobAmp + smoothMouse.ny * 14;

        // Layer 4B: Restrained Translucent Atmospheric Lighting Mask (carves golden lantern pools!)
        drawTranslucentLightingMask(
          ctx,
          lightCanvas,
          vw,
          vh,
          lights,
          snap.weather,
          snap.isSpiritVision,
          runtime.spiritPulse,
          easeFp,
          easeFp > 0.05
            ? {
                ox: fpLampOriginX,
                oy: fpLampOriginY,
                tx: mouse.sx,
                ty: mouse.sy,
                range: 460 + snap.oilLampRangeBonus * 34 + (snap.lampBoostActive ? 160 : 0),
              }
            : undefined
        );

        ctx.restore(); // End world camera zoom transform

        // Layer 5: Fast-Parallax Foreground 5-Piece Bokeh Occluders + Rain / Paper Ash / Mist (1.48× ~ 1.65×)
        drawLayer5Foreground(
          ctx, vw, vh, runtime.cameraX, mouseOffsetX, layout, bundle,
          snap.weather, snap.isSpiritVision, elapsed, qualityRef.current === 'high'
        );

        // First-Person Hand Lantern, Umbrella Rim & Black Cat Peeking Ears ([V] Mode)
        if (easeFp > 0.01) {
          drawFirstPersonOverlay(
            ctx, vw, vh, easeFp,
            bundle.fpHandLantern,
            equippedHandRef.current === 'equip_red_paper_umbrella',
            runtime.catAlert,
            snap.isSpiritVision,
            runtime.headBobPhase,
            runtime.headBobAmp,
            smoothMouse.nx,
            smoothMouse.ny,
            elapsed
          );
        }

        // Dolly-In Ink-Mist Dissolve Curtain during Zone Transitions
        if (runtime.dolly.active) {
          const p = runtime.dolly.progress;
          const alpha = p < 0.52 ? p / 0.52 : (1 - p) / 0.48;
          ctx.fillStyle = `rgba(9, 7, 8, ${Math.max(0, Math.min(0.96, alpha * 0.96)).toFixed(3)})`;
          ctx.fillRect(0, 0, vw, vh);
        }
      }

      ctx.restore();

      // FPS counter
      runtime.frameCounter++;
      if (now - runtime.fpsTimer >= 650) {
        runtime.fps = Math.round((runtime.frameCounter * 1000) / (now - runtime.fpsTimer));
        runtime.frameCounter = 0;
        runtime.fpsTimer = now;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      unsubLayers();
      cancelLinLoad();
      catFrames.dispose();
      npcSpritesMap.forEach((s) => s.dispose());
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('pointermove', onPointerMove);
      onHandleReady(null);
    };
  }, [onHandleReady]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full z-0 block select-none"
      aria-label="明灯传·极乐之梦 6层视差2.5D长卷视口"
    />
  );
};
