import {NpcModelSlot} from './NpcModelSlot';
import React, { useEffect, useState } from 'react';
import { Upload, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  CORE_LAYER_SPECS,
  EXTRA_BUILDING_SLOTS,
  MULTI_ROOM_SKIN_SLOTS,
  layerAssetManager,
  LoadedLayerBundle,
} from '../../engine/layerAssetLoader';

export const DevLayersTab: React.FC = () => {
  const [bundle, setBundle] = useState<LoadedLayerBundle>(() => layerAssetManager.getBundle());
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    return layerAssetManager.subscribe((next) => setBundle({ ...next }));
  }, []);

  const handleFileUpload = (key: string, label: string, file?: File) => {
    if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setMessage('仅支持 PNG / JPG / WEBP 图片文件。');
      return;
    }
    setBusyKey(key);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await layerAssetManager.overrideLayerFromDataUrl(key, String(reader.result));
        setMessage(`已实时热替换：${label}（自动执行荧光绿抠图与裁边）`);
      } catch {
        setMessage(`加载失败：${label}`);
      } finally {
        setBusyKey(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReset = (key: string, label: string) => {
    layerAssetManager.resetLayer(key);
    setMessage(`已还原默认图层：${label}`);
  };

  const loadedCoreCount = CORE_LAYER_SPECS.filter((s) => bundle.statuses[s.key]?.loaded).length;
  const fgPieceCount = Object.keys(bundle.fgPieces).length;

  return (
    <div className="space-y-4">
      <NpcModelSlot />
      {/* Live Summary */}
      <div className="p-2.5 bg-[#120d0a] border border-[#785e3e]/50 rounded-[3px] text-[11px] space-y-1">
        <div className="flex items-center justify-between text-[#f0d8a8] font-semibold">
          <span>6 层 2.5D 视差引擎 · 8K 绿幕直装状态</span>
          <span className="font-mono-num text-[#8be89f]">{loadedCoreCount} / {CORE_LAYER_SPECS.length} 已就位</span>
        </div>
        <div className="text-[#a89270] flex items-center justify-between">
          <span>fg_lanterns 独立前景拆切精灵</span>
          <span className="font-mono-num text-[#e6c484]">{fgPieceCount} / 5 件</span>
        </div>
        {message && <div className="text-[#f0c784] pt-1 border-t border-[#6e5538]/35">{message}</div>}
      </div>

      {/* 8 Official Core 8K Layers */}
      <section className="space-y-2">
        <div className="text-[11px] text-[#bda37b] font-semibold tracking-wider">一、8 张正式 8K 核心素材（支持拖入实时替换）</div>
        <div className="space-y-1.5">
          {CORE_LAYER_SPECS.map((spec) => {
            const st = bundle.statuses[spec.key];
            const loaded = Boolean(st?.loaded);
            return (
              <LayerSlotRow
                key={spec.key}
                slotKey={spec.key}
                label={spec.label}
                loaded={loaded}
                custom={Boolean(st?.custom)}
                dims={loaded ? `${st.width}×${st.height}` : '等待加载'}
                previewUrl={st?.previewUrl}
                busy={busyKey === spec.key}
                onUpload={(f) => handleFileUpload(spec.key, spec.label, f)}
                onReset={() => handleReset(spec.key, spec.label)}
              />
            );
          })}
        </div>
      </section>

      {/* Extra Building Sticker Hot-Swap Slots */}
      <section className="space-y-2 pt-2 border-t border-[#785e3e]/35">
        <div className="text-[11px] text-[#bda37b] font-semibold tracking-wider">二、次要区域建筑贴纸槽（layers/buildings/&#123;id&#125;）</div>
        <div className="space-y-1.5">
          {EXTRA_BUILDING_SLOTS.map((slot) => {
            const st = bundle.statuses[slot.id];
            const loaded = Boolean(st?.loaded);
            return (
              <LayerSlotRow
                key={slot.id}
                slotKey={slot.id}
                label={slot.label}
                loaded={loaded}
                custom={Boolean(st?.custom)}
                dims={loaded ? `${st.width}×${st.height}` : '程序化民俗立面'}
                previewUrl={st?.previewUrl}
                busy={busyKey === slot.id}
                onUpload={(f) => handleFileUpload(slot.id, slot.label, f)}
                onReset={() => handleReset(slot.id, slot.label)}
              />
            );
          })}
        </div>
      </section>

      {/* Paper Bride Multi-Room Backdrop Hot-Swap Slots */}
      <section className="space-y-2 pt-2 border-t border-[#785e3e]/35">
        <div className="text-[11px] text-[#bda37b] font-semibold tracking-wider">三、《纸嫁衣》多房间底图槽（layers/rooms/&#123;id&#125;）</div>
        <div className="space-y-1.5">
          {MULTI_ROOM_SKIN_SLOTS.map((slot) => {
            const st = bundle.statuses[`room:${slot.id}`];
            const loaded = Boolean(st?.loaded);
            return (
              <LayerSlotRow
                key={slot.id}
                slotKey={slot.id}
                label={slot.label}
                loaded={loaded}
                custom={Boolean(st?.custom)}
                dims={loaded ? `${st.width}×${st.height}` : '默认古风室景'}
                previewUrl={st?.previewUrl}
                busy={busyKey === slot.id}
                onUpload={(f) => handleFileUpload(slot.id, slot.label, f)}
                onReset={() => handleReset(slot.id, slot.label)}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
};

interface LayerSlotRowProps {
  slotKey: string;
  label: string;
  loaded: boolean;
  custom: boolean;
  dims: string;
  previewUrl?: string;
  busy: boolean;
  onUpload: (file?: File) => void;
  onReset: () => void;
}

const LayerSlotRow: React.FC<LayerSlotRowProps> = ({
  slotKey,
  label,
  loaded,
  custom,
  dims,
  previewUrl,
  busy,
  onUpload,
  onReset,
}) => (
  <div
    onDragOver={(e) => e.preventDefault()}
    onDrop={(e) => {
      e.preventDefault();
      onUpload(e.dataTransfer.files?.[0]);
    }}
    className="flex items-center justify-between gap-2 p-2 bg-[#18120d] border border-[#6e5638]/50 hover:border-[#cfa45f] rounded-[3px] transition-colors"
  >
    <div className="flex items-center gap-2 min-w-0 flex-1">
      <div className="w-10 h-10 shrink-0 rounded-[2px] bg-[#0e0a08] border border-[#5e4a32]/60 overflow-hidden flex items-center justify-center">
        {previewUrl ? (
          <img src={previewUrl} alt={label} className="w-full h-full object-contain" />
        ) : (
          <span className="text-[9px] text-[#7c6a50] font-mono-num">{slotKey.slice(0, 4)}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1 text-[11px] text-[#f0dec0] truncate">
          {loaded ? (
            <CheckCircle2 className="w-3 h-3 text-[#7de294] shrink-0" />
          ) : (
            <AlertCircle className="w-3 h-3 text-[#bfa375] shrink-0" />
          )}
          <span className="truncate">{label}</span>
        </div>
        <div className="text-[10px] text-[#9b8667] font-mono-num truncate">
          {busy ? '处理抠图中…' : `${dims}${custom ? ' · 自定义' : ''}`}
        </div>
      </div>
    </div>

    <div className="flex items-center gap-1 shrink-0">
      <label className="px-2 py-1 text-[10px] bg-[#261c13] hover:bg-[#36281c] border border-[#9e7c4d]/65 text-[#f2dfb9] rounded-[2px] cursor-pointer inline-flex items-center gap-1 whitespace-nowrap">
        <Upload className="w-3 h-3" />
        <span>替换</span>
        <input
          type="file"
          hidden
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            onUpload(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </label>
      {custom && (
        <button
          type="button"
          onClick={onReset}
          className="p-1 bg-[#221513] hover:bg-[#381d1a] border border-[#8a4540]/60 text-[#ebb2ac] rounded-[2px] cursor-pointer"
          title="还原默认"
          aria-label="还原默认"
        >
          <RotateCcw className="w-3 h-3" />
        </button>
      )}
    </div>
  </div>
);
