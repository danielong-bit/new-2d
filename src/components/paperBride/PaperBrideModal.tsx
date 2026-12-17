import React, { useEffect, useState } from 'react';
import { X, Eye, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { picture } from '../../data/artBook';
import { ItemIcon } from '../ui/ItemIcon';
import { ApothecaryPuzzle } from './ApothecaryPuzzle';
import { PierBoatPuzzle } from './PierBoatPuzzle';
import { SchoolClassroomPuzzle } from './SchoolClassroomPuzzle';
import { canUsePuzzleVision, ITEM_CATALOG, PaperBridePuzzleId } from '../../data/questsAndGates';
import { useGameStore } from '../../store/gameStore';
import { AlleyNormalWallPuzzle } from './AlleyNormalWallPuzzle';
import { LinHouseAltarPuzzle } from './LinHouseAltarPuzzle';
import { PaperShopPuzzle } from './PaperShopPuzzle';
import { MysteryHouseMonkPuzzle } from './MysteryHouseMonkPuzzle';
import { Act4GraveAndTemplePuzzles } from './Act4GraveAndTemplePuzzles';
import { MULTI_ROOM_WINGS, SubRoomDef } from './multiRoom.data';
import { layerAssetManager } from '../../engine/layerAssetLoader';
import { soundManager } from '../../engine/soundManager';

export const PUZZLE_META: Record<PaperBridePuzzleId, { title: string; actTag: string }> = {
  alley_normal_wall: { title: '小巷法线暗墙 · 油灯斜照显影', actTag: '第 1 幕 · 暗巷勘察' },
  lin_house_altar: { title: '林家老宅 · 正堂祖龛供桌', actTag: '第 2 幕 A · 牌位归序' },
  paper_shop_dual: { title: '往生纸扎铺 · 深度辨伪与红线朱砂阵', actTag: '第 2 幕 B · 纸人真相' },
  mystery_house_monk: { title: '神秘老宅 · 智净残经与四字佛匣', actTag: '第 3 幕 · 破封秘卷' },
  graveyard_lanterns: { title: '荒山乱葬岗 · 无名木牌引灯阵', actTag: '第 4 幕 A · 追思点灯' },
  temple_censer: { title: '密宗古刹内院 · 青铜大香炉（无户外蒲团）', actTag: '第 4 幕 B · 残香引篆' },
  temple_well: { title: '密宗古刹后院 · 渗雾古井血封', actTag: '第 4 幕 B · 黄符铜铃破封' },
  apothecary: { title: '百草堂 · 药柜', actTag: '法器支线' },
  pier_boat: { title: '渡口 · 乌篷船', actTag: '法器支线' },
  school_classroom: { title: '古镇学校 · 旧教室', actTag: '法器支线' },
};

export const PaperBrideModal: React.FC<{ puzzleId: PaperBridePuzzleId }> = ({ puzzleId }) => {
  const { state, toggleSpiritVision, closeOverlay } = useGameStore();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [narrative, setNarrative] = useState('细查画面各处细节；必要时按 [Q] 开启黑猫灵视。');

  const wing = MULTI_ROOM_WINGS[puzzleId] ?? null;
  const [roomIndex, setRoomIndex] = useState<number>(wing ? wing.defaultIndex : 0);
  const [transitioning, setTransitioning] = useState(false);
  const [peekOffset, setPeekOffset] = useState({ x: 0, y: 0 });
  const [roomSkins, setRoomSkins] = useState<Partial<Record<string, string>>>(() => ({
    ...layerAssetManager.getBundle().rooms,
  }));

  useEffect(() => {
    setRoomIndex(wing ? wing.defaultIndex : 0);
  }, [puzzleId, wing]);

  useEffect(() => {
    return layerAssetManager.subscribe((bundle) => {
      setRoomSkins({ ...bundle.rooms });
    });
  }, []);

  const currentRoom: SubRoomDef | null = wing ? (wing.rooms[roomIndex] ?? wing.rooms[wing.defaultIndex]) : null;
  const isPuzzleView = !currentRoom || Boolean(currentRoom.isPuzzleHost);
  const prevRoom = wing && roomIndex > 0 ? wing.rooms[roomIndex - 1] : null;
  const nextRoom = wing && roomIndex < wing.rooms.length - 1 ? wing.rooms[roomIndex + 1] : null;

  const meta = PUZZLE_META[puzzleId];
  const ownedItems = state.inventoryIds.map((id) => ITEM_CATALOG[id]).filter(Boolean);
  const selectedItem = selectedItemId ? ITEM_CATALOG[selectedItemId] : null;

  const customRoomSkin = currentRoom ? roomSkins[currentRoom.skinId] : roomSkins[puzzleId];
  const fallbackSkinSrc = picture('paper_bride/' + puzzleId);
  const effectiveSkinSrc = customRoomSkin || (isPuzzleView ? fallbackSkinSrc : '');

  const navigateRoom = (delta: number) => {
    if (!wing || transitioning) return;
    const targetIdx = roomIndex + delta;
    if (targetIdx < 0 || targetIdx >= wing.rooms.length) return;
    soundManager.playStep(false);
    setTransitioning(true);
    window.setTimeout(() => {
      setRoomIndex(targetIdx);
      const nextDef = wing.rooms[targetIdx];
      setNarrative(state.isSpiritVision ? nextDef.spiritAtmosphereText : nextDef.atmosphereText);
      window.setTimeout(() => setTransitioning(false), 180);
    }, 150);
  };

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    setPeekOffset({ x: -nx * 9, y: -ny * 5 });
  };

  const handleStageMouseLeave = () => {
    setPeekOffset({ x: 0, y: 0 });
  };

  const headerTitle = currentRoom ? currentRoom.name : meta.title;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/88 p-3 md:p-5 pointer-events-auto" role="dialog" aria-label={headerTitle}>
      <div className={`w-full max-w-[1080px] max-h-[94vh] flex flex-col overflow-hidden rounded-[6px] transition-colors duration-200 ${state.isSpiritVision ? 'bronze-panel-crimson' : 'bronze-panel'}`}>
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-[#a88452]/35 bg-[#140e0b]">
          <div className="flex items-baseline gap-3 min-w-0">
            <h2 className="text-[17px] font-bold tracking-[0.16em] text-[#f2dfb9] truncate">{headerTitle}</h2>
            <span className="text-[12px] text-[#a88f6c] whitespace-nowrap hidden sm:inline">
              {meta.actTag}
              {wing && (
                <>
                  <span className="mx-1.5">·</span>
                  室 <strong className="font-mono-num text-[#e3be78]">{roomIndex + 1}/{wing.rooms.length}</strong>
                </>
              )}
              <span className="mx-1.5">·</span>阳火 <strong className="font-mono-num text-[#e3be78]">{Math.round(state.yang)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={!canUsePuzzleVision(puzzleId)}
              onClick={() => toggleSpiritVision()}
              className={`px-3 py-1.5 flex items-center gap-1.5 text-[12px] tracking-wider border rounded-[3px] whitespace-nowrap cursor-pointer ${state.isSpiritVision ? 'bg-[#6b1a1c] text-[#ffe1dc] border-[#e06a60]' : 'bg-[#1c1510] text-[#dbc39c] border-[#8f7047]/55 hover:border-[#dfb878]'}`}
            >
              <Eye className="w-3.5 h-3.5" /><span>{state.isSpiritVision ? '灵视开启中 (Q)' : '开启灵视 (Q)'}</span>
            </button>
            <button type="button" onClick={closeOverlay} className="px-3 py-1.5 flex items-center gap-1.5 text-[12px] text-[#dfc7a0] border border-[#8f7047]/55 hover:border-[#e3be7d] rounded-[3px] whitespace-nowrap cursor-pointer">
              <X className="w-3.5 h-3.5" /><span>返回室外 (ESC)</span>
            </button>
          </div>
        </div>

        {/* Multi-room breadcrumb bar when wing exists */}
        {wing && (
          <div className="flex items-center justify-between gap-3 px-5 py-1.5 bg-[#100b09] border-b border-[#7a5d3b]/30 text-[11px] text-[#b49c78]">
            <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap">
              {wing.rooms.map((r, idx) => {
                const active = idx === roomIndex;
                return (
                  <React.Fragment key={r.skinId}>
                    {idx > 0 && <span className="text-[#5e4b35]">›</span>}
                    <button
                      type="button"
                      onClick={() => navigateRoom(idx - roomIndex)}
                      className={`px-2 py-0.5 rounded-[2px] cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? 'text-[#fff1d4] bg-[#362418] border border-[#cfa45f]/70 font-semibold'
                          : 'text-[#9e8969] hover:text-[#e6d1ab]'
                      }`}
                    >
                      {r.shortName}{r.isPuzzleHost ? ' · 机关' : ''}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
            <span className="hidden md:inline text-[#8a7558] whitespace-nowrap">移动鼠标轻窥室角 · 点击两侧朱红箭头漫游相邻房间</span>
          </div>
        )}

        {/* Main chamber viewport with first-person mouse parallax & dolly transition */}
        <div
          className="relative flex-1 min-h-[380px] max-h-[64vh] bg-[#0e0a09] overflow-hidden flex items-center justify-center"
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
        >
          {/* Parallax backdrop skin */}
          <div
            className="absolute inset-[-14px] pointer-events-none transition-transform duration-200 ease-out"
            style={{
              transform: `translate3d(${peekOffset.x.toFixed(1)}px, ${peekOffset.y.toFixed(1)}px, 0) scale(${transitioning ? 1.07 : 1.02})`,
              opacity: transitioning ? 0.35 : 1,
            }}
          >
            {effectiveSkinSrc ? (
              <img
                key={`${puzzleId}_${currentRoom?.skinId ?? 'base'}`}
                className="room-skin w-full h-full object-cover"
                src={effectiveSkinSrc}
                alt=""
                onError={(e) => { e.currentTarget.hidden = true; }}
              />
            ) : !('lingfoArt' in globalThis) && isPuzzleView ? (
              <img
                key={puzzleId}
                className="room-skin w-full h-full object-cover"
                src={`./assets/paper_bride/${puzzleId}.png`}
                alt=""
                onError={(e) => { e.currentTarget.hidden = true; }}
              />
            ) : currentRoom ? (
              <div
                className="w-full h-full"
                style={{
                  background: `radial-gradient(ellipse at 50% 42%, ${currentRoom.palette[1]} 0%, ${currentRoom.palette[0]} 54%, ${currentRoom.palette[2]} 100%)`,
                }}
              />
            ) : null}
          </div>

          {state.isSpiritVision && (
            <div className="absolute inset-0 pointer-events-none z-20" style={{ boxShadow: 'inset 0 0 90px rgba(150,22,26,0.55), inset 0 0 24px rgba(16,4,6,0.9)' }} />
          )}

          {/* Chamber content: either original Paper Bride puzzle OR adjacent folklore exploration room */}
          <div
            className="relative z-10 w-full h-full flex items-center justify-center transition-all duration-200"
            style={{
              opacity: transitioning ? 0.12 : 1,
              transform: transitioning ? 'scale(1.04)' : 'scale(1)',
            }}
          >
            {isPuzzleView ? (
              <>
                {puzzleId === 'apothecary' && <ApothecaryPuzzle onNarrative={setNarrative} />}
                {puzzleId === 'pier_boat' && <PierBoatPuzzle onNarrative={setNarrative} />}
                {puzzleId === 'school_classroom' && <SchoolClassroomPuzzle onNarrative={setNarrative} />}
                {puzzleId === 'alley_normal_wall' && <AlleyNormalWallPuzzle isSpiritVision={state.isSpiritVision} onNarrative={setNarrative} />}
                {puzzleId === 'lin_house_altar' && <LinHouseAltarPuzzle isSpiritVision={state.isSpiritVision} onNarrative={setNarrative} />}
                {puzzleId === 'paper_shop_dual' && <PaperShopPuzzle isSpiritVision={state.isSpiritVision} onNarrative={setNarrative} />}
                {puzzleId === 'mystery_house_monk' && <MysteryHouseMonkPuzzle isSpiritVision={state.isSpiritVision} onNarrative={setNarrative} />}
                {(puzzleId === 'graveyard_lanterns' || puzzleId === 'temple_censer' || puzzleId === 'temple_well') && (
                  <Act4GraveAndTemplePuzzles mode={puzzleId} isSpiritVision={state.isSpiritVision} selectedItemId={selectedItemId} onClearSelection={() => setSelectedItemId(null)} onNarrative={setNarrative} />
                )}
              </>
            ) : currentRoom ? (
              <SideRoomExplorer
                room={currentRoom}
                hasCustomSkin={Boolean(customRoomSkin)}
                isSpiritVision={state.isSpiritVision}
                onInspect={(text) => {
                  soundManager.playPaperRustle();
                  setNarrative(text);
                }}
              />
            ) : null}
          </div>

          {/* Left / Right Vintage Vermilion Navigation Arrows */}
          {prevRoom && (
            <button
              type="button"
              onClick={() => navigateRoom(-1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-30 px-2.5 py-3 flex flex-col items-center gap-1 bg-[#4b1412]/88 hover:bg-[#6e1c18] border border-[#e08b72]/75 text-[#fff0d8] rounded-[4px] shadow-xl cursor-pointer transition-colors"
              title={`退回：${prevRoom.name}`}
            >
              <ChevronLeft className="w-5 h-5 text-[#f6cf92]" />
              <span className="text-[10.5px] tracking-widest [writing-mode:vertical-rl]">退回</span>
              <span className="text-[10px] text-[#f0c79e] max-w-[54px] truncate">{prevRoom.shortName}</span>
            </button>
          )}
          {nextRoom && (
            <button
              type="button"
              onClick={() => navigateRoom(1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-30 px-2.5 py-3 flex flex-col items-center gap-1 bg-[#4b1412]/88 hover:bg-[#6e1c18] border border-[#e08b72]/75 text-[#fff0d8] rounded-[4px] shadow-xl cursor-pointer transition-colors"
              title={`深入：${nextRoom.name}`}
            >
              <ChevronRight className="w-5 h-5 text-[#f6cf92]" />
              <span className="text-[10.5px] tracking-widest [writing-mode:vertical-rl]">深入</span>
              <span className="text-[10px] text-[#f0c79e] max-w-[54px] truncate">{nextRoom.shortName}</span>
            </button>
          )}
        </div>

        {/* Bottom narrative + inventory strip */}
        <div className="px-5 py-3.5 bg-[#130e0b] border-t border-[#a88452]/35 space-y-2.5">
          <div className="flex items-start justify-between gap-4">
            <p className="text-[13.5px] leading-relaxed text-[#f0e5d2] flex-1">{narrative}</p>
            {selectedItem && (
              <div className="text-[12px] text-[#e5be7a] shrink-0 max-w-[260px] text-right">
                已手持：【{selectedItem.name}】
                {state.isSpiritVision && selectedItem.spiritNote && <div className="text-[11px] text-[#e88a7d] mt-0.5">{selectedItem.spiritNote}</div>}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto antique-scroll pb-0.5">
            <span className="text-[11px] text-[#9b8566] whitespace-nowrap mr-1">行囊器物（点选使用）：</span>
            {ownedItems.map((item) => {
              const active = selectedItemId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    const next = active ? null : item.id;
                    setSelectedItemId(next);
                    if (next) setNarrative(`手持【${item.name}】：${item.description}${state.isSpiritVision && item.spiritNote ? ` ${item.spiritNote}` : ''}`);
                  }}
                  className={`px-2.5 py-1.5 flex items-center gap-1.5 text-[12px] border rounded-[3px] whitespace-nowrap shrink-0 cursor-pointer ${active ? 'bg-[#362619] text-[#fff0d1] border-[#e8c27c]' : 'bg-[#19130e] text-[#cfc0a6] border-[#6e5638]/55 hover:border-[#b89259]'}`}
                  title={item.description}
                >
                  <span className={`font-bold ${item.category === 'clue' ? 'text-[#e59882]' : 'text-[#e5c17d]'}`}><ItemIcon id={item.id} size={22} /></span>
                  <span>{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const SideRoomExplorer: React.FC<{
  room: SubRoomDef;
  hasCustomSkin: boolean;
  isSpiritVision: boolean;
  onInspect: (text: string) => void;
}> = ({ room, hasCustomSkin, isSpiritVision, onInspect }) => (
  <div className="relative w-full h-full min-h-[380px] flex flex-col items-center justify-center px-16 py-8">
    {/* Architectural dark-folklore framing when no custom 8K room skin is loaded */}
    {!hasCustomSkin && (
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-45" viewBox="0 0 1000 560" preserveAspectRatio="none">
        <defs>
          <radialGradient id="roomLampGlow" cx="50%" cy="38%" r="48%">
            <stop offset="0%" stopColor={isSpiritVision ? '#a6282a' : '#d69747'} stopOpacity="0.34" />
            <stop offset="100%" stopColor="#090707" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="1000" height="560" fill="url(#roomLampGlow)" />
        {/* Wooden pillars & carved crossbeam */}
        <rect x="78" y="0" width="28" height="560" fill="#120c09" stroke="#5b432b" strokeWidth="1.5" />
        <rect x="894" y="0" width="28" height="560" fill="#120c09" stroke="#5b432b" strokeWidth="1.5" />
        <rect x="78" y="54" width="844" height="24" fill="#17100c" stroke="#6c5033" strokeWidth="1.5" />
        {/* Lattice window / wooden screen silhouette */}
        <rect x="330" y="110" width="340" height="220" fill="none" stroke="#6d5336" strokeWidth="2" opacity="0.65" />
        <line x1="500" y1="110" x2="500" y2="330" stroke="#6d5336" strokeWidth="1.5" opacity="0.55" />
        <line x1="330" y1="220" x2="670" y2="220" stroke="#6d5336" strokeWidth="1.5" opacity="0.55" />
        {/* Floor horizon */}
        <line x1="0" y1="430" x2="1000" y2="430" stroke="#543f2b" strokeWidth="1.5" opacity="0.7" />
      </svg>
    )}

    <div className="relative z-10 text-center max-w-[520px] pointer-events-none">
      <div className="text-[11px] tracking-[0.26em] text-[#bfa275] mb-1.5">室内漫游 · 偏室细察</div>
      <h3 className="text-[22px] font-bold tracking-[0.22em] text-[#f3e1be]" style={{ fontFamily: 'KaiTi, serif' }}>
        {room.name}
      </h3>
      <p className="text-[12.5px] text-[#cbb694] mt-2 leading-relaxed">{room.subtitle}</p>
    </div>

    {/* Interactive clue hotspots */}
    {room.clues?.map((clue) => (
      <button
        key={clue.id}
        type="button"
        onClick={() => onInspect(isSpiritVision ? clue.spiritText : clue.normalText)}
        style={{ left: `${clue.xPct}%`, top: `${clue.yPct}%` }}
        className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 px-3 py-1.5 flex items-center gap-1.5 text-[12px] tracking-wider rounded-[3px] border shadow-lg cursor-pointer transition-colors whitespace-nowrap ${
          isSpiritVision
            ? 'bg-[#3d1114]/92 border-[#e06a60] text-[#ffe1dc] hover:bg-[#5c191c]'
            : 'bg-[#1b130d]/92 border-[#d4ae6d]/80 text-[#f3e2c2] hover:bg-[#2c1f15] hover:border-[#f2d08c]'
        }`}
      >
        <Sparkles className="w-3.5 h-3.5 text-[#eab96c]" />
        <span>查探 · {clue.label}</span>
      </button>
    ))}
  </div>
);
