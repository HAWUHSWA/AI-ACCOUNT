# AIaccount（微信小程序 + 云开发）

## 云开发准备
- 创建云环境并把 `app.js` 中 `env` 改成你的环境 ID。
- 云数据库新建集合：`bills`。
- 云数据库新建集合：`settings`（用于称呼设置）。
- 上传并部署 5 个云函数：`parseBill`、`updateBill`、`queryBill`、`getStatistics`、`chatAI`。
- 分别在每个云函数目录执行 `npm install` 后再上传。

## 数据结构
`bills` 字段：
- `_id`
- `openId`
- `amount`
- `category`（餐饮/交通/购物/娱乐/其他）
- `type`（expense/income）
- `note`
- `createTime`
- `updateTime`

## ECharts
项目已内置兼容加载器，优先读取 `ec-canvas/echarts.min.js`。  
你只需要补 1 个文件即可启用真实图表。

### 必须手动完成（3 分钟）
1. 打开 [echarts-for-weixin](https://github.com/ecomfe/echarts-for-weixin)。
2. 下载仓库中的 `ec-canvas/echarts.js`（或 `ec-canvas/echarts.min.js`，推荐 `echarts.min.js`）。
3. 将下载到的文件放到项目：`AIaccount/ec-canvas/echarts.min.js`。
4. 重新编译小程序。

### 验证是否成功
- 若仍看到“请放入 ec-canvas/echarts.min.js”文字，说明文件未放对路径或文件名不对。
- 若看到真实饼图/折线图，则接入成功。
