import React, { useState } from 'react';
import { X, ShoppingBag, Coins, Flame } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import type { ShopId } from '../../store/gameStore.data';
import { CONSUMABLE_CATALOG } from '../../data/itemsAndEquipment';
import { soundManager } from '../../engine/soundManager';
import { AntiqueScrollPanel } from './AntiqueScrollPanel';
import { ItemIcon } from './ItemIcon';

interface ShopGoodsItem {
  id: string;
  consumableId?: string;
  name: string;
  glyph: string;
  tag: string;
  price: number;
  currency: 'coins' | 'hellNotes';
  effect: string;
  lore: string;
  instantFX?: { sanity?: number; yang?: number; hp?: number; toast: string };
}

interface ShopConfig {
  id: ShopId;
  title: string;
  keeper: string;
  subtitle: string;
  greetingNormal: string;
  greetingSpirit: string;
  seal: string;
  goods: ShopGoodsItem[];
}

const SHOP_CONFIGS: Record<ShopId, ShopConfig> = {
  flower: {
    id:'flower', title:'幽蘭花鋪 · 纸花香烛',keeper:'守铺人 · 兰姨',seal:'蘭',subtitle:'白菊寄哀，纸扎替行',
    greetingNormal:'「这镇上送亲用红，送行用白。唯有桥上那一顶花轿，偏要扎一圈白菊。」',
    greetingSpirit:'「花圈上的挽联透出了另一层墨迹。新娘的生辰，竟和落水那晚是同一天。」',
    goods:[
      {id:'mum',name:'折纸白菊',glyph:'菊',tag:'寄思',price:5,currency:'coins',effect:'心智 +12',lore:'一瓣一折，默念故人名姓。',instantFX:{sanity:12,toast:'将白菊供在檐下，心智 +12'}},
      {id:'wax',name:'松香长烛',glyph:'烛',tag:'续火',price:8,currency:'coins',effect:'阳火 +18',lore:'以灯引烛，勿让两焰同时熄灭。',instantFX:{yang:18,toast:'借烛续灯，阳火 +18'}}
    ]
  },
  noodle: {
    id: 'noodle',
    title: '趙記茶面攤 · 夜行补给账册',
    keeper: '掌柜：赵师傅',
    subtitle: '长街旧木廊 · 粗茶烈酒与油灯补给',
    greetingNormal: '「客官夜路走得急，先喝碗热茶暖身。灯油和雄黄酒都搁在灶台边，挑趁手的带走罢。」',
    greetingSpirit: '「灶膛里的炭早凉透了……柜上摆着的粗茶与灯油，倒是当年镇民留下的实物。」',
    seal: '茶',
    goods: [
      {
        id: 'noodle_tea',
        consumableId: 'cons_coarse_tea',
        name: '陈年粗茶',
        glyph: '茶',
        tag: '养神 · 消耗品',
        price: 12,
        currency: 'coins',
        effect: '阳火 +22 · 心智 +18',
        lore: '铁壶里常年温着的江南炒青，微苦回甘，最能驱散冬夜湿寒。',
      },
      {
        id: 'noodle_oil',
        consumableId: 'cons_lamp_oil',
        name: '松脂灯油',
        glyph: '油',
        tag: '增明 · 消耗品',
        price: 18,
        currency: 'coins',
        effect: '45 秒大幅扩大油灯光圈 · 阳火 +25',
        lore: '清亮松脂煤油，第一人称提灯探巷时灯焰如昼，隐纹无所遁形。',
      },
      {
        id: 'noodle_wine',
        consumableId: 'cons_realgar_wine',
        name: '雄黄酒',
        glyph: '酒',
        tag: '辟阴 · 消耗品',
        price: 26,
        currency: 'coins',
        effect: '命火 +15 · 阳火 +35 · 心智 +15',
        lore: '端午老黄酒兑细研雄黄，抿上一口胸腹滚烫，水雾阴寒尽退。',
      },
      {
        id: 'noodle_striker',
        consumableId: 'cons_fire_striker',
        name: '老式火折子',
        glyph: '火',
        tag: '引火 · 消耗品',
        price: 15,
        currency: 'coins',
        effect: '阳火 +30',
        lore: '浸过硝石与松香的竹筒草纸卷，拔盖一吹便起暖黄火星。',
      },
      {
        id: 'noodle_maltose',
        name: '灶边麦芽糖',
        glyph: '糖',
        tag: '民俗小食 · 当场食用',
        price: 6,
        currency: 'coins',
        effect: '当场食用：心智 +12 · 阳火 +6',
        lore: '赵师傅留给街坊孩童的琥珀糖块，甜气里混着一点木柴烟火味。',
        instantFX: { sanity: 12, yang: 6, toast: '抿了一口琥珀麦芽糖，焦甜驱散了几分寒意（心智 +12，阳火 +6）' },
      },
    ],
  },
  apothecary: {
    id: 'apothecary',
    title: '百草堂药铺 · 济世抓药账册',
    keeper: '坐堂：孙大夫',
    subtitle: '黑葫芦药檐 · 疗伤驱煞与朱砂灵符',
    greetingNormal: '「荒山雾重，古刹阴煞伤人。止血散与朱砂黄符备在柜前，莫要空手去碰那些忌讳之物。」',
    greetingSpirit: '「百子柜抽屉里隐隐透着辰砂辛香——孙大夫当年早已为破梦之人配好了药。」',
    seal: '药',
    goods: [
      {
        id: 'apoth_hemostatic',
        consumableId: 'cons_hemostatic',
        name: '止血散',
        glyph: '药',
        tag: '疗伤 · 消耗品',
        price: 16,
        currency: 'coins',
        effect: '命火 +35',
        lore: '三七、白及与田七细研成粉，纸包上印着百草堂“济世”红戳。',
      },
      {
        id: 'apoth_talisman',
        consumableId: 'cons_cinnabar_talisman',
        name: '朱砂黄符',
        glyph: '符',
        tag: '镇煞 · 消耗品',
        price: 22,
        currency: 'coins',
        effect: '阳火 +25 · 心智 +12',
        lore: '陈年辰砂调松烟墨绘于毛边黄纸，燃之清香，阴雾不敢近身三尺。',
      },
      {
        id: 'apoth_incense',
        consumableId: 'cons_incense_stub',
        name: '降真残香',
        glyph: '香',
        tag: '凝神 · 消耗品',
        price: 20,
        currency: 'coins',
        effect: '心智 +28 · 阳火 +10',
        lore: '古刹早年未沾浊气所制降真沉香，烟气笔直如线，最宜定魂。',
      },
      {
        id: 'apoth_broth',
        consumableId: 'cons_apothecary_broth',
        name: '安神驱邪汤',
        glyph: '汤',
        tag: '回元 · 珍贵消耗品',
        price: 38,
        currency: 'coins',
        effect: '命火 +60 · 阳火 +50',
        lore: '百草堂秘熬回元汤剂，碗底刻着愿来年不再有人挨冻的小字。',
      },
      {
        id: 'apoth_talisman_hell',
        consumableId: 'cons_cinnabar_talisman',
        name: '旧坛朱砂黄符（冥纸兑）',
        glyph: '符',
        tag: '阴契兑换 · 消耗品',
        price: 2,
        currency: 'hellNotes',
        effect: '阳火 +25 · 心智 +12',
        lore: '以两张往生冥纸换取压箱底的旧坛朱砂符，纸背犹带檀香余温。',
      },
    ],
  },
  sundries: {
    id: 'sundries',
    title: '街角杂货糖画摊 · 民俗玩物账册',
    keeper: '杂货旧摊',
    subtitle: '青石街角 · 麦芽糖、红纸风车与夜行零碎',
    greetingNormal: '「摊头铜锣蒙了薄雾，木架上摆着麦芽糖、红纸风车、火折子与白纸烛，皆按旧价取用。」',
    greetingSpirit: '「纸风车在无风处悄悄自转……放两张冥纸在竹筒里，倒也能换走镇煞之物。」',
    seal: '货',
    goods: [
      {
        id: 'sun_maltose',
        name: '琥珀麦芽糖',
        glyph: '糖',
        tag: '民俗玩物 · 当场食用',
        price: 5,
        currency: 'coins',
        effect: '当场食用：心智 +12 · 阳火 +5',
        lore: '铜勺拉丝凝成的琥珀糖画，入口微甜，黑猫凑过来嗅了嗅你的指尖。',
        instantFX: { sanity: 12, yang: 5, toast: '咬下一块琥珀麦芽糖，暖甜安抚了紧绷的心神（心智 +12，阳火 +5）' },
      },
      {
        id: 'sun_pinwheel',
        name: '红纸风车',
        glyph: '风',
        tag: '民俗玩物 · 赏玩回神',
        price: 8,
        currency: 'coins',
        effect: '当场赏玩：心智 +16',
        lore: '细竹签扎的朱红八叶风车，雨丝里滴溜溜地转，黑猫竖着耳朵扑了两步。',
        instantFX: { sanity: 16, toast: '买下一盏红纸风车，风车在细雨里轻转，黑猫好奇地追逐叶尖（心智 +16）' },
      },
      {
        id: 'sun_candle',
        consumableId: 'cons_paper_candle',
        name: '白纸烛',
        glyph: '烛',
        tag: '祭礼 · 消耗品',
        price: 14,
        currency: 'coins',
        effect: '心智 +20 · 命火 +10',
        lore: '素蜡浇成的细身白烛，在浓雾中燃起静谧淡青焰心，可安抚游离阴气。',
      },
      {
        id: 'sun_oil',
        consumableId: 'cons_lamp_oil',
        name: '松脂灯油',
        glyph: '油',
        tag: '增明 · 消耗品',
        price: 18,
        currency: 'coins',
        effect: '45 秒扩大油灯照亮范围 · 阳火 +25',
        lore: '更夫留下的清亮松脂煤油，夜探暗巷必不可少。',
      },
      {
        id: 'sun_talisman_hell',
        consumableId: 'cons_cinnabar_talisman',
        name: '朱砂黄符（冥纸换取）',
        glyph: '符',
        tag: '阴契兑换 · 消耗品',
        price: 2,
        currency: 'hellNotes',
        effect: '阳火 +25 · 心智 +12',
        lore: '投入两张往生冥纸于竹签筒中，取走压在红布下的一张朱砂黄符。',
      },
    ],
  },
};

export const ShopTradeModal: React.FC<{ shopId: ShopId }> = ({ shopId }) => {
  const { state, dispatch, closeOverlay } = useGameStore();
  const [selectedId, setSelectedId] = useState<string>(SHOP_CONFIGS[shopId].goods[0].id);
  const shop = SHOP_CONFIGS[shopId];
  const selected = shop.goods.find((g) => g.id === selectedId) ?? shop.goods[0];

  const handleBuy = (item: ShopGoodsItem) => {
    const balance = item.currency === 'coins' ? state.coins : state.hellNotes;
    if (balance < item.price) {
      soundManager.playMechanismClick();
      dispatch({
        type: 'SET_TOAST',
        message: item.currency === 'coins'
          ? `民国铜钱不足（需要 ${item.price} 枚，当前 ${state.coins} 枚）。`
          : `往生冥纸不足（需要 ${item.price} 张，当前 ${state.hellNotes} 张）。`,
      });
      return;
    }

    soundManager.playChime('unlock');
    if (item.currency === 'coins') {
      dispatch({ type: 'ADJUST_COINS', delta: -item.price });
    } else {
      dispatch({ type: 'ADJUST_HELL_NOTES', delta: -item.price });
    }

    if (item.consumableId) {
      dispatch({
        type: 'ADD_CONSUMABLE',
        consumableId: item.consumableId,
        count: 1,
        toast: `购入【${item.name}】×1（已存入行囊消耗品页）`,
      });
    } else if (item.instantFX) {
      if (item.instantFX.sanity) dispatch({ type: 'ADJUST_SANITY', delta: item.instantFX.sanity });
      if (item.instantFX.yang) dispatch({ type: 'ADJUST_YANG', delta: item.instantFX.yang });
      if (item.instantFX.hp) dispatch({ type: 'ADJUST_HP', delta: item.instantFX.hp });
      dispatch({ type: 'SET_TOAST', message: item.instantFX.toast });
    }
  };

  const ownedCount = selected.consumableId ? (state.consumables[selected.consumableId] ?? 0) : null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-4 md:p-6 pointer-events-auto select-none"
      role="dialog"
      aria-label={shop.title}
    >
      <AntiqueScrollPanel
        variant={state.isSpiritVision ? 'crimson' : 'bronze'}
        sealText={shop.seal}
        className="w-full max-w-[960px] max-h-[88vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#a88452]/35 bg-[#150f0b]">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4 text-[#d8b06c] shrink-0" />
              <h2 className="text-[19px] font-bold tracking-[0.18em] text-[#f2dfb9] truncate">{shop.title}</h2>
            </div>
            <p className="text-[12px] text-[#a8906e] mt-0.5 truncate">
              {shop.keeper}
              <span className="mx-2 text-[#5f4d36]">·</span>
              {shop.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-3 text-[12px] text-[#d6c2a2] whitespace-nowrap">
              <span className="inline-flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-[#e6c175]" />
                铜钱 <strong className="font-mono-num text-[#f2d694]">{state.coins}</strong>
              </span>
              <span className="text-[#5e4c36]">·</span>
              <span className="inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#d97b6d]" />
                冥纸 <strong className="font-mono-num text-[#f0aba0]">{state.hellNotes}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={closeOverlay}
              className="px-3 py-1.5 flex items-center gap-1.5 text-[12px] text-[#dfc7a0] border border-[#8f7047]/55 hover:border-[#e3be7d] rounded-[3px] whitespace-nowrap cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>离开铺面 (ESC)</span>
            </button>
          </div>
        </div>

        {/* Keeper Greeting */}
        <div className={`px-6 py-3 text-[13px] leading-relaxed border-b border-[#8f7047]/25 ${state.isSpiritVision ? 'bg-[#210d0f] text-[#f0b4a8]' : 'bg-[#1a130e] text-[#e2d0b3]'}`}>
          {state.isSpiritVision ? shop.greetingSpirit : shop.greetingNormal}
        </div>

        {/* Body: Ledger list + Item Detail */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          {/* Goods list */}
          <div className="flex-1 overflow-y-auto antique-scroll p-5 space-y-2.5">
            {shop.goods.map((item) => {
              const isSelected = item.id === selected.id;
              const stockOwned = item.consumableId ? (state.consumables[item.consumableId] ?? 0) : null;
              const canAfford = (item.currency === 'coins' ? state.coins : state.hellNotes) >= item.price;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`flex items-center justify-between gap-4 px-4 py-3 rounded-[4px] border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#281d14] border-[#dfb874]'
                      : 'bg-[#16100c] border-[#6e5538]/45 hover:border-[#b5915b]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 shrink-0 rounded-[3px] bg-[#120d09] border border-[#8f7047]/55 flex items-center justify-center text-[#ebd093] font-bold text-[18px]">
                      {item.consumableId ? <ItemIcon id={item.consumableId} size={28} /> : item.glyph}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-[15px] font-semibold tracking-wider text-[#f3e3c6] truncate">{item.name}</span>
                        <span className="text-[11px] text-[#a38b68] whitespace-nowrap">{item.tag}</span>
                        {stockOwned !== null && (
                          <span className="text-[11px] font-mono-num text-[#8ec99f] whitespace-nowrap">行囊已有 ×{stockOwned}</span>
                        )}
                      </div>
                      <div className="text-[12px] text-[#cbb694] mt-0.5 truncate">{item.effect}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className={`text-right font-mono-num text-[13px] whitespace-nowrap ${item.currency === 'coins' ? 'text-[#f0cf86]' : 'text-[#eb9f92]'}`}>
                      {item.price} {item.currency === 'coins' ? '铜钱' : '冥纸'}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(item.id);
                        handleBuy(item);
                      }}
                      className={`px-3.5 py-1.5 text-[12px] tracking-wider rounded-[3px] border whitespace-nowrap cursor-pointer transition-colors ${
                        canAfford
                          ? 'bg-[#8f2920] hover:bg-[#a93328] text-[#fff2dc] border-[#df8a74]'
                          : 'bg-[#1b1510] text-[#7c6a52] border-[#524231]/55'
                      }`}
                    >
                      购置
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right detail panel */}
          <aside className="w-full md:w-[290px] shrink-0 border-t md:border-t-0 md:border-l border-[#a88452]/30 bg-[#140e0a] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-[4px] bg-[#1c140e] border border-[#b58f58]/60 flex items-center justify-center text-[#f2d38c] text-[24px] font-bold shrink-0">
                  {selected.consumableId ? <ItemIcon id={selected.consumableId} size={36} /> : selected.glyph}
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#a38b68] tracking-wider">{selected.tag}</div>
                  <h3 className="text-[17px] font-bold tracking-wider text-[#f3e1be] truncate">{selected.name}</h3>
                </div>
              </div>

              <div className="h-px bg-[#8f7047]/30" />

              <div className="space-y-1">
                <div className="text-[11px] text-[#ad936e] tracking-wider">效用</div>
                <p className="text-[13px] text-[#f2d69b] leading-relaxed">{selected.effect}</p>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] text-[#ad936e] tracking-wider">风物记述</div>
                <p className="text-[12.5px] text-[#d6c5aa] leading-relaxed">
                  {selected.consumableId && CONSUMABLE_CATALOG[selected.consumableId]
                    ? CONSUMABLE_CATALOG[selected.consumableId].lore
                    : selected.lore}
                </p>
              </div>

              {ownedCount !== null && (
                <div className="pt-2 border-t border-[#8f7047]/25 text-[12px] text-[#b9a382] flex justify-between">
                  <span>当前行囊存量</span>
                  <strong className="font-mono-num text-[#f0d8a8]">× {ownedCount}</strong>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleBuy(selected)}
              className="w-full py-2.5 px-4 text-[13px] font-semibold tracking-[0.18em] text-[#fff2dc] bg-[#8f2920] hover:bg-[#ab3529] border border-[#e39178] rounded-[3px] cursor-pointer transition-colors"
            >
              以 {selected.price} {selected.currency === 'coins' ? '铜钱' : '冥纸'} 购置
            </button>
          </aside>
        </div>
      </AntiqueScrollPanel>
    </div>
  );
};
