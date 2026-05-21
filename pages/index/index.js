const HISTORY_KEY = "ai_account_chat_history";

Page({
  data: {
    inputText: "",
    sending: false,
    toViewId: "",
    scrollTop: 0,
    scrollCount: 0,
    summary: {
      monthLabel: "",
      dayLabel: "",
      monthIncome: "0.00",
      monthExpense: "0.00",
      dayExpense: "0.00"
    },
    userAvatar:
      "https://res.wx.qq.com/op_res/7V9N6thhKNZ8smthxh7N_a0czAER8GQzA6rM1QzvU0f8S7YYl2gvM8f2jYlAMuLh",
    aiAvatar:
      "https://res.wx.qq.com/op_res/OJQ6M8eb-0gi5A9fohY9xB8Tt7TYQnY1aM8Y8Yw5oZ0m0Jf6o7SHjWn2QzjQpA8M",
    messages: [],
    editContext: null
  },

  async onLoad() {
    const history = wx.getStorageSync(HISTORY_KEY);
    if (history && Array.isArray(history) && history.length) {
      this.setData({ messages: history }, () => this.scrollToBottom());
      return;
    }
    
    // 获取用户称呼
    let title = "小可爱";
    try {
      const { result } = await wx.cloud.callFunction({
        name: "chatAI",
        data: { 
          message: "__GET_SETTINGS__"
        }
      });
      if (result && result.settings) {
        title = result.settings.title || "小可爱";
      }
    } catch (err) {
      console.error('Get user settings error:', err);
    }
    
    const welcome = [
      {
        id: `m_${Date.now()}`,
        role: "ai",
        content:
          `Hi ${title}！我是你的专属AI记账小助手 💰\n\n说句话就能记账，主打一个轻松省心！\n\n我能为你做这些事：\n\n💬 一句话记账：像聊天一样告诉我，比如“午餐35元”\n\n✏️ 随时查改删：账单记录，你说了算\n\n📊 智能管预算：帮你设定月度计划\n\n🎭 多款人设随意切换：霸道总裁、活泼女友、抠门管家、暖心棉袄、幽默段子手…你喜欢哪一款？\n\n💡 现在，试着对我说：“打车花了30块"`
      }
    ];
    this.setData({ messages: welcome }, () => this.saveHistory());
  },

  onShow() {
    this.refreshSummary();
  },

  onInput(e) {
    this.setData({ inputText: e.detail.value });
  },

  async onSend() {
    const text = (this.data.inputText || "").trim();
    if (!text || this.data.sending) return;
    const userMsg = {
      id: `u_${Date.now()}`,
      role: "user",
      content: text
    };
    const nextMessages = [...this.data.messages, userMsg];
    this.setData(
      {
        messages: nextMessages,
        inputText: "",
        sending: true
      },
      () => {
        this.saveHistory();
        this.scrollToBottom();
      }
    );

    try {
      const { result } = await wx.cloud.callFunction({
        name: "chatAI",
        data: { 
          message: text,
          context: this.data.editContext
        }
      });
      const aiMsg = {
        id: `a_${Date.now()}`,
        role: "ai",
        content: result.reply || "我已经收到啦，但暂时没法回复详情。"
      };
      
      // 保存context并清空
      if (result.context) {
        this.setData({ editContext: result.context });
      } else {
        this.setData({ editContext: null });
      }
      
      this.setData(
        {
          messages: [...this.data.messages, aiMsg],
          summary: result.summary || this.data.summary
        },
        () => {
          this.saveHistory();
          this.scrollToBottom();
        }
      );
    } catch (err) {
      const errText =
        (err && err.errMsg) ||
        (err && err.message) ||
        "云函数调用失败";
      const errMsg = {
        id: `e_${Date.now()}`,
        role: "ai",
        content: `Mock暂时不可用：${errText}`
      };
      this.setData(
        {
          messages: [...this.data.messages, errMsg]
        },
        () => {
          this.saveHistory();
          this.scrollToBottom();
        }
      );
      console.error(err);
    } finally {
      this.setData({ sending: false });
      this.refreshSummary();
    }
  },

  async refreshSummary() {
    try {
      const { result } = await wx.cloud.callFunction({
        name: "chatAI",
        data: { message: "__SUMMARY__" }
      });
      if (result && result.summary) {
        this.setData({ summary: result.summary });
      }
    } catch (err) {
      console.error(err);
    }
  },

  scrollToBottom() {
    const list = this.data.messages;
    if (list.length > 0) {
      const lastId = list[list.length - 1].id;
      // 先清空再设置，确保触发滚动
      this.setData({ toViewId: '' }, () => {
        this.setData({ toViewId: lastId });
      });
    }
  },

  onCopyMessage(e) {
    const content = e.currentTarget.dataset.content;
    wx.setClipboardData({
      data: content,
      success: () => {
        wx.showToast({
          title: '已复制',
          icon: 'success',
          duration: 1500
        });
      }
    });
  },

  async onClearChat() {
    wx.showModal({
      title: "清除对话",
      content: "确定要清除所有对话记录吗？",
      success: async (res) => {
        if (res.confirm) {
          // 获取用户称呼
          let title = "小可爱";
          try {
            const { result } = await wx.cloud.callFunction({
              name: "chatAI",
              data: { 
                message: "__GET_SETTINGS__"
              }
            });
            if (result && result.settings) {
              title = result.settings.title || "小可爱";
            }
          } catch (err) {
            console.error('Get user settings error:', err);
          }
          
          // 保留欢迎消息，清除其他对话
          const welcome = [
            {
              id: `m_${Date.now()}`,
              role: "ai",
              content:
                `Hi ${title}！我是你的专属AI记账小助手 💰\n\n说句话就能记账，主打一个轻松省心！\n\n我能为你做这些事：\n\n💬 一句话记账：像聊天一样告诉我，比如“午餐35元”\n\n✏️ 随时查改删：账单记录，你说了算\n\n📊 智能管预算：帮你设定月度计划\n\n🎭 多款人设随意切换：霸道总裁、活泼女友、抠门管家、暖心棉袄、幽默段子手…你喜欢哪一款？\n\n💡 现在，试着对我说：“打车花了30块"`
            }
          ];
          this.setData({ messages: welcome }, () => {
            this.saveHistory();
            this.scrollToBottom();
          });
          wx.showToast({ title: "对话已清除", icon: "success" });
        }
      }
    });
  },

  saveHistory() {
    wx.setStorageSync(HISTORY_KEY, this.data.messages);
  }
});
