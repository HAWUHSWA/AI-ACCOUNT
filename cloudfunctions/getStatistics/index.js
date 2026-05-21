const cloud = require("wx-server-sdk");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;
const EXPENSE_CATEGORIES = ["餐饮", "交通", "购物", "娱乐", "房租水电", "宠物", "其他"];
const INCOME_CATEGORIES = ["工资薪资", "红包礼金", "理财收益", "额外副业", "其他收入"];

function formatDay(date) {
  const d = new Date(date);
  const pad = (v) => `${v}`.padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatMonth(date) {
  const d = new Date(date);
  const pad = (v) => `${v}`.padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

// ===== 共用计算函数 =====
async function calculateMonthlyExpense(openId, year, month) {
  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(year, month, 1);
  
  // 查询本月支出
  const expenseRes = await db.collection("bills").where({
    openId,
    type: "expense",
    createTime: _.gte(monthStart).and(_.lt(monthEnd))
  }).get();
  
  // 与统计功能保持一致：每条金额先转2位小数再累加
  const used = expenseRes.data.reduce((sum, item) => {
    const itemAmount = Number(item.amount || 0);
    const fixedAmount = Number(itemAmount.toFixed(2));
    return sum + fixedAmount;
  }, 0);
  
  // 最终输出保持2位小数精度
  const fixedUsed = Number(used.toFixed(2));
  
  return {
    used: fixedUsed,
    count: expenseRes.data.length,
    details: expenseRes.data
  };
}

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext();
  const now = new Date();
  const mode = event.mode || "month"; // 直接使用传入的mode，支持custom
  const type = event.type || "expense"; // 默认为支出
  const year = Number(event.year) || now.getFullYear();
  const month = Number(event.month) || now.getMonth() + 1;
  const category = event.category; // 新增category参数
  
  // 优先使用传入的openId，否则使用微信上下文的OPENID
  const targetOpenId = event.openId || OPENID;

  // 注意：云开发 get() 默认只返回20条，需要分页拉取，否则月份数据会“丢失”
  const fetchAllBillsByOpenIdOrLegacy = async () => {
    const PAGE_SIZE = 100;
    let all = [];
    let skip = 0;
    while (true) {
      const { data } = await db
        .collection("bills")
        .where(db.command.or(
          { openId: targetOpenId },
          { openId: db.command.exists(false) }
        ))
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
  
  // 根据type筛选
  const filteredBills = allBills.filter((item) => (item.type || "expense") === type);
  
  // 根据date字段筛选
  const monthPrefix = `${year}-${String(month).padStart(2, '0')}`;
  const timeFilteredBills = filteredBills.filter((item) => {
    const billDate = item.date || formatDay(item.createTime);
    if (mode === "year") {
      return billDate.startsWith(`${year}-`);
    } else if (mode === "custom" && event.startDate && event.endDate) {
      return billDate >= event.startDate && billDate <= event.endDate;
    } else if (mode === "custom") {
      // custom模式但没有startDate和endDate，默认查询今天
      const today = formatDay(new Date());
      return billDate === today;
    } else {
      return billDate.startsWith(monthPrefix);
    }
  });
  
  // 如果有category筛选，再次过滤
  const categoryFilteredBills = category ? 
    timeFilteredBills.filter((item) => (item.category || "其他") === category) :
    timeFilteredBills;

  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const categoryMap = {};
  categories.forEach((name) => {
    categoryMap[name] = 0;
  });
  const dayMap = {};
  const monthMap = {};
  
  categoryFilteredBills.forEach((item) => {
    const itemCategory = categories.includes(item.category) ? item.category : (type === "income" ? "其他收入" : "其他");
    // 使用共用逻辑：每条金额先转2位小数再累加
    const itemAmount = Number(item.amount || 0);
    const fixedAmount = Number(itemAmount.toFixed(2));
    
    categoryMap[itemCategory] = (categoryMap[itemCategory] || 0) + fixedAmount;
    const day = item.date || formatDay(item.createTime);
    dayMap[day] = (dayMap[day] || 0) + fixedAmount;
    const monthKey = formatMonth(item.date || item.createTime);
    monthMap[monthKey] = (monthMap[monthKey] || 0) + fixedAmount;
  });

  const trend = [];
  if (mode === "month") {
    const days = new Date(year, month, 0).getDate();
    for (let d = 1; d <= days; d += 1) {
      const dayDate = new Date(year, month - 1, d);
      const day = formatDay(dayDate);
      trend.push({
        label: `${d}日`,
        amount: Number((dayMap[day] || 0).toFixed(2))
      });
    }
  } else {
    for (let m = 1; m <= 12; m += 1) {
      const monthKey = `${year}-${`${m}`.padStart(2, "0")}`;
      trend.push({
        label: `${m}月`,
        amount: Number((monthMap[monthKey] || 0).toFixed(2))
      });
    }
  }

  const pie = Object.keys(categoryMap)
    .map((key) => ({
      category: key,
      amount: Number(categoryMap[key].toFixed(2))
    }))
    .filter((item) => item.amount > 0); // 过滤掉金额为0的类目
  const hasData = pie.length > 0;
  
  // 计算总金额
  const totalAmount = pie.reduce((sum, item) => sum + item.amount, 0);

  return {
    mode,
    type,
    selectedYear: year,
    selectedMonth: month,
    categoryPie: pie,
    trend,
    hasData,
    totalAmount: Number(totalAmount.toFixed(2))
  };
};
