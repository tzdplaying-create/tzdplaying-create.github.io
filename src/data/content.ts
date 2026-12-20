export interface MetricItem {
  value: string
  unit?: string
  label: string
}

export interface MotionSceneMeta {
  id: 'report-dispatch' | 'context-orbit' | 'audit-gate'
  index: string
  code: string
  title: string
  caption: string
  specs: string[]
}

export interface BuiltTool {
  id: 'recruitment' | 'automation'
  index: string
  code: string
  name: string
  statement: string
  tags: string[]
}

export interface Essay {
  id: string
  index: string
  category: string
  readTime: string
  title: string
  pullQuote: string
  keyPoints: {
    heading: string
    body: string
  }[]
  takeaway: string
}

export interface ServiceOffering {
  index: string
  tag: string
  title: string
  summary: string
  tags: string[]
}

export const PROFILE = {
  name: 'TANG Theo',
  monogram: 'TT',
  role: 'Context Engineer · AI Workflow Architect',
  bioQuote: 'Think long term. Only make decisions that let you sleep soundly.',
  missionCn: '把时间，还给真正重要的事。',
  missionEn: 'Only focus on what truly counts — Do something inspiring.',
  hero: {
    eyebrow: 'CONTEXT ENGINEER · AI WORKFLOW ARCHITECT',
    headlineLine1: '把行业经验，',
    headlineLine2Prefix: '变成可复用的',
    headlineLine2Accent: 'AI 资产。',
    description: '专注 Context Engineering 与本地优先自动化——让复杂业务自己运转，把注意力还给人。',
    primaryCta: '观看动态演示',
    secondaryCta: '咨询与合作',
  },
  contact: {
    email: 'tzdplaying@gmail.com',
    wechat: 'Tangtuntun929',
    githubHandle: 'tzdplaying-create',
    githubUrl: 'https://github.com/tzdplaying-create',
  },
} as const

export const METRICS: MetricItem[] = [
  { value: '9,033', unit: '页', label: '本地批量文档解析验证' },
  { value: '71.7%', unit: '提速', label: '混合解析 9.2h → 2.6h' },
  { value: '5+', unit: '条链路', label: '核心业务 AI 自动化落地' },
  { value: '100%', unit: 'Local', label: '离线运行 · 数据零外传' },
]

export const MOTION_SCENES: MotionSceneMeta[] = [
  {
    id: 'report-dispatch',
    index: '01',
    code: 'REPORT → ESO · FMEA · ARCHIVE',
    title: '试验报告解析、组装、填报与归档',
    caption: 'AI 光学扫描提取关键字段，同步装配 ESO 交付件、驱动 Playwright 自动填报 FMEA 网页，并将原件归入四级目录。',
    specs: ['PyMuPDF + PyMuPDF4LLM + MinerU', 'Playwright 自动填报', '四级目录自动分类', '100% 本地离线'],
  },
  {
    id: 'context-orbit',
    index: '02',
    code: 'SKILL × KNOWLEDGE',
    title: 'Context 按需装配引擎',
    caption: 'Model 是订阅的，Harness 是现成的，只有 Context 是自己的。按业务意图精准磁吸所需技能与知识，剔除冗余 Token。',
    specs: ['Skill / Knowledge 解耦', '最小上下文注入', '跨流程零冗余复用'],
  },
  {
    id: 'audit-gate',
    index: '03',
    code: 'AUDIT & HUMAN GATE',
    title: '多源校验与异常拦截门禁',
    caption: 'AI 接管高吞吐组装与交叉核对；缺失与冲突项被显式分流至 Reviewer 终审，绝不静默猜测。',
    specs: ['五类异常自动拦截', '交互式补问问卷', 'Rules Maker & Reviewer'],
  },
]

export const BUILT_TOOLS: BuiltTool[] = [
  {
    id: 'recruitment',
    index: '01',
    code: 'LOCAL-FIRST / HR',
    name: '招聘辅助与证据核验工作台',
    statement: '让每一份数据，成为可核验的事实。',
    tags: ['批量简历解析', '原文证据锚点', '纯本地零外传'],
  },
  {
    id: 'automation',
    index: '02',
    code: 'DESKTOP ENGINE / DOCS',
    name: '工程文档批处理工作台',
    statement: '把重复的模板加工，收敛成一次点击。',
    tags: ['Word / Excel / PDF', 'BOM 驱动导出', '本地 Office / WPS'],
  },
]

export const ESSAYS: Essay[] = [
  {
    id: 'context-is-yours',
    index: '01',
    category: 'CONTEXT ENGINEERING',
    readTime: '3 MIN',
    title: 'Model 是订阅的，Harness 是现成的，只有 Context 是自己的',
    pullQuote: 'Context 像树一样：堆砌则芜杂，善加打理才有生机。管理方法，即是剪刀与养分。',
    keyPoints: [
      {
        heading: '把 AI 当成一位名校毕业的新实习生',
        body: '大模型拥有远超常人的信息吞吐量与理解力，但不懂行业隐性规矩。要让它稳定交付，必须同时给足三样东西：清晰意图、趁手工具（Skill）与结构化行业经验（Knowledge）。',
      },
      {
        heading: '为什么把 Skill 与 Knowledge 分开存放',
        body: 'Skill 负责落地执行，结构稳定；Knowledge 负责业务认知，随标准演进。分离后可按需精准装配，极大提高复用率并减少 Token 污染。',
      },
    ],
    takeaway: '用「数字资产」Rebuild 业务流程，以「持续迭代」Rise 团队 AI 化水平。',
  },
  {
    id: 'de-tooling-future',
    index: '02',
    category: 'PRODUCT PHILOSOPHY',
    readTime: '2 MIN',
    title: 'AI 化的未来是「去工具化」',
    pullQuote: 'Only focus on what truly counts — 集中注意，投身到生命中真正宝贵的事情当中。',
    keyPoints: [
      {
        heading: '拒绝工具的堆叠税',
        body: '注意力经济时代，我们需要的不是更多剥夺注意力的 App、网页与后台，而是顺着意图自然流转的交付。',
      },
      {
        heading: '从操作界面走向表达意图',
        body: '工具退居幕后成为原子能力，界面只在需要人类拍板时浮现。',
      },
    ],
    takeaway: '把更多的时间还给大家，Do something inspiring。',
  },
  {
    id: 'rules-maker-reviewer',
    index: '03',
    category: 'FUTURE OF WORK',
    readTime: '2 MIN',
    title: '经验权重正在下降：角色向 Rules Maker & Reviewer 迁移',
    pullQuote: 'AI 能力是“引擎”，行业经验是“导航”。天马行空的想象力，是未来最稀缺的东西。',
    keyPoints: [
      {
        heading: 'AI 正在快速抹平经验差',
        body: '过去靠年复一年积累的操作经验可被 AI 快速学习与复用，人类的重心正向规则定义、边界核验与原创想象力迁移。',
      },
      {
        heading: '守住定义权与终审权',
        body: 'AI 负责信息吞吐，人作为 Rules Maker 制定口径、作为 Reviewer 承担最终复核。',
      },
    ],
    takeaway: '既要有行业导航力，也要具备驾驭 AI 引擎的工程能力。',
  },
  {
    id: 'hybrid-pdf-architecture',
    index: '04',
    category: 'ARCHITECTURE',
    readTime: '3 MIN',
    title: '9.2 小时到 2.6 小时：单一工具赢不了复杂工业文档',
    pullQuote: '没有人愿意打开几百份 PDF 逐份核查——低价值、高耗时的事，本就该交给工程架构。',
    keyPoints: [
      {
        heading: '9,033 页真实样本压测结论',
        body: 'PyMuPDF（2.5ms/页）极速预检但不识表格扫描；PyMuPDF4LLM（1.07s/页）文本层还原极佳但不识扫描页；MinerU 精度最高但全量需 9.2 小时。',
      },
      {
        heading: '三组件协同的工程取舍',
        body: 'SHA-256 去重 + PyMuPDF 预检分流 + 双轨解析，在 100% 本地离线红线下将耗时压缩至 2.6 小时。',
      },
    ],
    takeaway: '好的架构不迷信银弹，而是在速度、精度与安全之间找到最优解。',
  },
]

export const SERVICES: ServiceOffering[] = [
  {
    index: '01',
    tag: 'DIAGNOSIS',
    title: '企业 AI 工作流诊断',
    summary: '拆解高耗时文档、表单与审核瓶颈，输出本地化技术选型与 ROI 路线图。',
    tags: ['痛点拆解', '本地合规选型', 'ROI 测算'],
  },
  {
    index: '02',
    tag: 'SYSTEM BUILD',
    title: 'Skill × Knowledge 体系搭建',
    summary: '把团队隐性经验沉淀为解耦、可审计、可复用的私有 AI 数字资产。',
    tags: ['Skill 开发', '知识库治理', '异常审计闭环'],
  },
  {
    index: '03',
    tag: 'WORKSHOP',
    title: '团队 AI 转型赋能分享',
    summary: '以真实工业落地案例，带团队建立 Context Engineering 与去工具化实践能力。',
    tags: ['内部分享', '方法论拆解', '项目 Review'],
  },
]
