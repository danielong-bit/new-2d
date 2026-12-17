import React from 'react';
import { WORLD_ZONES } from '../../data/worldMap';
import { TOWN_MAP_ART_URL } from '../../engine/chromaKey.utils';

export const InkMap = React.memo(function InkMap({ visible }: { visible: boolean }) {
  const roadPath = 'M215 585L545 360L838 185L880 144 M98 390L252 425L545 360L770 391L1120 492 M770 391L662 542L528 505L878 638'+(visible?' M214 411L138 312':'');
  return (
    <g pointerEvents="none" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <radialGradient id="lf-vignette" cx="50%" cy="50%" r="65%">
          <stop offset="68%" stopColor="#0d0906" stopOpacity="0" />
          <stop offset="100%" stopColor="#0d0906" stopOpacity="0.62" />
        </radialGradient>
        <radialGradient id="lf-mystery-fog" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1b2626" stopOpacity="0.92" />
          <stop offset="65%" stopColor="#263535" stopOpacity="0.74" />
          <stop offset="100%" stopColor="#263535" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* High-resolution illustrated Lingfo Town map */}
      <image
        href={TOWN_MAP_ART_URL}
        x="0"
        y="0"
        width="1280"
        height="720"
        preserveAspectRatio="xMidYMid slice"
      />

      {/* Soft antique vignette */}
      <rect width="1280" height="720" fill="url(#lf-vignette)" />

      {/* Fog shroud over hidden ④ 神秘老宅 until unlocked */}
      {!visible && (
        <g>
          <ellipse cx="145" cy="312" rx="132" ry="96" fill="url(#lf-mystery-fog)" />
          <text x="145" y="318" textAnchor="middle" fill="#b7c6bd" opacity="0.72" fontSize="18" fontFamily="KaiTi,serif" letterSpacing="4">
            荒雾锁宅
          </text>
        </g>
      )}

      {/* Subtle golden-ink path lines linking the 9 landmarks */}
      <g fill="none">
        <path d={roadPath} stroke="#1a120a" strokeWidth="6" opacity="0.45" />
        <path d={roadPath} stroke="#ebd095" strokeWidth="2.4" strokeDasharray="7 8" opacity="0.78" />
      </g>

      <g fill="#ffe7b3" fontSize="18" stroke="#20150e" strokeWidth="4" paintOrder="stroke"><text x="732" y="376">三岔桥头</text><text x="911" y="420">鬼新娘桥</text><text x="74" y="375">西桥 · 封</text></g>
      {/* Top-left calligraphy title stamp & canal inscription */}
      <g fontFamily="KaiTi,serif" fontWeight="bold" textAnchor="middle">
        <rect x="26" y="24" width="60" height="196" rx="4" fill="#18120cf0" stroke="#b38d53" strokeWidth="1.6" />
        <text x="56" y="62" fontSize="30" fill="#f0ddb6">
          灵<tspan x="56" dy="38">佛</tspan><tspan x="56" dy="38">镇</tspan>
        </text>
        <rect x="38" y="160" width="36" height="44" rx="2" fill="#8f291c" />
        <text x="56" y="179" fontSize="14" fill="#f6e6c3">
          舆<tspan x="56" dy="18">图</tspan>
        </text>
        <text x="645" y="688" fontSize="20" fill="#e7d6b3" opacity="0.82" letterSpacing="14" stroke="#15100b" strokeWidth="3" paintOrder="stroke">
          青雾运河
        </text>
      </g>

      {/* Double antique scroll border */}
      <rect x="10" y="10" width="1260" height="700" stroke="#a68149" strokeWidth="2.5" fill="none" opacity="0.75" />
      <rect x="16" y="16" width="1248" height="688" stroke="#6d522e" strokeWidth="1" fill="none" opacity="0.7" />
    </g>
  );
});
