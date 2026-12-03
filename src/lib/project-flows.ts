type Copy = [string, string];

export interface FlowNode {
  id: string;
  label: Copy;
  x: number;
  y: number;
}

export interface FlowStep {
  from: string[];
  to: string[];
  title: Copy;
  input: Copy;
  output: Copy;
}

export interface ProjectFlow {
  caption: Copy;
  nodes: FlowNode[];
  steps: FlowStep[];
}

function node(id: string, x: number, y: number, zh: string, en: string): FlowNode {
  return { id, x, y, label: [zh, en] };
}

export const projectFlows: Record<string, ProjectFlow> = {
  'research-compass': {
    caption: ['分析任务如何分给三个角色，再汇成报告。按项目材料回放一次示例。', 'Follow one illustrative research task from dispatch to a report, as described in the project materials.'],
    nodes: [
      node('api', 80, 145, 'FastAPI 入口', 'FastAPI'),
      node('tools', 228, 145, '工具注册表', 'Tool registry'),
      node('technical', 380, 49, '技术分析', 'Technical'),
      node('news', 380, 145, '消息分析', 'News'),
      node('risk', 380, 241, '风险分析', 'Risk'),
      node('decision', 536, 145, '综合判断', 'Synthesis'),
      node('report', 680, 145, '报告 / SSE', 'Report / SSE')
    ],
    steps: [
      {from: [], to: ['api'], title: ['接收分析任务', 'Accept the task'], input: ['一个标的和一个问题：这次价格变化有哪些证据支持？', 'An instrument and a question about the evidence behind a price move.'], output: ['本次分析的任务标识和请求上下文。', 'A task ID and the request context.']},
      {from: ['api'], to: ['tools'], title: ['准备可用证据', 'Gather evidence'], input: ['任务上下文和已注册的数据工具。', 'The task context and registered data tools.'], output: ['带来源的行情、指标和资讯。首选来源失败时尝试备用来源。', 'Sourced prices, indicators and news, using a fallback when a primary source fails.']},
      {from: ['tools'], to: ['technical','news','risk'], title: ['三个角色并行分析', 'Run three analyses'], input: ['同一分析任务及其可用证据。', 'The same task and its available evidence.'], output: ['技术角色解释指标，消息角色核对事件，风险角色标出不确定性。', 'Technical signals, event context and a separate account of uncertainty.']},
      {from: ['technical','news','risk'], to: ['decision'], title: ['汇总分歧', 'Reconcile findings'], input: ['三个角色的判断、证据来源和风险提示。', 'Findings, source references and cautions from each role.'], output: ['保留证据和分歧的报告草稿。', 'A draft that retains supporting evidence and disagreements.']},
      {from: ['decision'], to: ['report'], title: ['校验并交付', 'Validate and deliver'], input: ['综合报告草稿。', 'The synthesized draft.'], output: ['结构校验后的报告，以及通过 SSE 推送的任务状态。', 'A schema-checked report and task status delivered over SSE.']}
    ]
  },
  'food-engine': {
    caption: ['沿订单 A17 观察预扣与异步建单。按项目材料绘制的成功路径。', 'Trace reservation and asynchronous creation for sample order A17 on the documented success path.'],
    nodes: [
      node('api', 84, 86, '订单 API', 'Order API'),
      node('reserve', 276, 86, 'Redis / Lua', 'Redis / Lua'),
      node('queue', 477, 86, 'RocketMQ', 'RocketMQ'),
      node('consumer', 673, 151, '订单消费者', 'Consumer'),
      node('db', 474, 233, 'MySQL', 'MySQL')
    ],
    steps: [
      {from: [], to: ['api'], title: ['接收下单请求', 'Accept an order'], input: ['示例订单 A17、用户标识和商品。', 'Sample order A17, the customer and item.'], output: ['带订单号的库存预扣请求。', 'A reservation request carrying the order ID.']},
      {from: ['api'], to: ['reserve'], title: ['原子检查与预扣', 'Reserve stock atomically'], input: ['商品可售库存和购买资格。', 'Available quantity and purchase eligibility.'], output: ['脚本校验通过并预扣库存，本次请求可以进入建单环节。', 'The script validates eligibility and reserves stock for order creation.']},
      {from: ['reserve'], to: ['queue'], title: ['投递建单消息', 'Enqueue creation'], input: ['接口收到预扣成功结果和订单 A17 的信息。', 'The order service receives a successful reservation for A17.'], output: ['订单服务向 RocketMQ 发送带相同订单号的消息。', 'The service sends RocketMQ a message containing the same order ID.']},
      {from: ['queue'], to: ['consumer'], title: ['消费建单事件', 'Consume the event'], input: ['RocketMQ 投递的 A17 消息。', 'RocketMQ delivers the A17 message.'], output: ['消费者以订单号识别重复请求，准备持久化。', 'The consumer uses the order ID to handle redelivery before persistence.']},
      {from: ['consumer'], to: ['db'], title: ['提交订单', 'Commit the order'], input: ['待创建的订单与库存更新条件。', 'Order data and the conditions for updating stock.'], output: ['MySQL 保存订单。重复投递仍关联 A17。', 'MySQL persists the order. Redelivery still refers to A17.']}
    ]
  },
  'local-life': {
    caption: ['走读 ShopRagService 的命中分支。公开版本使用 Mock LLM，图中展示数据依赖。', 'Trace a search hit through ShopRagService. The public version uses a mock LLM. Connections represent data dependencies.'],
    nodes: [
      node('question', 85, 145, '店铺提问', 'Shop question'),
      node('index', 277, 145, '知识索引', 'Index search'),
      node('llm', 477, 74, 'Mock LLM', 'Mock LLM'),
      node('records', 477, 217, '店铺与引用', 'Source IDs'),
      node('reply', 677, 145, '问答响应', 'Response')
    ],
    steps: [
      {from: [], to: ['question'], title: ['提交问题', 'Receive a question'], input: ['访客问“今天有双人餐券吗？”', 'A visitor asks whether a voucher for two is available today.'], output: ['问题、可选店铺类别和检索数量上限。', 'The question, optional shop category and retrieval limit.']},
      {from: ['question'], to: ['index'], title: ['检索相关文档', 'Search for documents'], input: ['问题和检索条件。', 'The question and search constraints.'], output: ['本例命中相关文档。若无命中，服务直接返回空引用并提示补充信息。', 'This example retrieves matching records. An empty search returns no references and requests more information.']},
      {from: ['index'], to: ['llm'], title: ['将证据送入模型', 'Assemble model context'], input: ['命中文档的编号、标题、正文和原始问题。', 'Retrieved document IDs, titles, contents and the original question.'], output: ['Mock LLM 在店铺问答场景下返回示例答复。', 'The mock LLM returns a sample answer for the shop Q&A scene.']},
      {from: ['index'], to: ['records'], title: ['整理推荐与引用', 'Collect shops and references'], input: ['同一批命中文档的类型、来源 ID 和文档编号。', 'Types, source IDs and document IDs from the same search hits.'], output: ['店铺类型的来源 ID 用于加载店铺；全部命中文档的编号进入引用列表。', 'Shop source IDs identify shops to load. All retrieved document IDs become references.']},
      {from: ['llm','records'], to: ['reply'], title: ['组装问答响应', 'Assemble the response'], input: ['模型答复、关联店铺和检索引用。', 'The generated answer, associated shops and retrieved references.'], output: ['返回 ShopAskResponse，调用方可按文档编号复查证据。', 'ShopAskResponse returns the answer and document IDs for inspection.']}
    ]
  },
  'icu-optimization': {
    caption: ['科研方案的离线方法示意。从统一观察窗到资源配置评价；效用采用半合成设定。', 'Offline methodology proposed in the research plan, from a common observation window to allocation evaluation with semi-synthetic utility.'],
    nodes: [
      node('cohort', 85, 145, '48 小时队列', '48 h cohort'),
      node('risk', 271, 48, '风险估计', 'Risk'),
      node('stay', 271, 145, '剩余住院时长', 'Length of stay'),
      node('utility', 271, 241, '半合成效用', 'Utility proxy'),
      node('allocate', 477, 145, '多目标配置', 'Allocation'),
      node('assess', 675, 145, '方案评价', 'Evaluation')
    ],
    steps: [
      {from: [], to: ['cohort'], title: ['确定观察窗', 'Define the observation window'], input: ['研究用 ICU 队列及固定的 48 小时决策时点。', 'Research cohorts and a fixed decision point at 48 hours.'], output: ['使用时点前信息构造的候选集合。', 'A candidate cohort described only by information available up to that point.']},
      {from: ['cohort'], to: ['risk','stay','utility'], title: ['构造模型输入', 'Construct estimates'], input: ['统一候选集合及其观察窗内特征。', 'The common candidate set and its observed features.'], output: ['风险、预计剩余床日和半合成效用。效用用于离线演算。', 'Risk, expected remaining bed-days and a semi-synthetic utility for offline calculations.']},
      {from: ['risk','stay','utility'], to: ['allocate'], title: ['生成候选配置', 'Generate feasible allocations'], input: ['候选估计、床日预算、群体标签与配置约束。', 'Candidate estimates, a bed-day budget, group labels and allocation constraints.'], output: ['在资源消耗、群体机会公平和总体效用间权衡的一组有效配置。', 'Efficient allocations trading off resource use, group opportunity and total utility.']},
      {from: ['allocate'], to: ['assess'], title: ['比较偏好与稳健性', 'Evaluate preferences and robustness'], input: ['候选配置、偏好设定和资源估计误差情景。', 'Candidate allocations, preferences and resource-estimation error scenarios.'], output: ['按同一口径比较效用、床日与各群体选择率，形成离线评价。', 'An offline comparison of utility, bed-days and group selection rates under common assumptions.']}
    ]
  },
  'portfolio-studio': {
    caption: ['跟随公开仓库的固定行情样例，查看顺序调仓、方案保存与只读重开。', 'Replay the public fixed-snapshot example through sequential trades, named storage and read-only reopening.'],
    nodes: [
      node('snapshot', 82, 82, '行情快照', 'Snapshot'),
      node('editor', 274, 82, '调仓编辑器', 'Trade editor'),
      node('domain', 475, 82, 'Python 模拟', 'Simulation'),
      node('store', 676, 155, 'SQLite', 'SQLite'),
      node('detail', 474, 237, '只读详情', 'Saved plan')
    ],
    steps: [
      {from: [], to: ['snapshot'], title: ['载入固定基准', 'Load the fixed baseline'], input: ['仓库内的示例行情、证券持仓与现金。', 'The repository’s sample prices, holdings and cash.'], output: ['原始组合总资产 100,000 元，其中现金 20,000 元。', 'The original portfolio holds ¥100,000 in assets, including ¥20,000 in cash.']},
      {from: ['snapshot'], to: ['editor'], title: ['按顺序录入交易', 'Enter ordered trades'], input: ['基准快照与两笔操作：先卖 A01，再买 A02。', 'The baseline and two operations: sell A01 first, then buy A02.'], output: ['依次卖出 A01 的 100 股、买入 A02 的 100 股的操作列表。', 'An ordered list selling 100 shares of A01 and buying 100 shares of A02.']},
      {from: ['editor'], to: ['domain'], title: ['后端重算组合', 'Recalculate on the server'], input: ['快照 ID 和有序交易列表。', 'The snapshot ID and ordered trade list.'], output: ['卖出后现金为 30,000 元，随后买入后为 25,000 元；重新计算集中度。', 'Cash reaches ¥30,000 after the sale and ¥25,000 after the buy. Concentrations are recalculated.']},
      {from: ['domain'], to: ['store'], title: ['保存命名方案', 'Save a named plan'], input: ['方案名称、请求 ID、固定快照与交易列表。', 'Plan name, request ID, fixed snapshot and trades.'], output: ['保存接口再次校验交易，并向 SQLite 写入快照与操作，返回方案 ID。', 'The save endpoint revalidates the trades, stores the snapshot and operations in SQLite, and returns a plan ID.']},
      {from: ['store'], to: ['detail'], title: ['只读重开', 'Reopen read-only'], input: ['已保存方案的 ID。', 'The saved plan ID.'], output: ['从保存时的快照还原组合与调仓结果，原始组合仍保留。', 'The stored snapshot reproduces the plan and its resulting holdings while preserving the baseline.']}
    ]
  }
};
