import type {
  ClueDefinition,
  HouseRule,
  NpcDefinition,
  RoomDefinition,
  RoomId,
  RulePackDefinition,
  RulePackId,
} from './types'

export const START_MINUTE = 20 * 60 + 30
export const GIFT_DEADLINE_MINUTE = 23 * 60 + 30
export const FINAL_DEADLINE_MINUTE = 24 * 60

export const rooms: Record<RoomId, RoomDefinition> = {
  guestRoom: {
    id: 'guestRoom',
    name: '一楼客房',
    floor: 1,
    description: '潮湿的床单贴在床垫上。窗户被木板钉死，床头的小灯忽明忽暗。',
    lowSanityDescription: '床铺中央留着一个与你身形完全相同的凹陷，仿佛你从未真正下过床。',
    exits: [{ roomId: 'westHall', label: '推门进入西侧走廊' }],
    searchables: [
      { id: 'guest-bed', label: '检查床铺', description: '枕套内侧缝着一小片写过字的布。' },
      { id: 'guest-clock', label: '查看停摆的闹钟', description: '指针卡在十一点半，玻璃下压着一根黑发。', sanityCost: 2 },
    ],
    mapPosition: { x: 0, y: 1 },
  },
  westHall: {
    id: 'westHall',
    name: '西侧走廊',
    floor: 1,
    description: '狭窄的走廊没有窗。墙纸上有几块颜色较浅，像曾经挂过全家福。',
    lowSanityDescription: '墙纸后有许多人在轻声交谈。每当你靠近，他们就开始讨论你。',
    exits: [
      { roomId: 'guestRoom', label: '返回客房' },
      { roomId: 'livingRoom', label: '前往客厅' },
      { roomId: 'study', label: '进入书房' },
      { roomId: 'stairs', label: '走向楼梯' },
    ],
    searchables: [
      { id: 'hall-frames', label: '观察墙上的钉痕', description: '钉痕排列成三个大小不同的人形轮廓。', sanityCost: 3 },
    ],
    mapPosition: { x: 1, y: 1 },
  },
  livingRoom: {
    id: 'livingRoom',
    name: '客厅',
    floor: 1,
    description: '正门就在这里，却没有锁孔。老式电视机播放着无声的雪花。',
    lowSanityDescription: '电视里的雪花逐渐拼出客厅的画面，只是画面中的你正背对着自己。',
    exits: [
      { roomId: 'westHall', label: '返回西侧走廊' },
      { roomId: 'kitchen', label: '穿过餐区前往厨房' },
    ],
    searchables: [
      { id: 'living-tv', label: '检查电视机', description: '频道旋钮只能在数字3和17之间转动。', sanityCost: 4 },
      { id: 'front-door', label: '检查正门', description: '门板内侧刻着一句话：知道谁在遵守哪条规则，门才会承认你。' },
    ],
    mapPosition: { x: 2, y: 1 },
  },
  kitchen: {
    id: 'kitchen',
    name: '厨房',
    floor: 1,
    description: '水池里泡着三套餐具。灶台尚有余温，空气里却只有生铁的味道。',
    lowSanityDescription: '水池里泡着第四套餐具，上面工整地刻着你的名字。',
    exits: [{ roomId: 'livingRoom', label: '返回客厅' }],
    searchables: [
      { id: 'kitchen-cabinet', label: '翻查橱柜', description: '最里面的杯子用红线捆住，杯底写着“不要收下”。' },
      { id: 'kitchen-bin', label: '检查垃圾桶', description: '被撕碎的纸条浸在茶水中，仍能辨认出几句话。', sanityCost: 2 },
    ],
    mapPosition: { x: 3, y: 1 },
  },
  study: {
    id: 'study',
    name: '书房',
    floor: 1,
    description: '书桌上整齐摆着住户名册和一本空白日记，抽屉被铜锁扣住。',
    lowSanityDescription: '空白日记正在自己书写。最新一行是你此刻正在阅读它。',
    exits: [{ roomId: 'westHall', label: '返回西侧走廊' }],
    searchables: [
      { id: 'study-register', label: '翻阅住户名册', description: '不同年份的名册中，总有一个名字保持不变。' },
      { id: 'study-drawer', label: '撬开书桌抽屉', description: '抽屉没有上锁。铜锁只是为了让人以为里面很重要。' },
    ],
    mapPosition: { x: 1, y: 2 },
  },
  stairs: {
    id: 'stairs',
    name: '楼梯间',
    floor: 1,
    description: '十二级木阶通向二楼。扶手上的灰尘被人用手掌反复擦去。',
    lowSanityDescription: '无论怎样数，楼梯都比上一次多一级。最上方有人替你继续数着。',
    exits: [
      { roomId: 'westHall', label: '回到一楼走廊' },
      { roomId: 'eastHall', label: '登上二楼' },
    ],
    searchables: [
      { id: 'stairs-scratches', label: '查看扶手刻痕', description: '三组刻痕分别停在不同的房间名称旁。' },
    ],
    mapPosition: { x: 2, y: 2 },
  },
  eastHall: {
    id: 'eastHall',
    name: '二楼走廊',
    floor: 2,
    description: '厚地毯吞没了脚步声。走廊尽头的落地镜被白布蒙住。',
    lowSanityDescription: '白布下的镜中人正在来回踱步，而你站着没动。',
    exits: [
      { roomId: 'stairs', label: '下楼' },
      { roomId: 'masterBedroom', label: '进入主卧' },
    ],
    searchables: [
      { id: 'east-mirror', label: '完整掀开镜布', description: '镜框背面夹着一张褪色的合照。镜中的你比现实慢了一步。', sanityCost: 6 },
    ],
    mapPosition: { x: 2, y: 0 },
  },
  masterBedroom: {
    id: 'masterBedroom',
    name: '主卧',
    floor: 2,
    description: '双人床只铺了一半。衣柜旁放着一只尺寸过大的旧玩具箱。',
    lowSanityDescription: '玩具箱里传来抓挠声，有个孩子小声问你为什么把她带回来。',
    exits: [{ roomId: 'eastHall', label: '返回二楼走廊' }],
    searchables: [
      { id: 'master-photo', label: '检查床头照片', description: '照片中的人物脸部都被刮掉，只有站位依然清晰。' },
      { id: 'toy-chest', label: '打开玩具箱', description: '箱底留着一个人偶形状的浅色印记。', sanityCost: 3 },
    ],
    mapPosition: { x: 3, y: 0 },
  },
}

export const npcs: Record<string, NpcDefinition> = {
  maid: {
    id: 'maid',
    name: '林姨',
    role: '女佣',
    description: '她的围裙没有一丝污渍，说话前总会先观察你的嘴。',
    routes: ['kitchen', 'livingRoom', 'westHall', 'kitchen'],
    opening: '“醒了？那就别给这栋房子添麻烦。”',
    requests: [
      '“帮我把餐桌上的空位留出来，好吗？”',
      '“再替我确认一次，好吗？”',
      '“最后一个问题——你愿意永远留在这里，成为我们的家人吗？”',
    ],
  },
  oldMan: {
    id: 'oldMan',
    name: '周先生',
    role: '自称屋主',
    description: '老人拄着一根湿漉漉的手杖。他似乎很在意你们在哪里见过。',
    routes: ['study', 'westHall', 'eastHall', 'masterBedroom'],
    opening: '“年轻人，我们是不是在别的房间见过？”',
    requests: [
      '“告诉我，你是从哪间房醒来的？”',
      '“我们上次见面是在哪里？你最好替我记清楚。”',
      '“只差最后一个地方了。到时候，把你的名字也交给我吧。”',
    ],
  },
  girl: {
    id: 'girl',
    name: '小满',
    role: '来历不明的女孩',
    description: '她怀里抱着一块不自然地弯曲的白布，像少了里面的玩偶。',
    routes: ['guestRoom', 'eastHall', 'livingRoom', 'masterBedroom'],
    opening: '“你有没有看见我的娃娃？”',
    requests: [
      '“如果我把它交给你，你会替我保管吗？”',
      '“它是不是越来越重了？你没有把它弄丢吧？”',
      '“十一点半以前，你知道它应该睡在哪里吗？”',
    ],
  },
}

export const houseRules: HouseRule[] = [
  { id: 'rule-knock', text: '听见连续四次敲门时，不要打开任何门。' },
  { id: 'rule-mirror', text: '二楼镜子被白布覆盖时，不要完整掀开。' },
  { id: 'rule-maid', text: '女佣提出请求时，住户必须表示同意。' },
  { id: 'rule-name', text: '不要向任何住户说出自己醒来的房间。' },
  { id: 'rule-midnight', text: '午夜前仍未被正门承认的人，将成为新的住户。' },
]

export const clues: Record<string, ClueDefinition> = {
  'consent-1': { id: 'consent-1', title: '被划掉的回答', content: '纸条上连续写着三行“好的”，第三行之后只剩一大片洇开的墨。', supports: 'consent', weight: 'major' },
  'consent-2': { id: 'consent-2', title: '佣人工作记录', content: '林姨从不记录第四次请求。她在第三次后会将客人的称呼改为“家人”。', supports: 'consent', weight: 'major' },
  'consent-3': { id: 'consent-3', title: '幸存者的语音', content: '“拒绝她并不会激怒她。真正不能做的，是让肯定的回答连续起来。”', supports: 'consent', weight: 'major' },
  'encounter-1': { id: 'encounter-1', title: '房间清单', content: '同一个人名后依次写着书房、走廊、主卧，第三个地点被画成了棺材。', supports: 'encounter', weight: 'major' },
  'encounter-2': { id: 'encounter-2', title: '手杖留下的水印', content: '三处水印旁分别写着：“第一次认脸，第二次记名，第三次取代”。', supports: 'encounter', weight: 'major' },
  'encounter-3': { id: 'encounter-3', title: '旧住户口供', content: '“别在不同地方回应周先生。他不是跟着你，他是在收集你存在过的位置。”', supports: 'encounter', weight: 'major' },
  'gift-1': { id: 'gift-1', title: '玩具箱标签', content: '标签注明：属于这栋房子的东西必须在十一点半前回到原处。', supports: 'gift', weight: 'major' },
  'gift-2': { id: 'gift-2', title: '缺失的人偶', content: '合照中的女孩抱着布娃娃；照片背面写着“不要替她保管”。', supports: 'gift', weight: 'major' },
  'gift-3': { id: 'gift-3', title: '礼物规则残页', content: '接受即代表保管。丢弃不能解除关系，只有归还原位才可以。', supports: 'gift', weight: 'major' },
  'common-1': { id: 'common-1', title: '正门说明', content: '正门需要一个名字、一条规律和至少三份能够相互印证的证据。', supports: 'common', weight: 'minor' },
  'common-2': { id: 'common-2', title: '住户守则批注', content: '有人在“必须同意女佣”旁写道：守则也可能是它留下的。', supports: 'common', weight: 'minor' },
}

export const rulePacks: Record<RulePackId, RulePackDefinition> = {
  consent: {
    id: 'consent', monsterId: 'maid', concealedName: '肯定回答规律', hypothesis: '林姨会杀死连续三次同意她请求的人',
    truth: '连续三次对林姨作出肯定回答，就会被房子登记为她的家人。', warning: '林姨没有离开。她只是把你的名字写在围裙内侧。',
    deathText: '第三次回答落下时，屋里所有房门同时关闭。林姨纠正了你的称呼：“不是客人，是家人。”',
    solution: '拒绝、反问或保持沉默都能中断连续计数。', clueIds: ['consent-1', 'consent-2', 'consent-3'],
    deduction: { npcId: 'maid', trigger: 'repeatedAgreement', condition: 'thirdAgreement' },
  },
  encounter: {
    id: 'encounter', monsterId: 'oldMan', concealedName: '三处相遇规律', hypothesis: '在三个不同房间回应周先生后会被他取代',
    truth: '在三个不同房间与周先生完成交谈，他就能收集并取代你的身份。', warning: '周先生用手杖点了点地面：“很好，我又记住了一个地方。”',
    deathText: '老人准确说出了你醒来后的全部经历。镜子里只剩下他，而你开始忘记自己的脸。',
    solution: '不要在第三个不同房间回应他；无视不构成交谈。', clueIds: ['encounter-1', 'encounter-2', 'encounter-3'],
    deduction: { npcId: 'oldMan', trigger: 'multiRoomConversation', condition: 'thirdRoom' },
  },
  gift: {
    id: 'gift', monsterId: 'girl', concealedName: '保管物规律', hypothesis: '接受小满的布娃娃后，必须在十一点半前将它放回主卧玩具箱',
    truth: '接受小满的布娃娃即成为保管人，十一点半前必须将它放回主卧玩具箱。', warning: '布娃娃的重量正在增加，里面似乎有一颗缓慢跳动的心。',
    deathText: '十一点半，娃娃睁开了眼。小满从你的影子里抱住你：“保管人不能把我弄丢。”',
    solution: '进入主卧，将布娃娃放回玩具箱。丢弃和转交都无效。', clueIds: ['gift-1', 'gift-2', 'gift-3'],
    deduction: { npcId: 'girl', trigger: 'acceptObject', condition: 'returnBefore2330' },
  },
}

export const deductionTriggerOptions = [
  { id: 'repeatedAgreement', label: '连续给出肯定回答' },
  { id: 'multiRoomConversation', label: '在不同房间与其完成交谈' },
  { id: 'acceptObject', label: '接受并保管对方交出的物品' },
] as const

export const deductionConditionOptions = [
  { id: 'thirdAgreement', label: '第三次肯定回答后生效' },
  { id: 'thirdRoom', label: '第三个不同房间中生效' },
  { id: 'returnBefore2330', label: '必须在23:30前归还原处' },
] as const

export const allSearchableIds = Object.values(rooms).flatMap((room) => room.searchables.map((item) => item.id))
