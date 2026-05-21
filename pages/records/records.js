const db = wx.cloud.database();
const { formatDay, formatDateTime } = require("../../utils/date");

function formatDate(date) {
  const d = new Date(date);
  const pad = (v) => `${v}`.padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
const CATEGORY_ICONS = {
  餐饮: "🍔",
  交通: "🚗",
  购物: "🛒",
  娱乐: "🎮",
  房租水电: "🏠",
  宠物: "🐾",
  其他: "📦",
  工资薪资: "💼",
  红包礼金: "🧧",
  理财收益: "📈",
  额外副业: "🧑‍💻",
  其他收入: "💰"
};

Page({
  data: {
    groupedBills: [],
    touchStartX: 0,
    touchStartY: 0,
    touchStartTime: 0,
    isSwipe: false,
    showEditModal: false,
    editingBill: null,
    editingBillId: null
  },

  onShow() {
    this.loadBills();
  },

  async loadBills() {
    try {
      const result = await wx.cloud.callFunction({
        name: 'getBills'
      });
      
      if (result.result && result.result.success) {
        const data = result.result.data;
        const map = {};
        data.forEach((item) => {
          // 使用date字段而不是createTime来分组
          const day = item.date || formatDay(item.createTime);
          if (!map[day]) {
            map[day] = [];
          }
          map[day].push({
            ...item,
            timeLabel: item.date || formatDateTime(item.createTime).slice(11),
            categoryIcon: CATEGORY_ICONS[item.category] || "📦",
            offset: 0
          });
        });
        const groupedBills = Object.keys(map)
          .sort((a, b) => b.localeCompare(a))
          .map((day) => ({
            day,
            items: map[day]
          }));
        this.setData({ groupedBills });
      } else {
        console.error('Get bills failed:', result.result?.error);
      }
    } catch (err) {
      console.error(err);
    }
  },

  onTouchStart(e) {
    this.setData({
      touchStartX: e.touches[0].clientX,
      touchStartY: e.touches[0].clientY,
      touchStartTime: Date.now(),
      isSwipe: false
    });
  },

  onTouchMove(e) {
    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    const deltaX = currentX - this.data.touchStartX;
    const deltaY = currentY - this.data.touchStartY;
    const id = e.currentTarget.dataset.id;

    // 如果水平移动距离超过50rpx，标记为滑动
    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      this.setData({ isSwipe: true });
    }

    // 如果是滑动，实时更新offset
    if (this.data.isSwipe) {
      let offset = deltaX;
      if (offset > 0) offset = 0; // 不允许右滑
      if (offset < -220) offset = -220; // 限制最大左滑距离

      const groupedBills = this.data.groupedBills.map((group) => ({
        ...group,
        items: group.items.map((item) => ({
          ...item,
          offset: item._id === id ? offset : 0
        }))
      }));
      this.setData({ groupedBills });
    }
  },

  onTouchEnd(e) {
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaX = touchEndX - this.data.touchStartX;
    const deltaY = touchEndY - this.data.touchStartY;
    const id = e.currentTarget.dataset.id;

    if (this.data.isSwipe) {
      // 是滑动，处理offset
      const shouldShowDelete = deltaX < -110;
      const finalOffset = shouldShowDelete ? -220 : 0;

      const groupedBills = this.data.groupedBills.map((group) => ({
        ...group,
        items: group.items.map((item) => ({
          ...item,
          offset: item._id === id ? finalOffset : 0
        }))
      }));
      this.setData({ groupedBills });
    } else {
      // 是点击，重置所有offset
      const groupedBills = this.data.groupedBills.map((group) => ({
        ...group,
        items: group.items.map((item) => ({
          ...item,
          offset: 0
        }))
      }));
      this.setData({ groupedBills });
    }
  },

  onEditBill(e) {
    const id = e.currentTarget.dataset.id;
    const groupedBills = this.data.groupedBills;
    let targetBill = null;

    // 找到要编辑的账单
    for (let group of groupedBills) {
      const bill = group.items.find(item => item._id === id);
      if (bill) {
        targetBill = bill;
        break;
      }
    }

    if (!targetBill) {
      wx.showToast({ title: "未找到账单", icon: "none" });
      return;
    }

    // 显示编辑弹窗
    this.setData({
      showEditModal: true,
      editingBill: targetBill,
      editingBillId: id
    });
  },
  
  onEditCancel() {
    this.setData({
      showEditModal: false,
      editingBill: null,
      editingBillId: null
    });
  },
  
  onAddBill() {
    this.setData({
      showEditModal: true,
      editingBill: null,
      editingBillId: null
    });
  },
  
  async onEditConfirm(e) {
    const { type, amount, category, note, date } = e.detail;
    const id = this.data.editingBillId;
    
    try {
      if (id) {
        // 编辑现有账单 - 使用chatAI云函数
        const result = await wx.cloud.callFunction({
          name: 'chatAI',
          data: {
            message: '__MANUAL_EDIT__',
            id,
            type,
            amount,
            category,
            note,
            date
          }
        });
        
        if (result.result && result.result.success) {
          wx.showToast({ title: "已更新", icon: "success" });
        } else {
          throw new Error(result.result?.error || '更新失败');
        }
      } else {
        // 新增账单 - 使用chatAI云函数
        const now = new Date();
        const result = await wx.cloud.callFunction({
          name: 'chatAI',
          data: {
            message: '__MANUAL_CREATE__',
            type,
            amount,
            category,
            note,
            date: date || formatDate(now)
          }
        });
        
        if (result.result && result.result.success) {
          wx.showToast({ title: "已添加", icon: "success" });
        } else {
          throw new Error(result.result?.error || '添加失败');
        }
      }
      
      this.setData({
        showEditModal: false,
        editingBill: null,
        editingBillId: null
      });
      // 重新加载账单列表
      await this.loadBills();
    } catch (err) {
      console.error('Save bill error:', err);
      wx.showToast({ title: "保存失败", icon: "none" });
    }
  },

  onDeleteBill(e) {
    const id = e.currentTarget.dataset.id;
    
    if (!id) {
      wx.showToast({ title: "删除失败：ID无效", icon: "none" });
      return;
    }
    
    wx.showModal({
      title: "确认删除",
      content: "确定要删除这条记录吗？",
      success: async (res) => {
        if (res.confirm) {
          try {
            // 使用chatAI云函数删除
            const result = await wx.cloud.callFunction({
              name: 'chatAI',
              data: {
                message: '__MANUAL_DELETE__',
                id
              }
            });
            
            if (result.result && result.result.success) {
              wx.showToast({ title: "已删除", icon: "success" });
              this.loadBills();
            } else {
              throw new Error(result.result?.error || '删除失败');
            }
          } catch (error) {
            console.error('Delete error:', error);
            wx.showToast({ 
              title: error.message || "删除失败", 
              icon: "none",
              duration: 3000
            });
          }
        }
      }
    });
  },
  
  goToChat() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  }
});
