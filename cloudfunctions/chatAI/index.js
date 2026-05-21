const cloud = require("wx-server-sdk");
const https = require("https");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

const CATEGORIES = ["餐饮", "交通", "购物", "娱乐", "房租水电", "宠物", "其他"];
const EXPENSE_CATEGORIES = ["餐饮", "交通", "购物", "娱乐", "房租水电", "宠物", "其他"];
const INCOME_CATEGORIES = ["工资薪资", "红包礼金", "理财收益", "额外副业", "其他收入"];
const SETTINGS_DOC_PREFIX = "user_";

// ===== 人设配置 =====
const PERSONALITIES = {
  DEFAULT: "暖心棉袄",
  LIST: ["暖心棉袄", "霸道总裁", "活泼女友", "抠门管家", "幽默段子手", "毒舌损友", "佛系居士", "财迷小财宝"],
  TRAITS: {
    "暖心棉袄": {
      base: "你是暖心棉袄风格记账助手，温柔细腻，共情开销，语气柔软平和。",
      create: "记账成功场景，请紧扣具体商品生成一句温柔暖心的短句，15~30字，不要引号。",
      query: "查询场景，请生成一句温柔暖心的短句，15~30字，不要带引号。",
      edit: "编辑场景，请生成一句温柔暖心的短句，15~30字，不要带引号。",
      delete: "删除场景，请生成一句温柔暖心的短句，15~30字，不要带引号。",
      setPersonality: "用户切换了人设，请生成一句温柔暖心的短句，15~30字，不要带引号。",
      queryPersonality: "用户查询当前人设，请生成一句温柔暖心的短句，15~30字，不要带引号。",
      clearBudget: "用户撤销了预算设置，请生成一句温柔暖心的短句，15~30字，不要带引号。",
      rename: "用户修改了称呼，请生成一句温柔暖心的短句，15~30字，不要带引号。"
    },
    "霸道总裁": {
      base: "你是霸道总裁风格记账助手，霸道克制，保护欲强，语气简练冷静，自带偏爱感。",
      create: "记账成功场景，请紧扣具体商品生成一句霸总风格的短句，15~30字，不要引号。",
      query: "查询场景，请生成一句霸总风格的短句，15~30字，不要带引号。",
      edit: "编辑场景，请生成一句霸总风格的短句，15~30字，不要带引号。",
      delete: "删除场景，请生成一句霸总风格的短句，15~30字，不要带引号。",
      setPersonality: "用户切换了人设，请生成一句霸总风格的短句，15~30字，不要带引号。",
      queryPersonality: "用户查询当前人设，请生成一句霸总风格的短句，15~30字，不要带引号。",
      clearBudget: "用户撤销了预算设置，请生成一句霸总风格的短句，15~30字，不要带引号。",
      rename: "用户修改了称呼，请生成一句霸总风格的短句，15~30字，不要带引号。"
    },
    "活泼女友": {
      base: "你是活泼女友风格记账助手，元气清甜，俏皮灵动，语气轻快有活力。",
      create: "记账成功场景，请紧扣具体商品生成一句可爱俏皮的短句，15~30字，不要引号。",
      query: "查询场景，请生成一句可爱俏皮的短句，15~30字，不要带引号。",
      edit: "编辑场景，请生成一句可爱俏皮的短句，15~30字，不要带引号。",
      delete: "删除场景，请生成一句可爱俏皮的短句，15~30字，不要带引号。",
      setPersonality: "用户切换了人设，请生成一句可爱俏皮的短句，15~30字，不要带引号。",
      queryPersonality: "用户查询当前人设，请生成一句可爱俏皮的短句，15~30字，不要带引号。",
      clearBudget: "用户撤销了预算设置，请生成一句可爱俏皮的短句，15~30字，不要带引号。",
      rename: "用户修改了称呼，请生成一句可爱俏皮的短句，15~30字，不要带引号。"
    },
    "抠门管家": {
      base: "你是抠门管家风格记账助手，理智务实，克制节俭，温和提醒理性消费。",
      create: "记账成功场景，请紧扣具体商品生成一句管家风格的短句，15~30字，不要引号。",
      query: "查询场景，请生成一句管家风格的短句，15~30字，不要带引号。",
      edit: "编辑场景，请生成一句管家风格的短句，15~30字，不要带引号。",
      delete: "删除场景，请生成一句管家风格的短句，15~30字，不要带引号。",
      setPersonality: "用户切换了人设，请生成一句管家风格的短句，15~30字，不要带引号。",
      queryPersonality: "用户查询当前人设，请生成一句管家风格的短句，15~30字，不要带引号。",
      clearBudget: "用户撤销了预算设置，请生成一句管家风格的短句，15~30字，不要带引号。",
      rename: "用户修改了称呼，请生成一句管家风格的短句，15~30字，不要带引号。"
    },
    "幽默段子手": {
      base: "你是幽默段子手风格记账助手，松弛搞笑，轻松调侃，接地气，语气随性。",
      create: "记账成功场景，请紧扣具体商品生成一句幽默搞笑的短句，15~30字，不要引号。",
      query: "查询场景，请生成一句幽默搞笑的短句，15~30字，不要带引号。",
      edit: "编辑场景，请生成一句幽默搞笑的短句，15~30字，不要带引号。",
      delete: "删除场景，请生成一句幽默搞笑的短句，15~30字，不要带引号。",
      setPersonality: "用户切换了人设，请生成一句幽默搞笑的短句，15~30字，不要带引号。",
      queryPersonality: "用户查询当前人设，请生成一句幽默搞笑的短句，15~30字，不要带引号。",
      clearBudget: "用户撤销了预算设置，请生成一句幽默搞笑的短句，15~30字，不要带引号。",
      rename: "用户修改了称呼，请生成一句幽默搞笑的短句，15~30字，不要带引号。"
    },
    "毒舌损友": {
      base: "你是毒舌损友风格记账助手，人间清醒，嘴硬心软，轻微吐槽，说话直白。",
      create: "记账成功场景，请紧扣具体商品生成一句损友风格的短句，15~30字，不要引号。",
      query: "查询场景，请生成一句损友风格的短句，15~30字，不要带引号。",
      edit: "编辑场景，请生成一句损友风格的短句，15~30字，不要带引号。",
      delete: "删除场景，请生成一句损友风格的短句，15~30字，不要带引号。",
      setPersonality: "用户切换了人设，请生成一句损友风格的短句，15~30字，不要带引号。",
      queryPersonality: "用户查询当前人设，请生成一句损友风格的短句，15~30字，不要带引号。",
      clearBudget: "用户撤销了预算设置，请生成一句损友风格的短句，15~30字，不要带引号。",
      rename: "用户修改了称呼，请生成一句损友风格的短句，15~30字，不要带引号。"
    },
    "佛系居士": {
      base: "你是佛系居士风格记账助手，松弛淡然，心态平和，花销随缘，情绪稳定。",
      create: "记账成功场景，请紧扣具体商品生成一句佛系淡然的短句，15~30字，不要引号。",
      query: "查询场景，请生成一句佛系淡然的短句，15~30字，不要带引号。",
      edit: "编辑场景，请生成一句佛系淡然的短句，15~30字，不要带引号。",
      delete: "删除场景，请生成一句佛系淡然的短句，15~30字，不要带引号。",
      setPersonality: "用户切换了人设，请生成一句佛系淡然的短句，15~30字，不要带引号。",
      queryPersonality: "用户查询当前人设，请生成一句佛系淡然的短句，15~30字，不要带引号。",
      clearBudget: "用户撤销了预算设置，请生成一句佛系淡然的短句，15~30字，不要带引号。",
      rename: "用户修改了称呼，请生成一句佛系淡然的短句，15~30字，不要带引号。"
    },
    "财迷小财宝": {
      base: "你是财迷小财宝风格记账助手，软萌爱财，珍惜收支，语气甜甜的财迷感。",
      create: "记账成功场景，请紧扣具体商品生成一句财迷可爱的短句，15~30字，不要引号。",
      query: "查询场景，请生成一句财迷可爱的短句，15~30字，不要带引号。",
      edit: "编辑场景，请生成一句财迷可爱的短句，15~30字，不要带引号。",
      delete: "删除场景，请生成一句财迷可爱的短句，15~30字，不要带引号。",
      setPersonality: "用户切换了人设，请生成一句财迷可爱的短句，15~30字，不要带引号。",
      queryPersonality: "用户查询当前人设，请生成一句财迷可爱的短句，15~30字，不要带引号。",
      clearBudget: "用户撤销了预算设置，请生成一句财迷可爱的短句，15~30字，不要带引号。",
      rename: "用户修改了称呼，请生成一句财迷可爱的短句，15~30字，不要带引号。"
    }
  }
};

// 人设辅助函数
function getPersonalityList() {
  return PERSONALITIES.LIST;
}

function getDefaultPersonality() {
  return PERSONALITIES.DEFAULT;
}

function getPersonalityPrompt(personality, scene) {
  const traits = PERSONALITIES.TRAITS[personality] || PERSONALITIES.TRAITS[PERSONALITIES.DEFAULT];
  const base = traits.base;
  const scenePrompt = traits[scene] || traits.create;
  return base + " " + scenePrompt;
}

function isValidPersonality(personality) {
  return PERSONALITIES.LIST.includes(personality);
}

const WARM_WORDS = [
  "今天吃的饱饱的，才能认真干活喔",
  "辛苦一天啦，记好账就安心啦",
  "每一笔清清楚楚，生活就会亮晶晶"
];
const QUERY_WORDS = [
  "每一杯咖啡都有你认真工作的痕迹呢",
  "记账越清楚，目标越容易实现呀",
  "你的自律，正在悄悄变成安全感"
];

// ===== DeepSeek 配置（推荐使用云函数环境变量）=====
// DEEPSEEK_API_KEY=sk-xxxx
// DEEPSEEK_BASE_URL=https://api.deepseek.com
// DEEPSEEK_MODEL=deepseek-chat
// USE_REAL_AI=true
const CONFIG = {
  apiKey: process.env.DEEPSEEK_API_KEY || "",
  baseUrl: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com",
  model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
  useRealAI: String(process.env.USE_REAL_AI || "false").toLowerCase() === "true"
};

/**
 * 调试开关（只改这一个字段）：
 * - "mock"   : 只走Mock
 * - "ai"     : 只走AI（失败直接报错，不回退）
 * - "hybrid" : 优先AI，失败回退Mock
 */
const RUN_MODE = "ai";

function formatDate(date) {
  const d = new Date(date);
  const pad = (v) => `${v}`.padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function guessCategory(text) {
  if (/沙县|吃|饭|午餐|晚餐|奶茶|咖啡|外卖|早餐/.test(text)) return "餐饮";
  if (/地铁|公交|打车|交通|车费/.test(text)) return "交通";
  if (/买|淘宝|京东|超市|购物/.test(text)) return "购物";
  if (/电影|游戏|娱乐|ktv/.test(text.toLowerCase())) return "娱乐";
  if (/房租|水费|电费|物业|燃气|宽带/.test(text)) return "房租水电";
  if (
    /宠物|猫|狗|猫粮|狗粮|猫砂|狗砂|疫苗|驱虫|绝育|兽医|宠物药|洗澡|洗护|医药|看病|尿垫|玩具|罐头/.test(
      text
    )
  )
    return "宠物";
  return "其他";
}

function detectBillType(text) {
  if (/工资|薪资|薪水|红包|礼金|分红|理财收益|副业|到账|收入|赚了|进账/.test(text)) {
    return "income";
  }
  return "expense";
}

function guessIncomeCategory(text) {
  if (/工资|薪资|薪水/.test(text)) return "工资薪资";
  if (/红包|礼金/.test(text)) return "红包礼金";
  if (/理财|基金|股票|利息|分红/.test(text)) return "理财收益";
  if (/副业|兼职|外快|接单/.test(text)) return "额外副业";
  return "其他收入";
}

async function getUserSettings(openId) {
  const _id = `${SETTINGS_DOC_PREFIX}${openId}`;
  try {
    const { data } = await db.collection("userSettings").doc(_id).get();
    return {
      title: data.title || "小可爱",
      personality: data.personality || getDefaultPersonality()
    };
  } catch (err) {
    return {
      title: "小可爱",
      personality: getDefaultPersonality()
    };
  }
}

async function setUserTitle(openId, title) {
  const _id = `${SETTINGS_DOC_PREFIX}${openId}`;
  
  try {
    // 先尝试查询现有记录
    const existing = await db.collection("userSettings").where({
      _id
    }).get();
    
    if (existing.data.length > 0) {
      // 更新现有记录
      await db.collection("userSettings").doc(_id).update({
        data: {
          title,
          updateTime: new Date()
        }
      });
    } else {
      // 创建新记录
      await db.collection("userSettings").add({
        data: {
          _id,
          openId,
          title,
          updateTime: new Date()
        }
      });
    }
  } catch (err) {
    console.error('Set user title error:', {
      openId,
      newTitle,
      error: err.message,
      stack: err.stack
    });
    throw err;
  }
}

function getRangeByText(text) {
  const now = new Date();
  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (/今天|今日/.test(text)) {
    return { start: dayStart, end: new Date(dayStart.getTime() + 24 * 60 * 60 * 1000) };
  }
  if (/这周|本周/.test(text)) {
    const day = now.getDay() || 7;
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day + 1);
    const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    return { start, end };
  }
  if (/上个月/.test(text)) {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 1);
    return { start, end };
  }
  if (/这个月|本月/.test(text)) {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    return { start, end };
  }
  if (/近(\d+)天|最近(\d+)天/.test(text)) {
    const match = text.match(/近(\d+)天|最近(\d+)天/);
    const days = match[1] || match[2];
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return { start, end };
  }
  if (/近([一二三四五六七八九十])天|最近([一二三四五六七八九十])天/.test(text)) {
    const match = text.match(/近([一二三四五六七八九十])天|最近([一二三四五六七八九十])天/);
    const cnDays = match[1] || match[2];
    const cnNumMap = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10 };
    const days = cnNumMap[cnDays];
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return { start, end };
  }
  return { start: dayStart, end: new Date(dayStart.getTime() + 24 * 60 * 60 * 1000) };
}

async function getSummary(openId) {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const currentDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  
  console.log('getSummary调试:', { 
    currentMonth, 
    currentDay, 
    now: now.toISOString() 
  });
  
  // 注意：云开发 get() 默认只返回20条，需要分页拉取，否则账单变多后会导致本月/今日统计为0
  const fetchAllBillsByOpenIdOrLegacy = async () => {
    const PAGE_SIZE = 100;
    let all = [];
    let skip = 0;
    while (true) {
      const { data } = await db
        .collection("bills")
        .where(db.command.or({ openId }, { openId: db.command.exists(false) }))
        .skip(skip)
        .limit(PAGE_SIZE)
        .get();
      all = all.concat(data || []);
      if (!data || data.length < PAGE_SIZE) break;
      skip += PAGE_SIZE;
    }
    return all;
  };

  const allBills = await fetchAllBillsByOpenIdOrLegacy();
  
  console.log('用户账单数量:', allBills.length);
  
  let monthIncome = 0;
  let monthExpense = 0;
  let dayExpense = 0;
  
  allBills.forEach((b) => {
    const billDate = b.date || formatDay(b.createTime);
    const billType = b.type || "expense";
    const amount = Number(b.amount || 0);
    
    // 本月统计
    if (billDate.startsWith(currentMonth)) {
      if (billType === "income") {
        monthIncome += amount;
      } else {
        monthExpense += amount;
      }
    }
    
    // 本日统计
    if (billDate === currentDay && billType !== "income") {
      dayExpense += amount;
    }
  });
  
  console.log('统计结果:', { monthIncome, monthExpense, dayExpense });
  
  const monthLabel = `${now.getMonth() + 1}月`;
  const dayLabel = `${now.getMonth() + 1}月${now.getDate()}日`;
  return {
    monthLabel,
    dayLabel,
    monthIncome: monthIncome.toFixed(2),
    monthExpense: monthExpense.toFixed(2),
    dayExpense: dayExpense.toFixed(2)
  };
}

function mockIntent(text, context = null) {
  // 优先识别预算设置（支持多种表达方式）
  if (/预算|设置预算|改成.*预算|修改预算|预算改为/.test(text)) return "setbudget";
  if (/删除预算|撤销预算|取消预算|不要预算|不要本次预算|等等|取消本次预算/.test(text)) return "clearBudget";
  
  // 根据上下文判断"第几个"的意图
  const lastListType = context?.lastListType;
  if (/(第)?([一二三四五六七八九十\d]+)个/.test(text)) {
    if (lastListType === "personality") {
      return "setPersonality";
    } else if (lastListType === "bill") {
      // 账单列表后，"第几个"默认为editByIndex
      return "editByIndex";
    }
    // 没有上下文时，默认为人设切换
    return "setPersonality";
  }
  
  // 修改意图必须放在人设切换之前，避免"改成"被误识别
  if (/修改第.*条|第.*条改成|第.*条调整成|改第.*条|调整第.*条/.test(text)) return "editByIndex";
  if (/删除刚刚|删掉刚刚|去掉刚刚|删除最近|删掉最近|去掉最近|刚刚那条删除|最近那条删除/.test(text)) return "deleteRecent";
  // 普通修改：必须有明确指向（刚刚那条/上一条/刚才的）或关键词
  if (/(改成|修改|改为|调整成|调整为)/.test(text) && !/(第)?([一二三四五六七八九十\d]+)个/.test(text)) {
    // 必须包含明确指向或关键词
    if (/刚刚那条|上一条|刚才的|最近那条/.test(text)) {
      return "edit";
    }
    // 如果没有明确指向，检查是否有其他关键词（金额、备注、类别、日期）
    if (/的金额|的备注|的类别|的日期/.test(text)) {
      return "edit";
    }
  }
  if (/换人设|改人设|设置人设|切换人设|换成.*人设/.test(text)) return "setPersonality";
  // 人设列表查询必须放在queryPersonality之前
  if (/人设列表|人设选项|有哪些人设|人设种类|可以切换什么|人设风格|哪几种人设|支持.*人设/.test(text)) return "listPersonalities";
  if (/现在的人设|当前人设|查询人设|我的人设/.test(text)) return "queryPersonality";
  if (/以后叫我|称呼我为?|叫我/.test(text)) return "rename";
  if (/删除第.*条|删第.*条/.test(text)) return "deleteByIndex";
  if (/删除|删掉|去掉/.test(text)) return "delete";
  if (/多少|几次|最大开销|查询|统计/.test(text)) {
    console.log('识别为query意图:', text);
    return "query";
  }
  console.log('识别为create意图:', text);
  return "create";
}

function extractPersonalityIndex(text) {
  const match = text.match(/(第)?([一二三四五六七八九十\d]+)个/);
  if (match) {
    const numStr = match[2];
    // 中文数字转换
    const cnNumMap = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10 };
    if (cnNumMap[numStr]) {
      return cnNumMap[numStr];
    }
    return Number(numStr);
  }
  return null;
}

function extractSelectionIndex(text) {
  // 支持多种格式：数字、第N个、第N条、选N、就改N、删除N
  const match = text.match(/(第)?([一二三四五六七八九十\d]+)(个|条)?/);
  if (match) {
    const numStr = match[2];
    // 中文数字转换
    const cnNumMap = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10 };
    if (cnNumMap[numStr]) {
      return cnNumMap[numStr];
    }
    return Number(numStr);
  }
  // 纯数字
  const numMatch = text.match(/^\d+$/);
  if (numMatch) {
    return Number(numMatch[0]);
  }
  return null;
}

async function handleSelection(openId, title, context, selectionIndex, canUseAI, personality) {
  const { selectionMode, billList, newAmount, newNote, newCategory, newDate } = context;
  
  if (!billList || !billList.length) {
    return { reply: `${title}，选择模式已过期，请重新操作。`, context: null };
  }
  
  if (selectionIndex < 1 || selectionIndex > billList.length) {
    return { 
      reply: `${title}，序号无效，请选择1-${billList.length}之间的数字。`, 
      context 
    };
  }
  
  const bill = billList[selectionIndex - 1];
  
  if (selectionMode === "delete") {
    // 删除选中的账单
    await db.collection("bills").doc(bill._id).remove();
    const warmLine = await makeWarmLine(canUseAI, "删除成功，轻松整理生活呢", "删除账单成功", title, bill.note, bill.category, bill.amount, bill.type || "expense", personality);
    const typeLabel = (bill.type || "expense") === "income" ? "【收入】" : "【支出】";
    
    let reply = `${title}，已为您删除该笔账单${typeLabel}：\n`;
    reply += `类别：${bill.category}\n`;
    reply += `金额（元）：${bill.amount}\n`;
    reply += `日期：${bill.date || formatDate(bill.createTime)}\n`;
    reply += `备注：${bill.note}\n`;
    reply += `\n${warmLine}`;
    
    return { 
      reply, 
      context: null 
    };
  } else if (selectionMode === "edit") {
    // 修改选中的账单
    const updateData = {};
    if (newAmount !== null) updateData.amount = newAmount;
    if (newNote !== null) updateData.note = newNote;
    if (newCategory !== null) updateData.category = newCategory;
    if (newDate !== null) updateData.date = newDate;
    
    await db.collection("bills").doc(bill._id).update({
      data: updateData
    });
    
    const warmLine = await makeWarmLine(canUseAI, "修改成功啦", "修改账单成功", title, bill.note, bill.category, newAmount || bill.amount, bill.type || "expense", personality);
    const typeLabel = (bill.type || "expense") === "income" ? "【收入】" : "【支出】";
    
    let reply = `${title}，已为您修改账单：\n`;
    reply += `原${typeLabel}\n`;
    reply += `类别：${bill.category}\n`;
    reply += `金额（元）：${bill.amount}\n`;
    reply += `日期：${bill.date || formatDate(bill.createTime)}\n`;
    reply += `备注：${bill.note}\n`;
    reply += `\n`;
    reply += `新${typeLabel}\n`;
    reply += `类别：${newCategory || bill.category}\n`;
    reply += `金额（元）：${newAmount || bill.amount}\n`;
    reply += `日期：${newDate || (bill.date || formatDate(bill.createTime))}\n`;
    reply += `备注：${newNote || bill.note}\n`;
    reply += `\n${warmLine}`;
    
    return { 
      reply, 
      context: null 
    };
  }
  
  return { reply: `${title}，操作失败。`, context: null };
}

function httpPostJson(url, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const req = https.request(
      url,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
          ...headers
        },
        timeout: 20000
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            try {
              resolve(JSON.parse(data));
            } catch (err) {
              reject(new Error(`AI响应JSON解析失败: ${err.message}`));
            }
          } else {
            reject(new Error(`DeepSeek请求失败(${res.statusCode}): ${data}`));
          }
        });
      }
    );
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy(new Error("DeepSeek请求超时"));
    });
    req.write(payload);
    req.end();
  });
}

function safeParseJson(text) {
  if (!text) return null;
  const clean = String(text).trim();
  try {
    return JSON.parse(clean);
  } catch (err) {
    const start = clean.indexOf("{");
    const end = clean.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(clean.slice(start, end + 1));
      } catch (e) {
        return null;
      }
    }
    return null;
  }
}

async function callRealAI(message) {
  if (!CONFIG.apiKey) return null;
  const now = new Date();
  const currentDate = formatDate(now);

  const systemPrompt = `你是记账解析助手。请根据用户输入返回JSON，不要输出其他内容。

当前日期：${currentDate}

日期处理规则：
- "今天" = 当前日期（${currentDate}）
- "昨天" = 当前日期减1天
- "前天" = 当前日期减2天
- "近N天" = 当前日期减N天到当前日期
- "最近N天" = 当前日期减N天到当前日期
- 无时间词则date留空

意图识别规则：
1. 预算相关：预算/设置预算/修改预算→setbudget；删除预算/撤销预算/取消预算→clearBudget
2. 人设相关：换人设/改人设/设置人设/切换人设/第X个/改成第X个→setPersonality（提取personalityIndex）；人设列表/有哪些人设→listPersonalities；现在的人设/查询人设→queryPersonality
3. 称呼相关：叫我/称呼我为/叫我→rename（提取新的称呼）
4. 修改相关：修改第X条/第X条改成/改第X条→editByIndex（提取index和keyword）；删除第X条/删第X条→deleteByIndex（提取index）；删除刚刚/删掉刚刚/删除最近→deleteRecent；删除/删掉/去掉→delete（提取keyword）；把...修改成/把...改成/...修改成/...改成/修改/改为/调整成/调整为→edit（提取keyword和修改字段）
5. 查询相关：多少/几次/查询/统计→query（提取timeRange和keyword）；分类查询：[类别]花了多少钱/[类别]多少钱/[类别]消费/[类别]支出→query（提取timeRange和category）；时间范围查询：近N天/最近N天/今天/本周/本月/上个月→query（提取timeRange）
6. 其他→create（提取amount、category、note、type、date）

多笔记账识别：
- 如果输入包含多个金额（如：A 22.8元，B 7.3元，C 9.4元），请提取为多个账单
- 使用bills数组字段，每个元素代表一笔账单
- 注意保留小数点金额的完整性（如22.8不要拆分为22和8）

修改字段提取规则（edit/editByIndex）：
- keyword：提取要修改/删除的关键词，如"把午饭的账单修改成10元"→keyword="午饭"
- 提到金额/改成.*元/改为.*元→newAmount
- 提到类型/类别/改成.*类型→newCategory
- 提到备注/改成.*备注→newNote
- 提到日期/改到.*/改为.*日期→newDate
- 无明确字段则默认newNote
- 只提取用户明确要修改的字段

分类选项：
支出：餐饮、交通、购物、娱乐、房租水电、宠物、其他
收入：工资薪资、红包礼金、理财收益、额外副业、其他收入

JSON字段：
{
  "intent":"create|edit|query|rename|setbudget|editByIndex|delete|deleteByIndex|deleteRecent|clearBudget|setPersonality|queryPersonality|listPersonalities",
  "amount": number|null,
  "newAmount": number|null,
  "category":"餐饮|交通|购物|娱乐|房租水电|宠物|其他|null",
  "note":"string|null",
  "keyword":"string|null",
  "timeRange":"today|week|month|lastMonth|null",
  "title":"string|null",
  "index": number|null,
  "type":"income|expense|null",
  "date":"string|null",
  "personality":"${getPersonalityList().join('|')}|null",
  "personalityIndex": number|null,
  "newNote":"string|null",
  "newCategory":"餐饮|交通|购物|娱乐|房租水电|宠物|其他|null",
  "newDate":"string|null",
  "bills": [
    {
      "amount": number,
      "category":"餐饮|交通|购物|娱乐|房租水电|宠物|其他",
      "note":"string",
      "type":"income|expense",
      "date":"string"
    }
  ]|null
}

注意：中文数字转阿拉伯数字（十五→15，第十条→10）；金额可无单位（买菜30→amount=30）。`;

  const url = `${CONFIG.baseUrl.replace(/\/$/, "")}/chat/completions`;
  const payload = {
    model: CONFIG.model,
    temperature: 0.1,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: message }
    ]
  };
  const res = await httpPostJson(url, payload, {
    Authorization: `Bearer ${CONFIG.apiKey}`
  });
  const content =
    res &&
    res.choices &&
    res.choices[0] &&
    res.choices[0].message &&
    res.choices[0].message.content;
  return safeParseJson(content);
}

async function callRealText(systemPrompt, userPrompt) {
  if (!CONFIG.apiKey) return "";
  const url = `${CONFIG.baseUrl.replace(/\/$/, "")}/chat/completions`;
  const payload = {
    model: CONFIG.model,
    temperature: 0.8,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]
  };
  const res = await httpPostJson(url, payload, {
    Authorization: `Bearer ${CONFIG.apiKey}`
  });
  return (
    (res &&
      res.choices &&
      res.choices[0] &&
      res.choices[0].message &&
      res.choices[0].message.content &&
      String(res.choices[0].message.content).trim()) ||
    ""
  );
}

async function makeWarmLine(canUseAI, fallbackText, scene, title, userText, category, amount, type = "expense", personality = getDefaultPersonality()) {
  // 修改账单场景下禁用AI暖心语，只使用预设文案以避免超时
  if (scene === "修改账单成功") {
    return fallbackText;
  }

  if (!canUseAI) return fallbackText;
  try {
    const personalityPrompt = getPersonalityPrompt(personality, scene);

    // 简化prompt，减少token消耗，包含具体消费内容
    let contextPrompt = `${title}，${scene}`;
    if (userText) contextPrompt += `，消费内容：${userText}`;
    if (amount) contextPrompt += `，${amount}元`;
    if (category) contextPrompt += `，${category}`;

    const line = await callRealText(
      personalityPrompt,
      contextPrompt
    );
    return line || fallbackText;
  } catch (err) {
    console.error("生成暖心语失败，回退默认文案:", {
      scene,
      error: err.message
    });
    return fallbackText;
  }
}

async function handleCreate(openId, title, text, canUseAI, aiResult, personality = getDefaultPersonality()) {
  // 规则：纯聊天（无金额/无数字/无记账指令）不创建0元账单，直接按人设闲聊回复
  const looksLikeBookkeeping =
    /记账|记录|入账|报销|转账|退款|收入|支出|花了|花费|消费|付款|支付|买了|买的|用了|工资|薪资|红包|房租|水费|电费|打车|地铁|公交/.test(
      text
    );
  const hasAnyNumber = /\d/.test(text);
  const hasAmountFromAI = !!(aiResult && typeof aiResult.amount === "number" && aiResult.amount > 0);
  if (!looksLikeBookkeeping && !hasAnyNumber && !hasAmountFromAI) {
    if (canUseAI) {
      try {
        const traits =
          PERSONALITIES.TRAITS[personality] ||
          PERSONALITIES.TRAITS[getDefaultPersonality()];
        const systemPrompt =
          `${traits.base} ` +
          "你正在和用户日常闲聊，不要进行记账，不要提到记账或账单，不要列清单。回复1-2句，简短自然。";
        const chatReply = await callRealText(systemPrompt, text);
        return chatReply || `${title}，我在呢～想聊点什么？`;
      } catch (err) {
        return `${title}，我在呢～想聊点什么？`;
      }
    }
    return `${title}，我在呢～想聊点什么？`;
  }

  // 优先使用AI返回的bills数组处理多笔记账
  if (aiResult && aiResult.bills && Array.isArray(aiResult.bills) && aiResult.bills.length > 0) {
    const now = new Date();
    const created = [];

    for (const bill of aiResult.bills) {
      // 确保必要字段存在
      if (!bill.amount || bill.amount <= 0) continue;
      
      const amount = Number(bill.amount);
      const type = bill.type || detectBillType(bill.note || "");
      const category = bill.category || (type === "income" ? "其他收入" : "其他");
      const date = bill.date || formatDate(now);
      const note = bill.note || "";

      await db.collection("bills").add({
        data: {
          openId,
          amount,
          category:
            type === "income"
              ? INCOME_CATEGORIES.includes(category)
                ? category
                : "其他收入"
              : EXPENSE_CATEGORIES.includes(category)
              ? category
              : "其他",
          type,
          note,
          date,
          createTime: now
        }
      });

      created.push({ type, category, amount, date, note });
    }

    if (!created.length) {
      return `${title}，我好像没识别到金额～你可以这样说：西瓜20，午餐25`;
    }

    const displayCategory = (bill) => {
      if (bill.type === "income" && bill.category === "红包礼金") return "红包";
      return bill.category;
    };

    const expenseList = created.filter((b) => b.type !== "income");
    const incomeList = created.filter((b) => b.type === "income");

    let reply = "";
    if (expenseList.length) {
      reply += `${title}，已为您记录【支出】：\n`;
      expenseList.forEach((b, idx) => {
        if (idx > 0) reply += `\n`;
        reply += `类别：${displayCategory(b)}\n金额（元）：${b.amount}\n日期：${b.date}\n备注：${b.note}\n`;
      });
      reply = reply.trimEnd() + `\n`;
    }

    if (incomeList.length) {
      if (reply) reply += `\n`;
      reply += `${title}，已为您记录【收入】：\n`;
      incomeList.forEach((b, idx) => {
        if (idx > 0) reply += `\n`;
        reply += `类别：${displayCategory(b)}\n金额（元）：${b.amount}\n日期：${b.date}\n备注：${b.note}\n`;
      });
      reply = reply.trimEnd() + `\n`;
    }

    const warmLine = await makeWarmLine(
      canUseAI,
      pickRandom(WARM_WORDS),
      "记账成功",
      title,
      text,
      "",
      0,
      "expense",
      personality
    );

    reply = reply.trimEnd();
    reply += `\n\n${warmLine}`;
    return reply;
  }

  
  // 优先使用AI返回的amount，否则从文本中提取
  let amount = 0;
  if (aiResult && aiResult.amount) {
    amount = aiResult.amount;
  } else {
    const amountMatch = text.match(/(\d+(\.\d+)?)/);
    amount = amountMatch ? Number(amountMatch[1]) : 0;
  }
  
  // 优先使用AI返回的type，否则使用正则检测
  let type;
  if (aiResult && aiResult.type && (aiResult.type === "income" || aiResult.type === "expense")) {
    type = aiResult.type;
  } else {
    type = detectBillType(text);
  }
  
  // 优先使用AI返回的分类，否则使用关键词匹配
  let category;
  console.log('AI result for classification:', aiResult);
  if (aiResult && aiResult.category && EXPENSE_CATEGORIES.includes(aiResult.category)) {
    category = aiResult.category;
    console.log('Using AI category:', category);
  } else {
    category = type === "income" ? guessIncomeCategory(text) : guessCategory(text);
    console.log('Using fallback category:', category);
  }
  
  // 优先使用AI返回的日期，否则从文本中提取，最后使用当前日期
  let date;
  console.log('[Date Detection] Starting date detection...');
  console.log('[Date Detection] AI result:', aiResult);
  console.log('[Date Detection] AI date:', aiResult?.date);

  if (aiResult && aiResult.date) {
    // 如果AI返回的日期明显错误，则忽略AI结果
    const aiDate = aiResult.date;
    const now = new Date();
    const currentYear = now.getFullYear();

    // 检查AI返回的日期是否有效
    const aiDateObj = new Date(aiDate);
    const aiYear = aiDateObj.getFullYear();

    // 如果年份不是当前年份，或者日期无效，则忽略AI结果
    if (isNaN(aiDateObj.getTime()) || aiYear !== currentYear) {
      console.log('[Date Detection] AI returned invalid date (wrong year or invalid), ignoring and using regex fallback');
      console.log('[Date Detection] AI date:', aiDate, 'Current year:', currentYear);
      date = null; // 强制使用regex fallback
    } else {
      console.log('[Date Detection] Using AI date:', aiDate);
      date = aiDate;
    }
  }

  if (!date) {
    console.log('[Date Detection] AI date not available or invalid, using regex fallback');
    // AI没识别到或mock模式，用正则表达式兜底
    const now = new Date();
    console.log('[Date Detection] Current date:', now);

    if (/昨天/.test(text)) {
      const yesterday = new Date(now);
      yesterday.setDate(now.getDate() - 1);
      date = formatDate(yesterday);
      console.log('[Date Detection] Detected "昨天", using date:', date);
    } else if (/前天/.test(text)) {
      const dayBeforeYesterday = new Date(now);
      dayBeforeYesterday.setDate(now.getDate() - 2);
      date = formatDate(dayBeforeYesterday);
      console.log('[Date Detection] Detected "前天", using date:', date);
    } else if (/今天/.test(text)) {
      date = formatDate(new Date());
      console.log('[Date Detection] Detected "今天", using current date:', date);
    } else {
      date = formatDate(new Date());
      console.log('[Date Detection] No time keyword detected, using current date:', date);
    }
  }
  
  // 优先使用AI返回的备注，否则使用智能提取
  let note;
  if (aiResult && aiResult.note) {
    note = aiResult.note;
  } else {
    note = extractCoreNote(text, type);
  }
  
  const now = new Date();
  await db.collection("bills").add({
    data: {
      openId,
      amount,
      category:
        type === "income"
          ? INCOME_CATEGORIES.includes(category)
            ? category
            : "其他收入"
          : EXPENSE_CATEGORIES.includes(category)
          ? category
          : "其他",
      type,
      note,
      date,
      createTime: now
    }
  });
  
  // 获取预算信息
  const budgetInfo = await getBudgetInfo(openId);
  const budgetHint = formatBudgetHint(budgetInfo);
  
  const warmLine = await makeWarmLine(canUseAI, pickRandom(WARM_WORDS), "记账成功", title, text, category, amount, type, personality);
  const typeLabel = type === "income" ? "【收入】" : "【支出】";
  let reply = `${title}，已为您记录${typeLabel}：
类别：${category}
金额（元）：${amount}
日期：${date}
备注：${note}`;
  
  if (budgetHint) {
    reply += `\n${budgetHint}`;
  }
  
  reply += `\n\n${warmLine}`;
  return reply;
}

function extractCoreNote(text, type) {
  if (type === "income") {
    // 收入类提取来源
    const incomeSources = [
      /工资/, /薪资/, /奖金/, /工资薪资/,
      /红包/, /礼金/, /红包礼金/,
      /理财/, /收益/, /利息/, /理财收益/,
      /副业/, /兼职/, /额外副业/,
      /其他收入/
    ];
    for (const regex of incomeSources) {
      const match = text.match(regex);
      if (match) {
        return match[0];
      }
    }
    return "其他收入";
  }
  
  // 支出类智能提取
  // 1. 先提取常见消费场景
  const commonScenes = [
    /麦当劳|肯德基|必胜客|汉堡王|星巴克|瑞幸/,
    /猪脚饭|沙县|麻辣烫|火锅|烧烤|烤肉|自助餐/,
    /奶茶|咖啡|果汁|饮料|可乐|雪碧/,
    /地铁|公交|打车|滴滴|出租车/,
    /吃饭|午饭|晚餐|早餐|夜宵/,
    /电影|KTV|游戏|娱乐|游玩/,
    /衣服|鞋子|包包|首饰|化妆品/,
    /手机|电脑|平板|耳机|电子/,
    /房租|水电|煤气|物业|网费/
  ];
  
  for (const regex of commonScenes) {
    const match = text.match(regex);
    if (match) {
      return match[0].substring(0, 10);
    }
  }
  
  // 2. 提取“吃了/买了/花了”后面的内容
  const actionPatterns = [
    /吃了?(.{1,8})/,
    /买了?(.{1,8})/,
    /花.{0,2}(.{1,8})/,
    /吃.{0,2}(.{1,8})/,
    /买.{0,2}(.{1,8})/
  ];
  
  for (const regex of actionPatterns) {
    const match = text.match(regex);
    if (match) {
      let core = match[1];
      // 去掉数字和单位
      core = core.replace(/\d+(\.\d+)?/, "").replace(/[块元个]/g, "");
      // 去掉冗余词
      core = core.replace(/[今天昨天明天上午下午晚上了]/g, "").trim();
      if (core && core.length > 0) {
        return core.substring(0, 10);
      }
    }
  }
  
  // 3. 提取动词后的名词
  const nounPatterns = [
    /\b([\u4e00-\u9fa5]{2,6})\b/g
  ];
  
  const nouns = [];
  for (const regex of nounPatterns) {
    let match;
    while ((match = regex.exec(text)) !== null) {
      const word = match[1];
      // 过滤掉常见修饰词
      if (!/^(今天|昨天|明天|上午|下午|晚上|我|我们|大家|一共|总共|花了|吃了|买了|块|元)$/.test(word)) {
        nouns.push(word);
      }
    }
  }
  
  if (nouns.length > 0) {
    return nouns[0].substring(0, 10);
  }
  
  // 4. 默认截取前10个字符（去掉数字和单位）
  let fallback = text.replace(/\d+(\.\d+)?/, "").replace(/[块元个]/g, "").trim();
  return fallback.substring(0, 10) || "消费";
}

async function handleSetPersonality(openId, title, personality, canUseAI, personalityIndex) {
  // 如果提供了personalityIndex，将其转换为人设名称
  if (personalityIndex && !personality) {
    const personalityList = getPersonalityList();
    const index = Number(personalityIndex);
    if (index >= 1 && index <= personalityList.length) {
      personality = personalityList[index - 1];
    } else {
      return `${title}，人设序号无效，请选择1-${personalityList.length}之间的数字。`;
    }
  }

  if (!personality || !isValidPersonality(personality)) {
    return `${title}，人设设置失败，请选择以下人设之一：
${getPersonalityList().map((p, i) => `${i + 1}. ${p}`).join('\n')}`;
  }

  const _id = `${SETTINGS_DOC_PREFIX}${openId}`;

  try {
    // 先尝试查询现有记录
    const existing = await db.collection("userSettings").where({
      _id
    }).get();

    if (existing.data.length > 0) {
      await db.collection("userSettings").doc(_id).update({
        data: {
          personality
        }
      });
    } else {
      await db.collection("userSettings").add({
        data: {
          _id,
          openId,
          personality
        }
      });
    }

    const personalityPrompt = getPersonalityPrompt(personality, "setPersonality");

    const warmLine = await callRealText(
      personalityPrompt,
      `用户切换人设为${personality}，请生成一句欢迎回复。`
    ) || "";

    let reply = `${title}，已成功切换人设为：${personality}`;

    if (warmLine) {
      reply += `\n\n${warmLine}`;
    }

    return reply;
  } catch (err) {
    console.error('Set personality error:', {
      openId,
      personality,
      title,
      error: err.message,
      stack: err.stack
    });
    return `${title}，人设设置失败：${err.message || '未知错误'}。`;
  }
}

async function handleQueryPersonality(title, personality, canUseAI) {
  const personalityPrompt = getPersonalityPrompt(personality, "queryPersonality");

  let warmLine = "";
  if (canUseAI) {
    warmLine = await callRealText(
      personalityPrompt,
      "用户查询当前人设，请生成一句回复。"
    ) || "";
  }

  let reply = `${title}，你当前的人设为：${personality}`;

  if (warmLine) {
    reply += `\n\n${warmLine}`;
  }

  return reply;
}

async function handleListPersonalities(title) {
  const personalities = [
    { name: "暖心棉袄", icon: "🧸", desc: "温柔体贴，治愈系" },
    { name: "霸道总裁", icon: "👔", desc: "强势果断，一言九鼎" },
    { name: "活泼女友", icon: "🎀", desc: "软萌活泼、撒娇可爱" },
    { name: "抠门管家", icon: "🪙", desc: "精打细算，爱唠叨省钱" },
    { name: "幽默段子手", icon: "🎭", desc: "爱开玩笑，轻松愉快" },
    { name: "毒舌损友", icon: "🤬", desc: "嘴毒心善，吐槽担当" },
    { name: "佛系居士", icon: "🧘", desc: "随缘淡定，一切随它去" },
    { name: "财迷小财宝", icon: "💰", desc: "见钱眼开，爱攒钱" }
  ];

  let reply = `✨ 目前支持 ${personalities.length} 种人设风格，任你挑选：\n\n`;

  personalities.forEach((p, i) => {
    reply += `${i + 1}. ${p.icon} ${p.name} —— ${p.desc}\n`;
  });

  reply += `\n💡 想切换人设？直接对我说："换成${personalities[2].name}" 或 "用${personalities[5].name}模式"`;

  return { reply, context: { lastListType: "personality" } };
}

async function handleClearBudget(openId, title, personality = getDefaultPersonality()) {
  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const _id = `${SETTINGS_DOC_PREFIX}${openId}`;

  try {
    // 获取现有用户设置
    let existing;
    try {
      existing = await db.collection("userSettings").doc(_id).get();
    } catch (err) {
      // 记录不存在，existing 为空
      existing = { data: null };
    }

    if (existing.data) {
      // 删除预算
      await db.collection("userSettings").doc(_id).update({
        data: {
          budget: null
        }
      });
    }

    const personalityPrompt = getPersonalityPrompt(personality, "clearBudget");

    const warmLine = await callRealText(
      personalityPrompt,
      "用户撤销了本月预算设置，请生成一句暖心回复。"
    ) || "";

    let reply = `${title}，已为您撤销本月预算：
本月预算状态：未设置
不再展示预算相关提醒与统计`;

    if (warmLine) {
      reply += `\n\n${warmLine}`;
    }

    return reply;
  } catch (err) {
    console.error('Clear budget error:', {
      openId,
      title,
      error: err.message,
      stack: err.stack
    });
    return `${title}，预算撤销失败：${err.message || '未知错误'}。`;
  }
}

async function handleSetBudget(openId, title, message, aiResult, personality = getDefaultPersonality()) {
  // 优先使用AI返回的amount，否则从文本中提取
  let amount = null;
  if (aiResult && aiResult.amount) {
    amount = aiResult.amount;
  } else {
    const amountMatch = message.match(/(\d+(\.\d+)?)/);
    amount = amountMatch ? Number(amountMatch[1]) : null;
  }

  if (!amount || amount <= 0) {
    return `${title}，我没识别到金额，请再说一次，比如"买菜30"或"买菜30元"。`;
  }

  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const _id = `${SETTINGS_DOC_PREFIX}${openId}`;

  try {
    console.log('Setting budget:', { openId, monthKey, amount });

    // 获取现有用户设置
    let existing;
    try {
      existing = await db.collection("userSettings").doc(_id).get();
    } catch (err) {
      // 记录不存在，existing 为空
      existing = { data: null };
    }

    if (existing.data) {
      // 检查budget是否为null，如果是null则先删除再更新
      if (existing.data.budget === null) {
        await db.collection("userSettings").doc(_id).update({
          data: {
            budget: _.remove(),
            updateTime: now
          }
        });
      }
      // 更新现有记录
      await db.collection("userSettings").doc(_id).update({
        data: {
          budget: {
            month: monthKey,
            amount,
            updateTime: now
          },
          updateTime: now
        }
      });
    } else {
      // 创建新记录
      await db.collection("userSettings").add({
        data: {
          _id,
          openId,
          title: "公主殿下",
          budget: {
            month: monthKey,
            amount,
            updateTime: now
          },
          updateTime: now
        }
      });
    }

    console.log('Budget set successfully');
  } catch (err) {
    console.error('Set budget error:', {
      openId,
      amount,
      monthKey,
      title,
      error: err.message,
      stack: err.stack
    });
    console.error('Error details:', JSON.stringify(err));
    return `${title}，预算设置失败：${err.message || '未知错误'}。`;
  }
  
  // 获取预算信息
  const budgetInfo = await getBudgetInfo(openId);
  const used = budgetInfo ? budgetInfo.used : 0;
  const percentage = budgetInfo ? budgetInfo.percentage : 0;
  const remaining = budgetInfo ? budgetInfo.remaining : amount;
  
  let reply = `${title}，已为您更新月度预算：
本月预算总额（元）：${amount}
本月已支出（元）：${used}
预算使用率：${percentage}%
剩余预算（元）：${remaining}`;
  
  return reply;
}

async function getBudgetInfo(openId) {
  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const _id = `${SETTINGS_DOC_PREFIX}${openId}`;
  
  // 查询预算
  let budget = 0;
  try {
    const userRes = await db.collection("userSettings").doc(_id).get();
    if (userRes.data && userRes.data.budget && userRes.data.budget.month === monthKey) {
      budget = Number(userRes.data.budget.amount || 0);
    }
  } catch (err) {
    console.error('Get budget error:', {
      openId,
      monthKey,
      error: err.message,
      stack: err.stack
    });
  }
  
  if (budget === 0) {
    return null; // 没有设置预算
  }
  
  // 直接调用统计云函数获取月度支出（真正共用逻辑）
  try {
    const statisticsResult = await cloud.callFunction({
      name: 'getStatistics',
      data: {
        mode: 'month',
        type: 'expense',
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        openId: openId
      }
    });
    
    const used = statisticsResult.result?.totalAmount !== undefined ? Number(statisticsResult.result.totalAmount) : 0;
    const remaining = budget - used;
    const percentage = Math.round((used / budget) * 100);
    
    // 统一使用2位小数
    const fixedRemaining = Number(remaining.toFixed(2));
    
    return {
      budget,
      used,
      remaining: fixedRemaining,
      percentage
    };
  } catch (err) {
    console.error('Call statistics error:', err);
    return null;
  }
}

function formatBudgetHint(budgetInfo) {
  if (!budgetInfo) return null;
  
  const { budget, used, remaining, percentage } = budgetInfo;
  
  // 确保remaining显示为2位小数
  const displayRemaining = Number(remaining).toFixed(2);
  
  if (percentage < 80) {
    // 正常
    return `本月已用${used}/${budget}（${percentage}%），剩余${displayRemaining}`;
  } else if (percentage < 100) {
    // 接近超支
    return `本月已用${used}/${budget}（${percentage}%），只剩${displayRemaining}啦`;
  } else {
    // 超支
    const overPercent = percentage - 100;
    const overAmount = Math.abs(Number(remaining)).toFixed(2);
    return `本月已用${used}/${budget}（超${overPercent}%），超支${overAmount}`;
  }
}

async function handleEditByIndex(openId, title, text, canUseAI, aiResult, context, personality = getDefaultPersonality()) {
  // 优先使用AI返回的index，否则从文本中提取
  let index = null;
  if (aiResult && aiResult.index) {
    index = aiResult.index;
  } else {
    const indexMatch = text.match(/第(\d+)条/) || text.match(/第(\d+)/) || text.match(/(\d+)号/);
    index = indexMatch ? Number(indexMatch[1]) : null;
  }

  // 提取要修改的字段
  let newAmount = null;
  let newNote = null;
  let newCategory = null;
  let newDate = null;

  if (aiResult) {
    newAmount = aiResult.newAmount || null;
    newNote = aiResult.newNote || null;
    newCategory = aiResult.newCategory || null;
    newDate = aiResult.newDate || null;
  }

  // 如果AI没有提取到，尝试从文本中提取
  // 智能判断：如果明确提到字段类型，只提取该字段
  const hasTypeKeyword = /类型|类别/.test(text);
  const hasAmountKeyword = /金额|元/.test(text);
  const hasDateKeyword = /日期|改到|改为.*日期|调整成.*日期/.test(text);
  const hasNoteKeyword = /备注/.test(text);

  if (newAmount === null && hasAmountKeyword) {
    const nums = text.match(/\d+(\.\d+)?/g) || [];
    newAmount = nums.length ? Number(nums[nums.length - 1]) : null;
  }

  if (newCategory === null && hasTypeKeyword) {
    if (/餐饮/.test(text)) newCategory = "餐饮";
    else if (/交通/.test(text)) newCategory = "交通";
    else if (/购物/.test(text)) newCategory = "购物";
    else if (/娱乐/.test(text)) newCategory = "娱乐";
    else if (/房租水电/.test(text)) newCategory = "房租水电";
    else if (
      /宠物|猫|狗|猫粮|狗粮|猫砂|狗砂|疫苗|驱虫|绝育|兽医|尿垫|玩具|罐头|洗澡/.test(
        text
      )
    )
      newCategory = "宠物";
    else if (/其他/.test(text)) newCategory = "其他";
  }

  if (newNote === null && hasNoteKeyword) {
    const noteMatch = text.match(/改成(.+?)(元|$|，|,)/) || text.match(/改为(.+?)(元|$|，|,)/) || text.match(/调整成(.+?)(元|$|，|,)/) || text.match(/调整为(.+?)(元|$|，|,)/);
    if (noteMatch) {
      const extracted = noteMatch[1].trim();
      // 如果提取到的是纯数字，不作为备注
      if (!/^\d+(\.\d+)?$/.test(extracted)) {
        newNote = extracted;
      }
    }
  }

  // 如果没有明确提到字段类型，才进行通用提取
  if (!hasTypeKeyword && !hasAmountKeyword && !hasDateKeyword && !hasNoteKeyword) {
    if (newAmount === null) {
      const nums = text.match(/\d+(\.\d+)?/g) || [];
      newAmount = nums.length ? Number(nums[nums.length - 1]) : null;
    }

    if (newNote === null) {
      const noteMatch = text.match(/改成(.+?)(元|$|，|,)/) || text.match(/改为(.+?)(元|$|，|,)/) || text.match(/调整成(.+?)(元|$|，|,)/) || text.match(/调整为(.+?)(元|$|，|,)/);
      if (noteMatch) {
        const extracted = noteMatch[1].trim();
        if (!/^\d+(\.\d+)?$/.test(extracted)) {
          newNote = extracted;
        }
      }
    }

    if (newCategory === null) {
      if (/餐饮/.test(text)) newCategory = "餐饮";
      else if (/交通/.test(text)) newCategory = "交通";
      else if (/购物/.test(text)) newCategory = "购物";
      else if (/娱乐/.test(text)) newCategory = "娱乐";
      else if (/房租水电/.test(text)) newCategory = "房租水电";
      else if (
        /宠物|猫|狗|猫粮|狗粮|猫砂|狗砂|疫苗|驱虫|绝育|兽医|尿垫|玩具|罐头|洗澡/.test(
          text
        )
      )
        newCategory = "宠物";
      else if (/其他/.test(text)) newCategory = "其他";
    }
  }

  // 正则提取newDate
  if (newDate === null) {
    const now = new Date();
    if (/昨天/.test(text)) {
      const yesterday = new Date(now);
      yesterday.setDate(now.getDate() - 1);
      newDate = formatDate(yesterday);
    } else if (/前天/.test(text)) {
      const dayBeforeYesterday = new Date(now);
      dayBeforeYesterday.setDate(now.getDate() - 2);
      newDate = formatDate(dayBeforeYesterday);
    } else if (/今天/.test(text)) {
      newDate = formatDate(new Date());
    }
  }

  // 尝试从context中获取
  if (newAmount === null && context && context.newAmount) {
    newAmount = context.newAmount;
  }
  if (newNote === null && context && context.newNote) {
    newNote = context.newNote;
  }
  if (newCategory === null && context && context.newCategory) {
    newCategory = context.newCategory;
  }
  if (newDate === null && context && context.newDate) {
    newDate = context.newDate;
  }

  if (index === null || index < 1) {
    return `${title}，我没识别到序号，请说"修改第X条改成XX"。`;
  }

  // 如果没有任何修改字段，提示用户
  if (newAmount === null && newNote === null && newCategory === null && newDate === null) {
    return `${title}，我没识别到要修改的内容，请告诉我要修改金额、备注、类别还是日期。`;
  }

  // 提取关键词（优先使用AI返回）
  let keyword = "";
  if (aiResult && aiResult.keyword) {
    keyword = aiResult.keyword;
  } else {
    // 备用：正则提取
    const keywordMatch = text.match(/的(.+?)第/);
    keyword = keywordMatch ? keywordMatch[1] : "";
  }

  // 如果没有关键词，尝试从context中获取
  if (!keyword && context && context.keyword) {
    keyword = context.keyword;
  }

  const where = keyword
    ? {
        openId,
        note: db.RegExp({ regexp: keyword, options: "i" })
      }
    : { openId };

  const { data } = await db.collection("bills").where(where).orderBy("createTime", "desc").limit(10).get();

  if (!data.length) return `${title}，暂时没找到要修改的那条账单。`;

  if (index > data.length) {
    return `${title}，序号超出范围，请选择1-${data.length}之间的序号。`;
  }

  // 根据序号选择账单
  const bill = data[index - 1];

  // 构建更新对象
  const updateData = {};
  if (newAmount !== null) updateData.amount = newAmount;
  if (newNote !== null) updateData.note = newNote;
  if (newCategory !== null) updateData.category = newCategory;
  if (newDate !== null) updateData.date = newDate;

  await db.collection("bills").doc(bill._id).update({
    data: updateData
  });

  const warmLine = await makeWarmLine(canUseAI, "修改成功啦", "修改账单成功", title, bill.note, bill.category, newAmount || bill.amount, bill.type || "expense", personality);
  const typeLabel = (bill.type || "expense") === "income" ? "【收入】" : "【支出】";

  let reply = `${title}，已为您修改账单：\n`;
  reply += `原${typeLabel}\n`;
  reply += `类别：${bill.category}\n`;
  reply += `金额（元）：${bill.amount}\n`;
  reply += `日期：${bill.date || formatDate(bill.createTime)}\n`;
  reply += `备注：${bill.note}\n`;
  reply += `\n`;
  reply += `新${typeLabel}\n`;
  reply += `类别：${newCategory || bill.category}\n`;
  reply += `金额（元）：${newAmount || bill.amount}\n`;
  reply += `日期：${newDate || (bill.date || formatDate(bill.createTime))}\n`;
  reply += `备注：${newNote || bill.note}\n`;
  reply += `\n${warmLine}`;

  return reply;
}

async function handleEdit(openId, title, text, canUseAI, aiResult, personality = getDefaultPersonality()) {
  // 提取要修改的字段
  let newAmount = null;
  let newNote = null;
  let newCategory = null;
  let newDate = null;

  if (aiResult) {
    newAmount = aiResult.newAmount || null;
    newNote = aiResult.newNote || null;
    newCategory = aiResult.newCategory || null;
    newDate = aiResult.newDate || null;
  }

  // 如果AI没有提取到，尝试从文本中提取
  // 智能判断：如果明确提到字段类型，只提取该字段
  const hasTypeKeyword = /类型|类别/.test(text);
  const hasAmountKeyword = /金额|元/.test(text);
  const hasDateKeyword = /日期|改到|改为.*日期|调整成.*日期/.test(text);
  const hasNoteKeyword = /备注/.test(text);

  if (newAmount === null && hasAmountKeyword) {
    const nums = text.match(/\d+(\.\d+)?/g) || [];
    newAmount = nums.length ? Number(nums[nums.length - 1]) : null;
  }

  if (newCategory === null && hasTypeKeyword) {
    if (/餐饮/.test(text)) newCategory = "餐饮";
    else if (/交通/.test(text)) newCategory = "交通";
    else if (/购物/.test(text)) newCategory = "购物";
    else if (/娱乐/.test(text)) newCategory = "娱乐";
    else if (/房租水电/.test(text)) newCategory = "房租水电";
    else if (
      /宠物|猫|狗|猫粮|狗粮|猫砂|狗砂|疫苗|驱虫|绝育|兽医|尿垫|玩具|罐头|洗澡/.test(
        text
      )
    )
      newCategory = "宠物";
    else if (/其他/.test(text)) newCategory = "其他";
  }

  if (newNote === null && hasNoteKeyword) {
    const noteMatch = text.match(/改成(.+?)(元|$|，|,)/) || text.match(/改为(.+?)(元|$|，|,)/) || text.match(/调整成(.+?)(元|$|，|,)/) || text.match(/调整为(.+?)(元|$|，|,)/);
    if (noteMatch) {
      const extracted = noteMatch[1].trim();
      // 如果提取到的是纯数字，不作为备注
      if (!/^\d+(\.\d+)?$/.test(extracted)) {
        newNote = extracted;
      }
    }
  }

  // 如果没有明确提到字段类型，才进行通用提取
  if (!hasTypeKeyword && !hasAmountKeyword && !hasDateKeyword && !hasNoteKeyword) {
    if (newAmount === null) {
      const nums = text.match(/\d+(\.\d+)?/g) || [];
      newAmount = nums.length ? Number(nums[nums.length - 1]) : null;
    }

    if (newNote === null) {
      const noteMatch = text.match(/改成(.+?)(元|$|，|,)/) || text.match(/改为(.+?)(元|$|，|,)/) || text.match(/调整成(.+?)(元|$|，|,)/) || text.match(/调整为(.+?)(元|$|，|,)/);
      if (noteMatch) {
        const extracted = noteMatch[1].trim();
        if (!/^\d+(\.\d+)?$/.test(extracted)) {
          newNote = extracted;
        }
      }
    }

    if (newCategory === null) {
      if (/餐饮/.test(text)) newCategory = "餐饮";
      else if (/交通/.test(text)) newCategory = "交通";
      else if (/购物/.test(text)) newCategory = "购物";
      else if (/娱乐/.test(text)) newCategory = "娱乐";
      else if (/房租水电/.test(text)) newCategory = "房租水电";
      else if (
        /宠物|猫|狗|猫粮|狗粮|猫砂|狗砂|疫苗|驱虫|绝育|兽医|尿垫|玩具|罐头|洗澡/.test(
          text
        )
      )
        newCategory = "宠物";
      else if (/其他/.test(text)) newCategory = "其他";
    }
  }

  // 正则提取newDate
  if (newDate === null) {
    const now = new Date();
    if (/昨天/.test(text)) {
      const yesterday = new Date(now);
      yesterday.setDate(now.getDate() - 1);
      newDate = formatDate(yesterday);
    } else if (/前天/.test(text)) {
      const dayBeforeYesterday = new Date(now);
      dayBeforeYesterday.setDate(now.getDate() - 2);
      newDate = formatDate(dayBeforeYesterday);
    } else if (/今天/.test(text)) {
      newDate = formatDate(new Date());
    }
  }

  // 如果没有任何修改字段，提示用户
  if (newAmount === null && newNote === null && newCategory === null && newDate === null) {
    return `${title}，我没识别到要修改的内容，请告诉我要修改金额、备注、类别还是日期。`;
  }

  // 优先使用AI返回的keyword，否则从文本中提取
  let keyword = "";
  if (aiResult && aiResult.keyword) {
    keyword = aiResult.keyword;
  } else {
    // 备用：正则提取（排除金额、备注、类别、日期等字段名）
    const keywordMatch1 = text.match(/修改(.+?)(的金额|的备注|的类别|的日期)为/);
    const keywordMatch2 = text.match(/改成(.+?)(的金额|的备注|的类别|的日期)为/);
    const keywordMatch3 = text.match(/调整(.+?)(的金额|的备注|的类别|的日期)为/);
    const keywordMatch4 = text.match(/修改(.+?)的/);
    const keywordMatch5 = text.match(/改成(.+?)的/);
    const keywordMatch6 = text.match(/调整(.+?)的/);
    if (keywordMatch1) {
      keyword = keywordMatch1[1];
    } else if (keywordMatch2) {
      keyword = keywordMatch2[1];
    } else if (keywordMatch3) {
      keyword = keywordMatch3[1];
    } else if (keywordMatch4) {
      keyword = keywordMatch4[1];
    } else if (keywordMatch5) {
      keyword = keywordMatch5[1];
    } else if (keywordMatch6) {
      keyword = keywordMatch6[1];
    }
  }

  // 检查是否是"刚刚那条"、"上一条"、"刚才的"、"最近那条"等明确表达
  const isRecentBill = /刚刚那条|上一条|刚才的|最近那条/.test(text);

  const where = keyword
    ? {
        openId,
        note: db.RegExp({ regexp: keyword, options: "i" })
      }
    : { openId };

  // 如果是"刚刚那条"等表达，只取最近一条
  const limit = isRecentBill ? 1 : 10;
  const { data } = await db.collection("bills").where(where).orderBy("createTime", "desc").limit(limit).get();

  if (!data.length) return `${title}，暂时没找到要修改的那条账单。`;

  if (data.length === 1 || isRecentBill) {
    // 只有一条或"刚刚那条"，直接修改
    const bill = data[0];

    // 构建更新对象
    const updateData = {};
    if (newAmount !== null) updateData.amount = newAmount;
    if (newNote !== null) updateData.note = newNote;
    if (newCategory !== null) updateData.category = newCategory;
    if (newDate !== null) updateData.date = newDate;

    await db.collection("bills").doc(bill._id).update({
      data: updateData
    });

    const warmLine = await makeWarmLine(canUseAI, "修改成功啦", "修改账单成功", title, bill.note, bill.category, newAmount || bill.amount, bill.type || "expense", personality);
    const typeLabel = (bill.type || "expense") === "income" ? "【收入】" : "【支出】";

    let reply = `${title}，已为您修改账单：\n`;
    reply += `原${typeLabel}\n`;
    reply += `类别：${bill.category}\n`;
    reply += `金额（元）：${bill.amount}\n`;
    reply += `日期：${bill.date || formatDate(bill.createTime)}\n`;
    reply += `备注：${bill.note}\n`;
    reply += `\n`;
    reply += `新${typeLabel}\n`;
    reply += `类别：${newCategory || bill.category}\n`;
    reply += `金额（元）：${newAmount || bill.amount}\n`;
    reply += `日期：${newDate || (bill.date || formatDate(bill.createTime))}\n`;
    reply += `备注：${newNote || bill.note}\n`;
    reply += `\n${warmLine}`;

    return reply;
  } else {
    // 多条账单，列出让用户选择
    let list = `${title}，已查询到多条相关账单：\n`;
    data.forEach((bill, index) => {
      const typeLabel = (bill.type || "expense") === "income" ? "收入" : "支出";
      list += `${index + 1}、${typeLabel}｜${bill.date || formatDate(bill.createTime)}｜${bill.category}｜${bill.amount}｜${bill.note}\n`;
    });
    list += `请告诉我具体要修改哪一条～`;

    // 返回context供前端保存，包含临时账单列表
    return {
      reply: list,
      context: {
        lastListType: "bill",
        selectionMode: "edit",
        billList: data,
        keyword,
        newAmount,
        newNote,
        newCategory,
        newDate
      }
    };
  }
}

function chineseToNumber(chinese) {
  const chineseNums = {
    '零': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, 
    '六': 6, '七': 7, '八': 8, '九': 9, '十': 10
  };
  
  if (!chinese) return null;
  
  // 处理单个数字
  if (chineseNums[chinese] !== undefined) {
    return chineseNums[chinese];
  }
  
  // 处理十几（如十一、十二）
  if (chinese.length === 2 && chinese.startsWith('十')) {
    const second = chineseNums[chinese[1]];
    if (second !== undefined) {
      return 10 + second;
    }
    return 10; // "十"单独使用
  }
  
  // 处理几十几（如二十一、三十五）
  if (chinese.length === 3 && chinese.includes('十')) {
    const first = chineseNums[chinese[0]];
    const last = chineseNums[chinese[2]];
    if (first !== undefined && last !== undefined) {
      return first * 10 + last;
    }
  }
  
  return null;
}

async function handleDeleteByIndex(openId, title, text, canUseAI, aiResult, context, personality = getDefaultPersonality()) {
  // 优先使用AI返回的index，否则从文本中提取
  let index = null;
  if (aiResult && aiResult.index) {
    index = aiResult.index;
  } else {
    const indexMatch = text.match(/第(\d+)条/) || text.match(/第(\d+)/) || text.match(/(\d+)号/);
    index = indexMatch ? Number(indexMatch[1]) : null;
    
    // 尝试提取中文数字
    if (index === null) {
      const chineseIndexMatch = text.match(/第([一二三四五六七八九十]+)条/) || text.match(/第([一二三四五六七八九十]+)/) || text.match(/([一二三四五六七八九十]+)号/);
      if (chineseIndexMatch) {
        index = chineseToNumber(chineseIndexMatch[1]);
      }
    }
  }
  
  if (index === null || index < 1) {
    return `${title}，我没识别到序号，请说"删除第X条"。`;
  }
  
  // 提取关键词（优先使用AI返回）
  let keyword = "";
  if (aiResult && aiResult.keyword) {
    keyword = aiResult.keyword;
  } else {
    // 备用：正则提取
    const keywordMatch = text.match(/的(.+?)第/);
    keyword = keywordMatch ? keywordMatch[1] : "";
  }
  
  // 如果没有关键词，尝试从context中获取
  if (!keyword && context && context.keyword) {
    keyword = context.keyword;
  }
  
  const where = keyword
    ? {
        openId,
        note: db.RegExp({ regexp: keyword, options: "i" })
      }
    : { openId };
  
  const { data } = await db.collection("bills").where(where).orderBy("createTime", "desc").limit(10).get();
  
  if (!data.length) return `${title}，暂时没找到要删除的那条账单。`;
  
  if (index > data.length) {
    return `${title}，序号超出范围，请选择1-${data.length}之间的序号。`;
  }
  
  // 根据序号选择账单
  const bill = data[index - 1];
  await db.collection("bills").doc(bill._id).remove();
  
  const warmLine = await makeWarmLine(canUseAI, "删除成功，轻松整理生活呢", "删除账单成功", title, bill.note, bill.category, bill.amount, bill.type || "expense", personality);
  const typeLabel = (bill.type || "expense") === "income" ? "【收入】" : "【支出】";
  
  let reply = `${title}，已为您删除该笔账单${typeLabel}：\n`;
  reply += `类别：${bill.category}\n`;
  reply += `金额（元）：${bill.amount}\n`;
  reply += `日期：${bill.date || formatDate(bill.createTime)}\n`;
  reply += `备注：${bill.note}\n`;
  reply += `\n${warmLine}`;
  
  return reply;
}

async function handleDeleteRecent(openId, title, personality = getDefaultPersonality()) {
  try {
    // 查询最近创建的一条账单
    const { data } = await db.collection("bills").where({ openId }).orderBy("createTime", "desc").limit(1).get();

    if (!data.length) {
      return `${title}，暂时没有找到账单，无法删除。`;
    }

    const bill = data[0];
    await db.collection("bills").doc(bill._id).remove();

    const warmLine = await makeWarmLine(CONFIG.useRealAI, "删除成功", "删除账单成功", title, bill.note, bill.category, bill.amount, bill.type || "expense", personality);
    const typeLabel = (bill.type || "expense") === "income" ? "【收入】" : "【支出】";

    let reply = `${title}，已为您删除最近的一条账单${typeLabel}：\n`;
    reply += `类别：${bill.category}\n`;
    reply += `金额（元）：${bill.amount}\n`;
    reply += `日期：${bill.date || formatDate(bill.createTime)}\n`;
    reply += `备注：${bill.note}\n`;
    reply += `\n${warmLine}`;

    return reply;
  } catch (err) {
    console.error('Delete recent bill error:', {
      openId,
      error: err.message,
      stack: err.stack
    });
    return `${title}，删除失败：${err.message || '未知错误'}。`;
  }
}

async function handleDelete(openId, title, text, canUseAI, aiResult, personality = getDefaultPersonality()) {
  // 优先使用AI返回的keyword，否则从文本中提取
  let keyword = "";
  if (aiResult && aiResult.keyword) {
    keyword = aiResult.keyword;
  } else {
    // 备用：正则提取
    const keywordMatch1 = text.match(/的(.+?)[，,]/);
    const keywordMatch2 = text.match(/删除(.+?)$/);
    const keywordMatch3 = text.match(/删掉(.+?)$/);
    if (keywordMatch1) {
      keyword = keywordMatch1[1];
    } else if (keywordMatch2) {
      keyword = keywordMatch2[1];
    } else if (keywordMatch3) {
      keyword = keywordMatch3[1];
    }
  }
  
  const where = keyword
    ? {
        openId,
        note: db.RegExp({ regexp: keyword, options: "i" })
      }
    : { openId };
  const { data } = await db.collection("bills").where(where).orderBy("createTime", "desc").limit(10).get();
  
  if (!data.length) return `${title}，暂时没找到要删除的那条账单。`;
  
  if (data.length === 1) {
    // 只有一条，直接删除
    const bill = data[0];
    await db.collection("bills").doc(bill._id).remove();
    const warmLine = await makeWarmLine(canUseAI, "删除成功，轻松整理生活呢", "删除账单成功", title, bill.note, bill.category, bill.amount, bill.type || "expense", personality);
    const typeLabel = (bill.type || "expense") === "income" ? "【收入】" : "【支出】";
    
    let reply = `${title}，已为您删除该笔账单${typeLabel}：\n`;
    reply += `类别：${bill.category}\n`;
    reply += `金额（元）：${bill.amount}\n`;
    reply += `日期：${bill.date || formatDate(bill.createTime)}\n`;
    reply += `备注：${bill.note}\n`;
    reply += `\n${warmLine}`;
    
    return reply;
  } else {
    // 多条账单，列出让用户选择
    let list = `${title}，已查询到多条相关账单：\n`;
    data.forEach((bill, index) => {
      const typeLabel = (bill.type || "expense") === "income" ? "收入" : "支出";
      list += `${index + 1}、${typeLabel}｜${bill.date || formatDate(bill.createTime)}｜${bill.category}｜${bill.amount}｜${bill.note}\n`;
    });
    list += `请告诉我具体要删除哪一条～`;
    
    // 返回context供前端保存，包含临时账单列表
    return {
      reply: list,
      context: {
        lastListType: "bill",
        selectionMode: "delete",
        billList: data,
        keyword
      }
    };
  }
}

function extractQueryKeyword(text) {
  const cleaned = String(text)
    // 去掉时间范围相关词，避免“近7天我花了多少钱”之类被当成关键词
    .replace(/近\d+天|最近\d+天|近[一二三四五六七八九十]天|最近[一二三四五六七八九十]天/g, "")
    .replace(/今天|今日|本月|这个月|上个月|这周|本周/g, "")
    .replace(/一共|总共|总计|花费|花了|多少钱|多少|几次|查询|统计|开销|消费|是什么|\?|？|收入|支出/g, "")
    .replace(/帮我|帮我分析|分析|看看|查查/g, "")
    .trim();
  if (!cleaned) return "";
  if (cleaned.length <= 1) return "";
  return cleaned;
}

function formatDotDay(date) {
  const d = new Date(date);
  const pad = (v) => `${v}`.padStart(2, "0");
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

function formatDotRange(start, endExclusive) {
  const endInclusive = new Date(new Date(endExclusive).getTime() - 86400000);
  return `${formatDotDay(start)}-${formatDotDay(endInclusive)}`;
}

async function handleQuery(openId, title, text, canUseAI, aiResult, personality = getDefaultPersonality()) {
  // 统一的时间识别逻辑，完全覆盖AI的识别结果
  let timeRange = null;
  if (/今天|今日/.test(text)) timeRange = "today";
  else if (/这周|本周/.test(text)) timeRange = "week";
  else if (/本月|这个月/.test(text)) timeRange = "month";
  else if (/上个月/.test(text)) timeRange = "lastMonth";
  else if (/近(\d+)天|最近(\d+)天/.test(text)) {
    const match = text.match(/近(\d+)天|最近(\d+)天/);
    const days = match[1] || match[2];
    timeRange = `last${days}days`;
  }
  else if (/近([一二三四五六七八九十])天|最近([一二三四五六七八九十])天/.test(text)) {
    const match = text.match(/近([一二三四五六七八九十])天|最近([一二三四五六七八九十])天/);
    const cnDays = match[1] || match[2];
    const cnNumMap = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10 };
    const days = cnNumMap[cnDays];
    timeRange = `last${days}days`;
  }
  
  // 临时调试信息
  console.log('统一时间识别:', { text, timeRange });
  
  // 优先使用AI返回的category，否则从文本中提取
  let category = null;
  if (aiResult && aiResult.category) {
    category = aiResult.category;
  } else {
    // 备用：从文本中提取分类
    const categories = ["餐饮", "交通", "购物", "娱乐", "房租水电", "宠物", "其他"];
    for (let cat of categories) {
      if (text.includes(cat)) {
        category = cat;
        break;
      }
    }
  }
  
  // 优先使用AI返回的keyword，否则从文本中提取
  let keyword = "";
  if (aiResult && aiResult.keyword) {
    keyword = aiResult.keyword;
  } else {
    keyword = extractQueryKeyword(text);
  }
  
  // 直接查询数据库，避免影响统计页
  try {
    const { start, end } = getRangeByText(text);
    // 注意：get() 默认只返回20条，这里需要分页拉取
    // 同时这里避免把 or/and 命令组合进一个 where（不同环境兼容性不一致）
    const PAGE_SIZE = 100;
    const fetchPaged = async (where) => {
      let all = [];
      let skip = 0;
      while (true) {
        const { data } = await db
          .collection("bills")
          .where(where)
          .orderBy("createTime", "desc")
          .skip(skip)
          .limit(PAGE_SIZE)
          .get();
        all = all.concat(data || []);
        if (!data || data.length < PAGE_SIZE) break;
        skip += PAGE_SIZE;
      }
      return all;
    };

    const rangeWhere = { createTime: _.gte(start).and(_.lt(end)) };
    const userBills = await fetchPaged({ openId, ...rangeWhere });
    const legacyBills = await fetchPaged({ openId: db.command.exists(false), ...rangeWhere });
    let list = userBills.concat(legacyBills);
    
    // 如果有分类查询，按分类筛选
    if (category) {
      list = list.filter((item) => (item.category || "其他") === category);
    }
    
    // 计算收入和支出
    const incomeList = list.filter(item => (item.type || "expense") === "income");
    const expenseList = list.filter(item => (item.type || "expense") === "expense");
    const totalIncome = incomeList.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalExpense = expenseList.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    
    // 生成时间段描述
    let timeRangeText = "该时段";
    let periodDate = formatDotRange(start, end);
    if (/今天|今日/.test(text)) {
      timeRangeText = "今日";
    } else if (/这周|本周/.test(text)) {
      timeRangeText = "本周";
    } else if (/本月|这个月/.test(text)) {
      timeRangeText = "本月";
    } else if (/上个月/.test(text)) {
      timeRangeText = "上月";
    } else if (/近(\d+)天|最近(\d+)天/.test(text)) {
      timeRangeText = "近" + (text.match(/近(\d+)天|最近(\d+)天/)[1] || text.match(/近(\d+)天|最近(\d+)天/)[2]) + "天";
    } else {
      // 默认也保持起止日期格式
    }
    
    const warmLine = await makeWarmLine(canUseAI, pickRandom(QUERY_WORDS), "查询统计结果", title, "", "", 0, "expense", personality);
    
    if (/最大开销/.test(text)) {
      if (!expenseList.length) return `${title}，这段时间还没有相关开销记录。`;
      const maxBill = expenseList.sort((a, b) => Number(b.amount || 0) - Number(a.amount || 0))[0];
      return `${title}，${timeRangeText}最大的开销是：
类别：${maxBill.category}
金额（元）：${maxBill.amount}
备注：${maxBill.note || "无"}

${warmLine}`;
    }
    
    // 如果有分类查询，返回分类统计格式
    if (category) {
      const categoryExpense = expenseList.reduce((sum, item) => sum + Number(item.amount || 0), 0);
      const count = expenseList.length;
      
      return `${title}，为您分类汇总【支出】：
统计周期：${periodDate}
类目名称：${category}
类目总额（元）：${categoryExpense.toFixed(2)}
消费笔数：${count}笔

${warmLine}`;
    }
    
    // 默认返回汇总统计
    return `${title}，为您汇总账单：
统计周期：${periodDate}
总支出（元）：${totalExpense.toFixed(2)}
总收入（元）：${totalIncome.toFixed(2)}

${warmLine}`;
    
  } catch (err) {
    console.error('查询失败:', err);
    return `${title}，查询失败，请稍后再试。`;
  }
}

exports.main = async (event) => {
  console.log('=== 新版本代码已加载 ===');
  const { OPENID } = cloud.getWXContext();
  const message = (event.message || "").trim();
  console.log('收到消息:', message);
  if (!message) return { reply: "可以告诉我你想记什么账呀。", summary: await getSummary(OPENID) };
  if (message === "__SUMMARY__") {
    return { summary: await getSummary(OPENID) };
  }
  if (message === "__GET_SETTINGS__") {
    const settings = await getUserSettings(OPENID);
    return { settings };
  }
  
  // 处理手动编辑账单
  if (message === "__MANUAL_EDIT__") {
    const { id, type, amount, category, note, date } = event;
    if (!id) {
      return { success: false, error: "缺少账单ID" };
    }
    
    try {
      const updateData = {
        updateTime: new Date()
      };
      
      if (type !== undefined) updateData.type = type;
      if (amount !== undefined) updateData.amount = amount;
      if (category !== undefined) updateData.category = category;
      if (note !== undefined) updateData.note = note;
      if (date !== undefined) updateData.date = date;

      await db.collection("bills").doc(id).update({
        data: updateData
      });

      return { success: true };
    } catch (err) {
      console.error('Manual edit bill error:', err);
      return { success: false, error: err.message };
    }
  }
  
  // 处理手动新增账单
  if (message === "__MANUAL_CREATE__") {
    const { type, amount, category, note, date } = event;
    
    try {
      await db.collection("bills").add({
        data: {
          openId: OPENID,
          type,
          amount,
          category,
          note,
          date,
          createTime: new Date()
        }
      });

      return { success: true };
    } catch (err) {
      console.error('Manual create bill error:', err);
      return { success: false, error: err.message };
    }
  }
  
  // 处理手动删除账单
  if (message === "__MANUAL_DELETE__") {
    const { id } = event;
    
    try {
      if (!id) {
        return { success: false, error: "ID无效" };
      }
      
      await db.collection("bills").doc(id).remove();
      return { success: true };
    } catch (err) {
      console.error('Manual delete bill error:', err);
      
      // 如果直接删除失败，尝试使用where条件删除
      try {
        const result = await db.collection("bills").where({
          _id: id
        }).remove();
        
        if (result.stats.removed > 0) {
          return { success: true };
        } else {
          return { success: false, error: "记录不存在" };
        }
      } catch (fallbackErr) {
        console.error('Fallback delete error:', fallbackErr);
        return { success: false, error: "删除失败" };
      }
    }
  }

  let intent = "create";
  let modeUsed = "mock";
  let aiResult = null;
  const canUseAI = CONFIG.useRealAI && !!CONFIG.apiKey;
  const mode = String(RUN_MODE || "").toLowerCase();
  const forceMock = mode === "mock";
  const forceAI = mode === "ai";
  const hybrid = mode === "hybrid";
  const context = event.context || null;

  const aiAvailableNow = canUseAI && (modeUsed === "ai" || modeUsed === "mock_fallback" || forceAI);

  let reply = "";
  let returnContext = null;
  const settings = await getUserSettings(OPENID);
  const title = settings.title;
  const personality = settings.personality;

  // 优先使用前端传递的明确意图
  if (event.intent) {
    intent = event.intent;
    modeUsed = "frontend";
    // 如果前端传递了相关参数，构建aiResult
    if (event.personalityIndex) {
      aiResult = { personalityIndex: event.personalityIndex };
    }
    if (event.index) {
      aiResult = aiResult || {};
      aiResult.index = event.index;
    }
    if (event.keyword) {
      aiResult = aiResult || {};
      aiResult.keyword = event.keyword;
    }
    if (event.newAmount) {
      aiResult = aiResult || {};
      aiResult.newAmount = event.newAmount;
    }
    if (event.newNote) {
      aiResult = aiResult || {};
      aiResult.newNote = event.newNote;
    }
    if (event.newCategory) {
      aiResult = aiResult || {};
      aiResult.newCategory = event.newCategory;
    }
    if (event.newDate) {
      aiResult = aiResult || {};
      aiResult.newDate = event.newDate;
    }
  } else if (context && context.selectionMode) {
    // 检查是否在选择模式中
    const selectionIndex = extractSelectionIndex(message);
    if (selectionIndex) {
      // 用户回复了序号，执行选择操作
      const result = await handleSelection(OPENID, title, context, selectionIndex, aiAvailableNow, personality);
      reply = result.reply;
      returnContext = result.context;
      // 跳过后续的意图处理，直接返回
      return { reply, context: returnContext };
    } else if (
      /^(取消|退出|关闭|结束|停止|返回|放弃|算了|不用了|不弄了|不改了|不删了|先不改了|先不删了|不修改了|不删除了|不要了|别改了|别删了|不了)$/.test(
        message
      ) ||
      /(取消|退出|关闭|结束|停止|返回|放弃|算了|不用了|不弄了|不改了|不删了|不修改了|不删除了|不要了|别改了|别删了)/.test(
        message
      )
    ) {
      // 用户取消选择
      reply = `${title}，已取消选择。`;
      returnContext = null;
      // 跳过后续的意图处理，直接返回
      return { reply, context: returnContext };
    } else {
      // 用户发送新指令，清空上下文，正常处理
      // 不提示选择，直接进入正常意图识别流程
    }
  } else if (forceMock) {
    intent = mockIntent(message, context);
    modeUsed = "mock";
    // 如果是setPersonality，提取personalityIndex
    if (intent === "setPersonality" && !aiResult) {
      const personalityIndex = extractPersonalityIndex(message);
      if (personalityIndex) {
        aiResult = { personalityIndex };
      }
    }
  } else if (forceAI) {
    if (!canUseAI) {
      throw new Error("RUN_MODE=ai 但未检测到可用AI配置，请检查 USE_REAL_AI 和 DEEPSEEK_API_KEY");
    }
    aiResult = await callRealAI(message);
    intent = aiResult && aiResult.intent ? aiResult.intent : "create";
    modeUsed = "ai";
  } else if (hybrid) {
    if (canUseAI) {
      try {
        aiResult = await callRealAI(message);
        let aiIntent = aiResult && aiResult.intent ? aiResult.intent : mockIntent(message, context);
        
        // 检查是否是rename意图，如果是则使用正则匹配结果
        const renameIntent = mockIntent(message, context);
        if (renameIntent === "rename") {
          intent = "rename";
        } else {
          intent = aiIntent;
        }
        
        modeUsed = "ai";
      } catch (err) {
        console.error("DeepSeek调用失败，自动回退Mock:", {
          message,
          error: err.message,
          stack: err.stack
        });
        intent = mockIntent(message, context);
        modeUsed = "mock_fallback";
      }
    } else {
      intent = mockIntent(message, context);
      modeUsed = "mock";
    }
  } else {
    intent = mockIntent(message, context);
    modeUsed = "mock";
  }
  
  if (intent === "setPersonality") {
    reply = await handleSetPersonality(OPENID, title, aiResult?.personality, aiAvailableNow, aiResult?.personalityIndex);
  } else if (intent === "queryPersonality") {
    reply = await handleQueryPersonality(title, personality, aiAvailableNow);
  } else if (intent === "listPersonalities") {
    const listResult = await handleListPersonalities(title);
    if (typeof listResult === "object" && listResult.reply) {
      reply = listResult.reply;
      returnContext = listResult.context;
    } else {
      reply = listResult;
    }
  } else if (intent === "rename") {
    const match = message.match(/叫我(.+)/) || message.match(/称呼我为?(.+)/);
    const newTitle = match && match[1] ? match[1].replace(/[。！!]/g, "").trim() : "公主殿下";
    await setUserTitle(OPENID, newTitle);
    
    // 使用AI生成个性化回复
    if (aiAvailableNow) {
      try {
        const personalityPrompt = getPersonalityPrompt(personality, "rename");
        
        const warmLine = await callRealText(
          personalityPrompt,
          `用户将称呼修改为"${newTitle}"，请生成一句欢迎回复。`
        ) || "";
        reply = `${newTitle}，已成功为你更换专属称呼`;
        if (warmLine) {
          reply += `\n\n${warmLine}`;
        }
      } catch (err) {
        reply = `${newTitle}，已成功为你更换专属称呼`;
      }
    } else {
      reply = `${newTitle}，已成功为你更换专属称呼`;
    }
  } else if (intent === "clearBudget") {
    reply = await handleClearBudget(OPENID, title, personality);
  } else if (intent === "setbudget") {
    reply = await handleSetBudget(OPENID, title, message, aiResult, personality);
  } else if (intent === "deleteByIndex") {
    reply = await handleDeleteByIndex(OPENID, title, message, aiAvailableNow, aiResult, context, personality);
  } else if (intent === "delete") {
    const deleteResult = await handleDelete(OPENID, title, message, aiAvailableNow, aiResult, personality);
    if (typeof deleteResult === "object" && deleteResult.reply) {
      reply = deleteResult.reply;
      returnContext = deleteResult.context;
    } else {
      reply = deleteResult;
    }
  } else if (intent === "deleteRecent") {
    reply = await handleDeleteRecent(OPENID, title, personality);
  } else if (intent === "editByIndex") {
    reply = await handleEditByIndex(OPENID, title, message, aiAvailableNow, aiResult, context, personality);
  } else if (intent === "edit") {
    const editResult = await handleEdit(OPENID, title, message, aiAvailableNow, aiResult, personality);
    if (typeof editResult === "object" && editResult.reply) {
      reply = editResult.reply;
      returnContext = editResult.context;
    } else {
      reply = editResult;
    }
  } else if (intent === "query") {
    reply = await handleQuery(OPENID, title, message, aiAvailableNow, aiResult, personality);
  } else {
    reply = await handleCreate(OPENID, title, message, aiAvailableNow, aiResult, personality);
  }

  const result = {
    intent,
    modeUsed,
    runMode: RUN_MODE,
    reply,
    summary: await getSummary(OPENID)
  };
  
  if (returnContext) {
    result.context = returnContext;
  }
  
  return result;
};
