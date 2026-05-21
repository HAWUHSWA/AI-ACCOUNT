const cloud = require("wx-server-sdk");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext();
  
  try {
    // 兼容旧数据：查询当前 openId 的数据，或者没有 openId 的数据
    const { data } = await db.collection("bills")
      .where(db.command.or(
        { openId: OPENID },
        { openId: db.command.exists(false) }
      ))
      .orderBy("createTime", "desc")
      .get();
    
    return { success: true, data };
  } catch (err) {
    console.error('Get bills error:', err);
    return { success: false, error: err.message };
  }
};
