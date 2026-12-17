import type { PaperBridePuzzleId } from '../../data/questsAndGates';

export interface SideRoomClue {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  normalText: string;
  spiritText: string;
}

export interface SubRoomDef {
  skinId: string;
  name: string;
  shortName: string;
  subtitle: string;
  isPuzzleHost?: boolean;
  /** Optional fallback ambient backdrop gradient & architecture motif for exploration rooms */
  palette: [string, string, string];
  atmosphereText: string;
  spiritAtmosphereText: string;
  clues?: SideRoomClue[];
}

export interface MultiRoomWing {
  defaultIndex: number;
  rooms: SubRoomDef[];
}

export const MULTI_ROOM_WINGS: Partial<Record<PaperBridePuzzleId, MultiRoomWing>> = {
  paper_shop_dual: {
    defaultIndex: 1,
    rooms: [
      {
        skinId: 'paper_shop_foyer',
        name: '陰德紙扎鋪 · 铺前迎客廊',
        shortName: '铺前迎客廊',
        subtitle: '白奠纸灯低垂，门帘后隐约传来竹篾折响',
        palette: ['#181210', '#241a15', '#0d0908'],
        atmosphereText: '门槛两侧堆着未扎完的竹骨马架，纸屑在穿堂冷风里轻轻翻卷。',
        spiritAtmosphereText: '【灵视】白灯笼投下的影子并非纸人，而是数个跪伏朝拜古寺方向的人影。',
        clues: [
          {
            id: 'ps_foyer_lantern',
            label: '檐下白“奠”灯',
            xPct: 26,
            yPct: 30,
            normalText: '惨白宣纸糊的灯罩被潮气浸软，黑墨“奠”字边缘渗出淡淡水痕。',
            spiritText: '【灵视】灯罩内壁用细朱砂写着一行倒字：「凡入柜台辨伪者，莫信无影之客。」',
          },
          {
            id: 'ps_foyer_bamboo',
            label: '青竹骨架捆',
            xPct: 72,
            yPct: 62,
            normalText: '削得极细的慈竹篾条，捆绳上挂着一张标着“民国十七年冬”的账签。',
            spiritText: '【灵视】竹节切口处泛着极淡的血红浆痕，像被长期浸过红线朱砂池。',
          },
        ],
      },
      {
        skinId: 'paper_shop_counter',
        name: '往生纸扎铺 · 柜台辨伪与红线阵',
        shortName: '柜台红线厅',
        subtitle: '主解谜厅 · 辨别纸人破绽并布设五方红线阵',
        isPuzzleHost: true,
        palette: ['#1a1310', '#2a1c16', '#0e0a09'],
        atmosphereText: '细查画面各处细节；必要时按 [Q] 开启黑猫灵视。',
        spiritAtmosphereText: '【灵视已开】朱砂线脉与纸人破绽在红光下清晰浮现。',
      },
      {
        skinId: 'paper_shop_workbench',
        name: '往生纸扎铺 · 扎纸颜料偏间',
        shortName: '颜料偏间',
        subtitle: '长条木案摆满辰砂碗、松烟墨与未点睛的纸童',
        palette: ['#1b1212', '#2b1817', '#100909'],
        atmosphereText: '偏间木桌上排着七只青花颜料碟，唯独最右一只朱砂碗仍是温润未干。',
        spiritAtmosphereText: '【灵视】案上未点睛的纸童齐刷刷偏过头来，纸面泛起极细的裂纹。',
        clues: [
          {
            id: 'ps_work_cinnabar',
            label: '未干辰砂研钵',
            xPct: 34,
            yPct: 54,
            normalText: '石钵里研着细腻暗红辰砂，钵沿搁着半截沾满红粉的细麻线。',
            spiritText: '【灵视】辰砂表面浮出一枚小小的金印轮廓——正是镇压阴煞的五方阵眼纹。',
          },
          {
            id: 'ps_work_ledger',
            label: '压镇旧账簿',
            xPct: 68,
            yPct: 44,
            normalText: '账簿里记录着各户定制纸轿、纸马的数目，最后三页被人匆忙撕去。',
            spiritText: '【灵视】残存的墨印穿透纸背，隐约可见「林宅大婚纸轿二乘，止于古刹」字样。',
          },
        ],
      },
      {
        skinId: 'paper_shop_backroom',
        name: '往生纸扎铺 · 阴冷后堂暗库',
        shortName: '后堂暗库',
        subtitle: '高架木橱排满蒙尘冥器，深处锁着一道铁皮暗门',
        palette: ['#101216', '#1c1d24', '#09090c'],
        atmosphereText: '后堂终年不见天光，墙角铁箱堆满陈年黄表纸，空气里弥漫着湿冷浆糊味。',
        spiritAtmosphereText: '【灵视】暗库深处的墙缝不断渗出黑灰细丝，与古刹方向的怨气遥相呼应。',
        clues: [
          {
            id: 'ps_back_coffer',
            label: '落灰樟木暗箱',
            xPct: 48,
            yPct: 58,
            normalText: '箱盖上贴着一道褪色封条，箱缝里卡着几粒陈年艾草干叶。',
            spiritText: '【灵视】封条之下传来细微的铜铃颤音，提醒你集齐信物后速赴学校西墙铁门。',
          },
        ],
      },
    ],
  },

  lin_house_altar: {
    defaultIndex: 1,
    rooms: [
      {
        skinId: 'lin_house_porch',
        name: '林家老宅 · 朱漆门廊石阶',
        shortName: '朱漆门廊',
        subtitle: '半撕红囍字垂落，白丧灯在细雨里轻轻晃动',
        palette: ['#1a1110', '#2b1915', '#0e0908'],
        atmosphereText: '老宅门环生满铜绿，石阶积水映出檐下两盏白纸灯笼的惨淡倒影。',
        spiritAtmosphereText: '【灵视】撕裂的“囍”字裂口渗出暗红丝线，仿佛喜事与丧仪在同一夜强行缝合。',
        clues: [
          {
            id: 'lh_porch_xi',
            label: '撕裂红“囍”残纸',
            xPct: 38,
            yPct: 42,
            normalText: '朱红剪纸被人从正中斜斜撕开一半，残角却用白浆糊重新粘在门板上。',
            spiritText: '【灵视】残纸背面藏着一行急促墨迹：「小盏莫忘归序，林门长辈皆在梦外守你。」',
          },
          {
            id: 'lh_porch_lion',
            label: '阶前青石小狮',
            xPct: 72,
            yPct: 68,
            normalText: '石狮底座刻着林氏迁居灵佛镇的纪年，狮口含着的石珠被人摸得油亮。',
            spiritText: '【灵视】石狮双目微微泛青，正警觉地望着古刹山门方向。',
          },
        ],
      },
      {
        skinId: 'lin_house_altar',
        name: '林家老宅 · 正堂祖龛供桌',
        shortName: '正堂供桌',
        subtitle: '主解谜厅 · 按长幼昭穆排正林氏祖龛牌位',
        isPuzzleHost: true,
        palette: ['#1a130f', '#2a1d15', '#0e0a08'],
        atmosphereText: '细查祖龛牌位刻字与供桌线索；按 [Q] 可借黑猫灵视察看隐墨。',
        spiritAtmosphereText: '【灵视已开】木牌裂纹间浮出陈年血字与序位提示。',
      },
      {
        skinId: 'lin_house_bedroom',
        name: '林家老宅 · 尘封旧厢房',
        shortName: '尘封厢房',
        subtitle: '雕花木窗半掩，梳妆台上留着一盏未燃尽的铜油灯',
        palette: ['#131418', '#202129', '#0b0b0e'],
        atmosphereText: '旧被褥叠得方方正正，仿佛主人只是出门买菜，却再也没有跨回门槛。',
        spiritAtmosphereText: '【灵视】镜面蒙尘处短暂映出童年林小盏提灯奔跑的暖黄剪影，转瞬化作微光散去。',
        clues: [
          {
            id: 'lh_bed_mirror',
            label: '蒙尘铜镜妆台',
            xPct: 52,
            yPct: 46,
            normalText: '镜框雕着并蒂莲纹，抽屉半开，里面压着一枚干枯的桂花书签。',
            spiritText: '【灵视】镜面浮现暖黄字影：「灯火未绝，旧梦可破——记住真正爱过你的人。」',
          },
        ],
      },
    ],
  },

  school_classroom: {
    defaultIndex: 1,
    rooms: [
      {
        skinId: 'school_corridor',
        name: '古镇学校 · 绿灯长廊',
        shortName: '绿灯走廊',
        subtitle: '吊灯发着惨绿微光，黑板报粉笔字在潮气里剥落',
        palette: ['#0f1a16', '#162922', '#080e0c'],
        atmosphereText: '木地板踩上去嘎吱作响，墙上挂着泛黄的民国学堂作息表。',
        spiritAtmosphereText: '【灵视】走廊尽头回荡着断续的童谣朗读声，停在“莫往后山古寺行”一句。',
        clues: [
          {
            id: 'sc_cor_bell',
            label: '墙角铜手摇铃',
            xPct: 30,
            yPct: 45,
            normalText: '沈先生上下课常用的黄铜手摇铃，木柄已被汗渍浸成深褐色。',
            spiritText: '【灵视】铃舌虽未晃动，却仿佛有清越余音震散了廊间的阴湿寒雾。',
          },
        ],
      },
      {
        skinId: 'school_classroom',
        name: '古镇学校 · 民国旧教室',
        shortName: '民国教室',
        subtitle: '主解谜厅 · 检视课桌黑板并寻得法器线索',
        isPuzzleHost: true,
        palette: ['#101a17', '#1a2a24', '#090e0c'],
        atmosphereText: '细查教室课桌与黑板粉笔字迹；可随时按 [Q] 切换灵视。',
        spiritAtmosphereText: '【灵视已开】黑板字迹在红光中显露隐藏批注。',
      },
      {
        skinId: 'school_gate_alley',
        name: '古镇学校 · 西墙铁门道',
        shortName: '西墙铁门道',
        subtitle: '荒草漫过青砖夹道，尽头便是通往神秘老宅的锈铁门',
        palette: ['#121417', '#1c2026', '#090a0c'],
        atmosphereText: '砖缝里钻出枯黄狗尾草，远处铁门后隐约露出神秘老宅的残破马头墙。',
        spiritAtmosphereText: '【灵视】铁门锁孔缠绕着干涸红线，需携【生锈铁钥匙】方可在室外彻底开启。',
        clues: [
          {
            id: 'sc_gate_lock',
            label: '锈迹铁门砖墙',
            xPct: 60,
            yPct: 50,
            normalText: '砖墙上留着当年封校时刷的石灰“禁”字，大部分已被雨水冲淡。',
            spiritText: '【灵视】墙根散落着几瓣焦黑佛纸，正是智净法师当年暗中往返留下的踪迹。',
          },
        ],
      },
    ],
  },

  mystery_house_monk: {
    defaultIndex: 1,
    rooms: [
      {
        skinId: 'mystery_hall',
        name: '神秘老宅 · 枯藤残破门厅',
        shortName: '枯藤门厅',
        subtitle: '枯藤攀满梁柱，石砖缝中透出陈旧檀香',
        palette: ['#161312', '#241e1b', '#0b0909'],
        atmosphereText: '天井漏下几缕惨白雾光，正厅屏风早已倾倒，露出通往书案的暗廊。',
        spiritAtmosphereText: '【灵视】梁柱间悬着数道残破镇煞黄符，护住了这间宅院未被古刹极乐梦完全吞没。',
        clues: [
          {
            id: 'mh_hall_talisman',
            label: '梁间褪色镇符',
            xPct: 44,
            yPct: 36,
            normalText: '笔锋苍劲的梵汉合璧符箓，朱砂虽暗，却仍散着若有似无的松烟香气。',
            spiritText: '【灵视】符尾署名“智净”，注明此宅藏有破除古刹第一道血封的佛匣秘卷。',
          },
        ],
      },
      {
        skinId: 'mystery_study',
        name: '神秘老宅 · 智净暗格书案',
        shortName: '智净书案',
        subtitle: '主解谜厅 · 拼合智净残经并破解四字佛匣锁',
        isPuzzleHost: true,
        palette: ['#18120e', '#281d15', '#0c0907'],
        atmosphereText: '细读残经断句，依序旋开四字佛匣机关。',
        spiritAtmosphereText: '【灵视已开】残经字行间浮现“极乐在心”的暗红批注。',
      },
      {
        skinId: 'mystery_shrine',
        name: '神秘老宅 · 尘封佛龛秘室',
        shortName: '尘封秘龛',
        subtitle: '无相木佛安静端坐，香炉下压着半卷手抄密录',
        palette: ['#171110', '#261a18', '#0a0808'],
        atmosphereText: '秘室仅有半丈见方，木佛眉目温润平和，与后山古刹那尊诡异肉佛截然不同。',
        spiritAtmosphereText: '【灵视】木佛掌心托着一团微弱却纯粹的暖金愿力，令周身寒意顿消。',
        clues: [
          {
            id: 'mh_shrine_scroll',
            label: '龛下密宗手记',
            xPct: 54,
            yPct: 58,
            normalText: '「真佛不食人间执念，唯伪佛以极乐虚梦囚人魂魄。」字迹沉痛而坚定。',
            spiritText: '【灵视】卷末附有一行小字：「三封既碎，唯有持灯直面莲台，方得醒梦天明。」',
          },
        ],
      },
    ],
  },

  temple_censer: {
    defaultIndex: 1,
    rooms: [
      {
        skinId: 'temple_gate_room',
        name: '密宗古刹 · 山门朱红前殿',
        shortName: '山门前殿',
        subtitle: '斑驳朱漆殿柱高耸，风铃在黑雾里发出沉闷呜咽',
        palette: ['#1d1010', '#301817', '#0e0707'],
        atmosphereText: '门槛极高，朱门铜钉泛着暗红冷光。穿过此殿便是古刹内院青铜大香炉。',
        spiritAtmosphereText: '【灵视】殿柱雕龙双目渗血，无数细如发丝的暗红业力正源源不断涌向大雄宝殿。',
        clues: [
          {
            id: 'tp_gate_plaque',
            label: '高悬旧匾额',
            xPct: 50,
            yPct: 26,
            normalText: '金漆剥落的黑底匾额题着“灵佛禅寺”，左下角落款早已模糊不清。',
            spiritText: '【灵视】黑底之下透出更早的血红旧字——“极乐无涯”。',
          },
        ],
      },
      {
        skinId: 'temple_censer',
        name: '密宗古刹内院 · 青铜大香炉',
        shortName: '内院青铜炉',
        subtitle: '主解谜厅 · 燃降真残香以引出炉身古篆',
        isPuzzleHost: true,
        palette: ['#1c120e', '#2c1b14', '#0e0807'],
        atmosphereText: '青铜香炉炉身覆满铜锈，炉下并无户外蒲团，唯有清冷石地。',
        spiritAtmosphereText: '【灵视已开】炉耳铭文在红雾中微微灼亮。',
      },
      {
        skinId: 'temple_well',
        name: '密宗古刹后院 · 月洞门廊道',
        shortName: '后院古井道',
        subtitle: '穿过月洞门即可望见终年渗雾的古井血封',
        palette: ['#111618', '#1a2326', '#080b0d'],
        atmosphereText: '井栏青苔湿滑，寒雾从井口缓缓漫过石阶。需返回室外前往月洞门古井处正式破封。',
        spiritAtmosphereText: '【灵视】井底传来锁链轻叩之声，第二道血封正待【朱砂黄符】与【镇魂铜铃】破除。',
        clues: [
          {
            id: 'tp_well_rim',
            label: '渗雾青石井栏',
            xPct: 52,
            yPct: 60,
            normalText: '井沿刻着密密麻麻的镇水符纹，其中两处已被暗红血垢填满。',
            spiritText: '【灵视】待香炉古篆显现后，于室外移步月洞门古井按 [E] 即可展开破封仪式。',
          },
        ],
      },
    ],
  },

  temple_well: {
    defaultIndex: 2,
    rooms: [
      {
        skinId: 'temple_gate_room',
        name: '密宗古刹 · 山门朱红前殿',
        shortName: '山门前殿',
        subtitle: '斑驳朱漆殿柱高耸，风铃在黑雾里发出沉闷呜咽',
        palette: ['#1d1010', '#301817', '#0e0707'],
        atmosphereText: '从后院回望山门，浓雾几乎将整座古镇吞没。',
        spiritAtmosphereText: '【灵视】血封碎裂之际，大雄宝殿正门正发出沉重的铜栓松动声。',
        clues: [
          {
            id: 'tp_w_gate_note',
            label: '殿柱刻痕',
            xPct: 48,
            yPct: 48,
            normalText: '柱身留着早年香客祈愿刻字，已被岁月磨得浅淡。',
            spiritText: '【灵视】刻痕间隐约可见智净法师留下的指路莲印。',
          },
        ],
      },
      {
        skinId: 'temple_censer',
        name: '密宗古刹内院 · 青铜炉影廊',
        shortName: '内院炉廊',
        subtitle: '残香余烟未散，直指后院月洞门古井',
        palette: ['#1a120f', '#281a14', '#0d0807'],
        atmosphereText: '降真残香的清烟笔直盘旋，指向后院渗雾古井。',
        spiritAtmosphereText: '【灵视】青铜炉铭文正与井底血封遥遥共振。',
        clues: [
          {
            id: 'tp_w_censer_smoke',
            label: '青铜香炉残烟',
            xPct: 50,
            yPct: 54,
            normalText: '炉灰尚温，古篆已铭记于心。',
            spiritText: '【灵视】向右深入后院古井，以【朱砂黄符】与【镇魂铜铃】即可破除第 2 道血封。',
          },
        ],
      },
      {
        skinId: 'temple_well',
        name: '密宗古刹后院 · 渗雾古井血封',
        shortName: '后院古井',
        subtitle: '主解谜厅 · 贴朱砂黄符并摇镇魂铜铃破除血封',
        isPuzzleHost: true,
        palette: ['#101618', '#192328', '#070a0d'],
        atmosphereText: '先在下方行囊选中【朱砂黄符】或【镇魂铜铃】，再点击古井施行破封。',
        spiritAtmosphereText: '【灵视已开】井口血封锁链在红光下清晰显现。',
      },
    ],
  },
};
