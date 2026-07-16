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
      { id: 'guest-bed', label: '检查床铺', description: '枕套内侧缝着一小片写过字的布。', visual: 'paper' },
      { id: 'guest-clock', label: '查看停摆的闹钟', description: '指针卡在十一点半，玻璃下压着一根黑发。', visual: 'object', sanityCost: 2 },
    ],
    mapPosition: { x: 0, y: 1, width: 2, height: 2 },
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
      { id: 'hall-frames', label: '观察墙上的钉痕', description: '钉痕排列成三个大小不同的人形轮廓。', visual: 'mark', sanityCost: 3 },
    ],
    mapPosition: { x: 2, y: 1, width: 1, height: 2 },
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
      { id: 'living-tv', label: '检查电视机', description: '频道旋钮只能在数字3和17之间转动。', visual: 'object', sanityCost: 4 },
      { id: 'front-door', label: '检查正门', description: '门板内侧刻着一句话：知道谁在遵守哪条规则，门才会承认你。', visual: 'door' },
    ],
    mapPosition: { x: 3, y: 1, width: 2, height: 2 },
  },
  kitchen: {
    id: 'kitchen',
    name: '厨房',
    floor: 1,
    description: '水池里泡着三套餐具。灶台尚有余温，空气里却只有生铁的味道。',
    lowSanityDescription: '水池里泡着第四套餐具，上面工整地刻着你的名字。',
    exits: [{ roomId: 'livingRoom', label: '返回客厅' }],
    searchables: [
      { id: 'kitchen-cabinet', label: '翻查橱柜', description: '最里面的杯子用红线捆住，杯底写着“不要收下”。', visual: 'object' },
      { id: 'kitchen-bin', label: '检查垃圾桶', description: '被撕碎的纸条浸在茶水中，仍能辨认出几句话。', visual: 'paper', sanityCost: 2 },
    ],
    mapPosition: { x: 5, y: 1, width: 1, height: 1 },
  },
  study: {
    id: 'study',
    name: '书房',
    floor: 1,
    description: '书桌上整齐摆着住户名册和一本空白日记，抽屉被铜锁扣住。',
    lowSanityDescription: '空白日记正在自己书写。最新一行是你此刻正在阅读它。',
    exits: [{ roomId: 'westHall', label: '返回西侧走廊' }],
    searchables: [
      { id: 'study-register', label: '翻阅住户名册', description: '不同年份的名册中，总有一个名字保持不变。', visual: 'paper' },
      { id: 'study-drawer', label: '撬开书桌抽屉', description: '抽屉没有上锁。铜锁只是为了让人以为里面很重要。', visual: 'paper' },
    ],
    mapPosition: { x: 0, y: 3, width: 2, height: 1 },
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
      { id: 'stairs-scratches', label: '查看扶手刻痕', description: '三组刻痕分别停在不同的房间名称旁。', visual: 'mark' },
    ],
    mapPosition: { x: 3, y: 3, width: 1, height: 1 },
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
      { id: 'east-mirror', label: '完整掀开镜布', description: '镜框背面夹着一张褪色的合照。镜中的你比现实慢了一步。', visual: 'mirror', sanityCost: 6 },
    ],
    mapPosition: { x: 1, y: 1, width: 4, height: 1 },
  },
  masterBedroom: {
    id: 'masterBedroom',
    name: '主卧',
    floor: 2,
    description: '双人床只铺了一半。衣柜旁放着一只尺寸过大的旧玩具箱。',
    lowSanityDescription: '玩具箱里传来抓挠声，有个孩子小声问你为什么把她带回来。',
    exits: [{ roomId: 'eastHall', label: '返回二楼走廊' }],
    searchables: [
      { id: 'master-photo', label: '检查床头照片', description: '照片中的人物脸部都被刮掉，只有站位依然清晰。', visual: 'photo' },
      { id: 'toy-chest', label: '打开玩具箱', description: '箱底留着一个人偶形状的浅色印记。', visual: 'object', sanityCost: 3 },
    ],
    mapPosition: { x: 4, y: 2, width: 2, height: 2 },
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
      { kind: 'help', text: '“帮我把餐桌上的空位收拾出来，好吗？”' },
      { kind: 'invitation', text: '“今晚留下来一起吃饭，好吗？”' },
      { kind: 'identity', text: '“楼下那间客房，是不是为你准备的？”' },
      { kind: 'help', text: '“替我去看看厨房的火关了没有，好吗？”' },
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
      { kind: 'identity', text: '“告诉我，你是从哪间房醒来的？”' },
      { kind: 'help', text: '“替我找找手杖上的铜环，好吗？”' },
      { kind: 'invitation', text: '“陪我去另一间房坐一会儿，怎么样？”' },
      { kind: 'identity', text: '“我们上次见面是在哪里？你还记得吧？”' },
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
      { kind: 'gift', text: '“如果我把娃娃交给你，你会替我保管吗？”' },
      { kind: 'help', text: '“你能帮我找找它原来睡觉的地方吗？”' },
      { kind: 'identity', text: '“你以前也住在这栋房子里，对不对？”' },
      { kind: 'invitation', text: '“陪我去楼上玩一会儿，好不好？”' },
    ],
  },
}

export const houseRules: HouseRule[] = [
  { id: 'rule-knock', text: '听见连续四次敲门时，不要打开任何门。' },
  { id: 'rule-mirror', text: '二楼镜子被白布覆盖时，不要完整掀开。' },
  { id: 'rule-help', text: '任何住户请求你帮忙时，必须表示同意。' },
  { id: 'rule-identity', text: '任何住户询问你的身份或来历时，必须保持沉默。' },
  { id: 'rule-midnight', text: '午夜前仍未被正门承认的人，将成为新的住户。' },
]

export const falseRuleEvidence: Record<string, string> = {
  'rule-knock': '巡夜记录的“第四次敲门”一栏被整行划掉。背面只剩一句：“不开门的人也没能离开。”',
  'rule-mirror': '镜框维修单要求今晚揭布检查，签收处却沾着一枚看不清方向的手印。',
  'rule-help': '值夜记录中，有人拒绝帮忙后仍在第二天签了离开登记；签名是否本人所写无法确认。',
  'rule-identity': '访客登记表要求填写醒来的房间，与“必须沉默”互相矛盾；旧表的处理结果已经被撕走。',
}

export const deathLimitHints: Record<number, string> = {
  3: '床柱上刻着三只睁开的眼睛，最末一只被涂成了黑色。',
  4: '墙角画着四根短蜡烛，只有最后一根的烛芯从未点燃。',
  5: '门框上并排钉着五枚生锈号码牌，末牌背面写着“空房”。',
}

export const clues: Record<string, ClueDefinition> = {
  'maid-agree-once-1': { id: 'maid-agree-once-1', title: '围裙内袋的纸角', content: '纸角只剩一句：“她问话时，别说那个最顺口的字。”后半截已经被洗衣粉泡烂。', supports: 'maid-agree-once', weight: 'major' },
  'maid-agree-once-2': { id: 'maid-agree-once-2', title: '值夜登记', content: '某位访客的第一项答复被红笔圈住，后面的栏位全是空白；姓名旁多了一枚“留宿”章。', supports: 'maid-agree-once', weight: 'major' },
  'maid-agree-once-3': { id: 'maid-agree-once-3', title: '录音末尾', content: '录音里有人刚说出“好”，椅脚便猛地拖过地面。之后只剩林姨慢慢数着餐具。', supports: 'maid-agree-once', weight: 'major' },
  'maid-agree-three-1': { id: 'maid-agree-three-1', title: '被划掉的回答', content: '纸上重复写着“好”。末尾那句“最多只能连续答应□次”中的数字被深色污迹盖住。', supports: 'maid-agree-three', weight: 'major' },
  'maid-agree-three-2': { id: 'maid-agree-three-2', title: '佣人工作记录', content: '同一位访客的答复被分成三格，最后一格连同姓名一起被人撕走。', supports: 'maid-agree-three', weight: 'major' },
  'maid-agree-three-3': { id: 'maid-agree-three-3', title: '墙后的低语', content: '断续的声音反复提醒：“她会数的……中间换句话……别让那些‘好’连在一起。”', supports: 'maid-agree-three', weight: 'major' },
  'maid-refuse-1': { id: 'maid-refuse-1', title: '皱折便签', content: '便签上写着“千万不要□她”。空缺处只剩一个像提手旁的墨迹，也可能只是水痕。', supports: 'maid-refuse', weight: 'major' },
  'maid-refuse-2': { id: 'maid-refuse-2', title: '餐桌座次', content: '一位写下“不”的访客被从客席移到了住户席，日期正是昨晚。', supports: 'maid-refuse', weight: 'major' },
  'maid-refuse-3': { id: 'maid-refuse-3', title: '破损录音', content: '林姨问完后，录音中的人说了两个字。第一个像“不”，第二个字被突然响起的尖叫盖住。', supports: 'maid-refuse', weight: 'major' },
  'encounter-1': { id: 'encounter-1', title: '房间清单', content: '某个名字后记着“书房、走廊、[被水渍覆盖]”，末尾另写着：“别再见下一次。”', supports: 'encounter', weight: 'major' },
  'encounter-2': { id: 'encounter-2', title: '手杖留下的水印', content: '水印下只能辨认出：“最多只能让他记住……处。再多一次，名字就不再……”', supports: 'encounter', weight: 'major' },
  'encounter-3': { id: 'encounter-3', title: '旧住户日记', content: '“他每换一个房间都像第一次见我。后来，名册上的字慢慢变成了他的笔迹。”', supports: 'encounter', weight: 'major' },
  'oldman-silence-1': { id: 'oldman-silence-1', title: '空白问答表', content: '问答表上连续两格没有写字，后一格的纸面被人用指甲抠穿。', supports: 'oldman-silence', weight: 'major' },
  'oldman-silence-2': { id: 'oldman-silence-2', title: '住户日记断页', content: '“我以为不回答最安全。可他数的不是答案，是我闭嘴的次数。”页脚已经缺失。', supports: 'oldman-silence', weight: 'major' },
  'oldman-silence-3': { id: 'oldman-silence-3', title: '手杖夹层纸条', content: '纸条只剩“沉默最多□次”，数字位置被手杖渗出的水泡成了洞。', supports: 'oldman-silence', weight: 'major' },
  'gift-1': { id: 'gift-1', title: '玩具箱标签', content: '标签只剩“带走的东西要在十一点□分前……”数字和后半句被指甲刮花。', supports: 'gift', weight: 'major' },
  'gift-2': { id: 'gift-2', title: '缺失的人偶', content: '合照中的女孩抱着布娃娃。照片背面有一行被擦淡的字：“不要替她……”', supports: 'gift', weight: 'major' },
  'gift-3': { id: 'gift-3', title: '礼物规则残页', content: '残页写着：“接过去就算你的。扔掉没有用，除非把它放回……”地点已经缺失。', supports: 'gift', weight: 'major' },
  'girl-refuse-gift-1': { id: 'girl-refuse-gift-1', title: '玩具交接表', content: '“拒收”一栏里的人名都被挪到了住户名单，原因一栏只画着一只哭泣的眼睛。', supports: 'girl-refuse-gift', weight: 'major' },
  'girl-refuse-gift-2': { id: 'girl-refuse-gift-2', title: '儿童字迹便签', content: '蜡笔写着：“她递东西时，千万别说□。”空格被黑色蜡块反复涂过。', supports: 'girl-refuse-gift', weight: 'major' },
  'girl-refuse-gift-3': { id: 'girl-refuse-gift-3', title: '楼梯下的录音', content: '孩子问完后，有人说出“我不要”。紧接着是布料在地板上快速拖行的声音。', supports: 'girl-refuse-gift', weight: 'major' },
  'common-1': { id: 'common-1', title: '正门说明', content: '正门需要一个名字、一条规律和至少三份能够相互印证的证据。', supports: 'common', weight: 'minor' },
  'common-2': { id: 'common-2', title: '住户守则残片', content: '布片上只剩半句话：“……提出请求时，住户必须……”末尾有人用不同笔迹补了一句：“守则也可能是它留下的。”', supports: 'common', weight: 'minor' },
}

export const rulePacks: Record<RulePackId, RulePackDefinition> = {
  'maid-agree-once': {
    id: 'maid-agree-once', monsterId: 'maid', concealedName: '首次肯定规律', hypothesis: '只要同意林姨一次，就会成为住户',
    truth: '对林姨的任何请求表示一次同意，就会立即被房子登记为她的家人。', warning: '林姨把一副干净碗筷摆在了原本空着的位置。',
    deathText: '“好”字刚出口，餐桌边便多出一把椅子。林姨替你拉开它：“家人应该坐在这里。”',
    solution: '不要表示同意；拒绝或保持沉默可以避开这条规律。', clueIds: ['maid-agree-once-1', 'maid-agree-once-2', 'maid-agree-once-3'],
    deduction: { npcId: 'maid', trigger: 'answerAgreement', condition: 'firstAgreement' },
  },
  'maid-agree-three': {
    id: 'maid-agree-three', monsterId: 'maid', concealedName: '连续肯定规律', hypothesis: '连续三次同意林姨会成为住户',
    truth: '连续三次对林姨作出肯定回答，就会被房子登记为她的家人。', warning: '林姨没有离开。她只是把你的名字写在围裙内侧。',
    deathText: '第三次回答落下时，屋里所有房门同时关闭。林姨纠正了你的称呼：“不是客人，是家人。”',
    solution: '拒绝或保持沉默都能中断连续计数。', clueIds: ['maid-agree-three-1', 'maid-agree-three-2', 'maid-agree-three-3'],
    deduction: { npcId: 'maid', trigger: 'repeatedAgreement', condition: 'thirdAgreement' },
  },
  'maid-refuse': {
    id: 'maid-refuse', monsterId: 'maid', concealedName: '拒绝回答规律', hypothesis: '明确拒绝林姨会被留下',
    truth: '只要明确拒绝林姨的一次请求，就会被房子登记为她的家人。', warning: '林姨停下擦拭餐具的动作，像是在等一个特定的回答。',
    deathText: '“不”字落下时，林姨微笑着划掉了访客登记：“会拒绝客人的，当然只有这家的主人。”',
    solution: '不要明确拒绝；同意或保持沉默可以避开这条规律。', clueIds: ['maid-refuse-1', 'maid-refuse-2', 'maid-refuse-3'],
    deduction: { npcId: 'maid', trigger: 'answerRefusal', condition: 'firstRefusal' },
  },
  encounter: {
    id: 'encounter', monsterId: 'oldMan', concealedName: '三处相遇规律', hypothesis: '在三个不同房间回应周先生后会被他取代',
    truth: '在三个不同房间与周先生完成交谈，他就能收集并取代你的身份。', warning: '周先生用手杖点了点地面：“很好，我又记住了一个地方。”',
    deathText: '老人准确说出了你醒来后的全部经历。镜子里只剩下他，而你开始忘记自己的脸。',
    solution: '不要在第三个不同房间回应他；保持沉默不构成交谈。', clueIds: ['encounter-1', 'encounter-2', 'encounter-3'],
    deduction: { npcId: 'oldMan', trigger: 'multiRoomConversation', condition: 'thirdRoom' },
  },
  'oldman-silence': {
    id: 'oldman-silence', monsterId: 'oldMan', concealedName: '沉默计数规律', hypothesis: '连续两次对周先生保持沉默会被他取代',
    truth: '连续两次对周先生保持沉默，他就会把你的沉默登记为默认交出身份。', warning: '周先生没有追问，只用手杖在地板上轻轻划下第一道痕迹。',
    deathText: '第二次沉默后，周先生替你回答了问题。你张开嘴，却发现之后所有声音都来自他的喉咙。',
    solution: '同意或拒绝都能中断沉默计数。', clueIds: ['oldman-silence-1', 'oldman-silence-2', 'oldman-silence-3'],
    deduction: { npcId: 'oldMan', trigger: 'repeatedSilence', condition: 'secondSilence' },
  },
  gift: {
    id: 'gift', monsterId: 'girl', concealedName: '保管物规律', hypothesis: '接受小满的布娃娃后，必须在十一点半前将它放回主卧玩具箱',
    truth: '接受小满的布娃娃即成为保管人，十一点半前必须将它放回主卧玩具箱。', warning: '布娃娃的重量正在增加，里面似乎有一颗缓慢跳动的心。',
    deathText: '十一点半，娃娃睁开了眼。小满从你的影子里抱住你：“保管人不能把我弄丢。”',
    solution: '进入主卧，将布娃娃放回玩具箱。丢弃和转交都无效。', clueIds: ['gift-1', 'gift-2', 'gift-3'],
    deduction: { npcId: 'girl', trigger: 'acceptObject', condition: 'returnBefore2330' },
  },
  'girl-refuse-gift': {
    id: 'girl-refuse-gift', monsterId: 'girl', concealedName: '拒收礼物规律', hypothesis: '拒绝小满递来的娃娃会被她带走',
    truth: '当小满递出布娃娃时，明确拒绝一次就会被她当作新的替代玩偶。', warning: '小满抱紧了怀中的白布，像是在等待你说出某个不该说的字。',
    deathText: '你刚说完“不需要”，小满怀里的白布便空了。下一秒，你发现自己正从那块布下面向外看。',
    solution: '可以同意接过，也可以保持沉默；不要明确拒绝赠物。', clueIds: ['girl-refuse-gift-1', 'girl-refuse-gift-2', 'girl-refuse-gift-3'],
    deduction: { npcId: 'girl', trigger: 'refuseObject', condition: 'firstGiftRefusal' },
  },
}

export const ambientEvents: Record<RulePackId, { minute: number; tone: 'warning' | 'danger'; text: string }[]> = {
  'maid-agree-once': [
    { minute: 21 * 60 + 30, tone: 'warning', text: '餐厅有人刚应了一声，所有碗碟便同时停止碰撞。' },
    { minute: 22 * 60, tone: 'danger', text: '名册翻过一页。某个答复栏只有一个被血浸开的圆圈，后面全是空白。' },
    { minute: 23 * 60, tone: 'warning', text: '林姨逐扇房门问着同一个问题，却似乎只在意每个人开口的第一个字。' },
  ],
  'maid-agree-three': [
    { minute: 21 * 60 + 30, tone: 'warning', text: '餐厅方向传来几声相同的答复，最后一个声音突然断在半途。' },
    { minute: 22 * 60, tone: 'danger', text: '墙内有人用红笔反复画着正字，最后一笔拖成了长长的血痕。' },
    { minute: 23 * 60, tone: 'warning', text: '林姨开始逐扇房门问话。她没有记录内容，只在每次相同的回答后添上一笔。' },
  ],
  'maid-refuse': [
    { minute: 21 * 60 + 30, tone: 'warning', text: '餐厅传来一句短促的否定。林姨轻声说：“这才像主人。”' },
    { minute: 22 * 60, tone: 'danger', text: '一张写着“不”的纸片从门缝滑过，边缘沾着尚未干透的血。' },
    { minute: 23 * 60, tone: 'warning', text: '林姨在走廊里重复询问。每当有人沉默，她反而显得有些失望。' },
  ],
  encounter: [
    { minute: 21 * 60 + 30, tone: 'warning', text: '不同方向先后传来手杖点地的声音，间隔像是在等待回答。' },
    { minute: 22 * 60, tone: 'warning', text: '电视雪花中闪过周先生的脸。他身后的房间不断变化，嘴形却始终在问同一句话。' },
    { minute: 23 * 60, tone: 'danger', text: '湿漉漉的脚印从一扇门延伸到另一扇门，最后一串混着血迹，形状已经与你的鞋底完全相同。' },
  ],
  'oldman-silence': [
    { minute: 21 * 60 + 30, tone: 'warning', text: '走廊里传来一次问话，随后是很长的沉默。手杖在地面划过一声。' },
    { minute: 22 * 60, tone: 'danger', text: '墙后有人替一个始终不开口的人回答，声音末尾混进了湿润的咳嗽和血沫。' },
    { minute: 23 * 60, tone: 'warning', text: '周先生自问自答地经过门外，每次停顿后都会轻轻数一下。' },
  ],
  gift: [
    { minute: 21 * 60 + 30, tone: 'warning', text: '二楼传来玩具箱开合的声音。一个孩子轻声问，拿走的东西什么时候才肯回家。' },
    { minute: 22 * 60, tone: 'warning', text: '走廊掠过抱着人偶的影子。影子停下来检查怀中，随后无声地望向你。' },
    { minute: 23 * 60, tone: 'danger', text: '玩具箱方向传来短促的惨叫。几滴新鲜血迹从楼梯上方落下，却在触地前消失了。' },
  ],
  'girl-refuse-gift': [
    { minute: 21 * 60 + 30, tone: 'warning', text: '楼上传来孩子送出礼物的声音。对方的回答很短，随后再没有脚步声。' },
    { minute: 22 * 60, tone: 'warning', text: '一块空白布料从走廊爬过，里面像裹着一个不断摇头的人。' },
    { minute: 23 * 60, tone: 'danger', text: '玩具箱里有人用成年人的声音哭喊拒绝，箱缝随即渗出一道细细的血线。' },
  ],
}

export const deductionTriggerOptions = [
  { id: 'answerAgreement', label: '对林姨表示同意' },
  { id: 'repeatedAgreement', label: '连续给出肯定回答' },
  { id: 'answerRefusal', label: '明确拒绝林姨的请求' },
  { id: 'multiRoomConversation', label: '在不同房间与其完成交谈' },
  { id: 'repeatedSilence', label: '连续对周先生保持沉默' },
  { id: 'acceptObject', label: '接受并保管对方交出的物品' },
  { id: 'refuseObject', label: '拒绝小满递出的物品' },
] as const

export const deductionConditionOptions = [
  { id: 'firstAgreement', label: '第一次同意时立即生效' },
  { id: 'thirdAgreement', label: '第三次肯定回答后生效' },
  { id: 'firstRefusal', label: '第一次明确拒绝时立即生效' },
  { id: 'thirdRoom', label: '第三个不同房间中生效' },
  { id: 'secondSilence', label: '第二次连续沉默后生效' },
  { id: 'returnBefore2330', label: '必须在23:30前归还原处' },
  { id: 'firstGiftRefusal', label: '第一次拒绝赠物时立即生效' },
] as const

export const allSearchableIds = Object.values(rooms).flatMap((room) => room.searchables.map((item) => item.id))
