const EXPENSE_CATEGORIES = [
  { label: "🍔 餐饮", value: "餐饮" },
  { label: "🚗 交通", value: "交通" },
  { label: "🛒 购物", value: "购物" },
  { label: "🎮 娱乐", value: "娱乐" },
  { label: "🏠 房租水电", value: "房租水电" },
  { label: "🐾 宠物", value: "宠物" },
  { label: "📦 其他", value: "其他" }
];

const INCOME_CATEGORIES = [
  { label: "💼 工资薪资", value: "工资薪资" },
  { label: "🧧 红包礼金", value: "红包礼金" },
  { label: "📈 理财收益", value: "理财收益" },
  { label: "🧑‍💻 额外副业", value: "额外副业" },
  { label: "💰 其他收入", value: "其他收入" }
];

Component({
  properties: {
    visible: {
      type: Boolean,
      value: false
    },
    billData: {
      type: Object,
      value: null
    }
  },

  data: {
    formData: {
      type: 'expense',
      amount: '',
      category: '餐饮',
      note: '',
      date: ''
    },
    categoryOptions: EXPENSE_CATEGORIES,
    categoryIndex: 0,
    isEditMode: false
  },

  observers: {
    'visible': function(visible) {
      if (visible) {
        if (this.properties.billData) {
          this.initFormData(this.properties.billData);
          this.setData({ isEditMode: true });
        } else {
          const now = new Date();
          const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
          this.setData({ 
            formData: {
              type: 'expense',
              amount: '',
              category: '餐饮',
              note: '',
              date: today
            },
            categoryOptions: EXPENSE_CATEGORIES,
            categoryIndex: 0,
            isEditMode: false
          });
        }
      }
    }
  },

  methods: {
    initFormData(billData) {
      const type = billData.type || 'expense';
      const categoryOptions = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      const categoryIndex = categoryOptions.findIndex(item => item.value === billData.category);
      
      this.setData({
        formData: {
          type: type,
          amount: String(billData.amount || ''),
          category: billData.category || '餐饮',
          note: billData.note || '',
          date: billData.date || ''
        },
        categoryOptions: categoryOptions,
        categoryIndex: categoryIndex >= 0 ? categoryIndex : 0
      });
    },

    stopPropagation() {
      // 阻止事件冒泡
    },

    onTypeChange(e) {
      const type = e.currentTarget.dataset.type;
      const categoryOptions = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      const formData = this.data.formData;
      
      this.setData({
        'formData.type': type,
        'formData.category': categoryOptions[0].value,
        categoryOptions: categoryOptions,
        categoryIndex: 0
      });
    },

    onAmountInput(e) {
      this.setData({
        'formData.amount': e.detail.value
      });
    },

    onCategoryChange(e) {
      const index = parseInt(e.detail.value);
      const category = this.data.categoryOptions[index].value;
      
      this.setData({
        'formData.category': category,
        categoryIndex: index
      });
    },

    onNoteInput(e) {
      this.setData({
        'formData.note': e.detail.value
      });
    },

    onDateChange(e) {
      this.setData({
        'formData.date': e.detail.value
      });
    },

    onCancel() {
      this.triggerEvent('cancel');
    },

    onConfirm() {
      const { formData } = this.data;
      
      // 校验
      if (!formData.amount || parseFloat(formData.amount) <= 0) {
        wx.showToast({
          title: '请输入有效金额',
          icon: 'none'
        });
        return;
      }

      if (!formData.category) {
        wx.showToast({
          title: '请选择类别',
          icon: 'none'
        });
        return;
      }

      if (!formData.date) {
        wx.showToast({
          title: '请选择日期',
          icon: 'none'
        });
        return;
      }

      // 触发保存事件
      this.triggerEvent('confirm', {
        type: formData.type,
        amount: parseFloat(formData.amount),
        category: formData.category,
        note: formData.note,
        date: formData.date
      });
    }
  }
});
