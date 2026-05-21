const echarts = require("../../ec-canvas/echarts");

function initPieChart(canvas, width, height, dpr, seriesData) {
  console.log('Initializing pie chart:', { width, height, dpr, seriesData });
  const chart = echarts.init(canvas, null, {
    width,
    height,
    devicePixelRatio: dpr
  });
  if (typeof canvas.setChart === "function") {
    canvas.setChart(chart);
  }
  
  const option = {
    tooltip: { 
      trigger: "item", 
      formatter: function(params) {
        const name = params.name || '';
        const value = params.value || 0;
        const percent = params.percent || 0;
        return `${name}\n¥${value} (${percent}%)`;
      }
    },
    series: [
      {
        type: "pie",
        radius: ["35%", "65%"],
        data: seriesData,
        emphasis: {
          scale: true
        }
      }
    ]
  };
  
  console.log('Setting pie chart option:', option);
  chart.setOption(option);
  console.log('Pie chart initialized successfully');
  return chart;
}

function initLineChart(canvas, width, height, dpr, xData, yData) {
  console.log('Initializing line chart:', { width, height, dpr, xData, yData });
  const chart = echarts.init(canvas, null, {
    width,
    height,
    devicePixelRatio: dpr
  });
  if (typeof canvas.setChart === "function") {
    canvas.setChart(chart);
  }
  
  const option = {
    grid: { left: 28, right: 16, top: 28, bottom: 24, containLabel: true },
    xAxis: { type: "category", data: xData },
    yAxis: { type: "value" },
    tooltip: {
      trigger: "axis",
      formatter: function(params) {
        const param = params[0];
        const date = param.name || '';
        const amount = param.value || 0;
        return `${date}\n支出: ¥${amount}`;
      }
    },
    series: [
      {
        data: yData,
        type: "line",
        smooth: true,
        areaStyle: {},
        lineStyle: { color: "#99d6ea" },
        itemStyle: { color: "#99d6ea" }
      }
    ]
  };
  
  console.log('Setting line chart option:', option);
  chart.setOption(option);
  console.log('Line chart initialized successfully');
  return chart;
}

Page({
  data: {
    pieEc: { lazyLoad: true },
    lineEc: { lazyLoad: true },
    hasData: true,
    pieData: [],
    lineXData: [],
    lineYData: [],
    totalAmount: 0,
    modeOptions: [
      { label: "按月", value: "month" },
      { label: "按年", value: "year" }
    ],
    modeIndex: 0,
    typeOptions: [
      { label: "支出", value: "expense" },
      { label: "收入", value: "income" }
    ],
    typeIndex: 0,
    dateFields: "month",
    pickerDate: "",
    pickerLabel: "",
    calendarData: [],
    monthCards: []
  },

  onLoad() {
    const now = new Date();
    const month = `${now.getMonth() + 1}`.padStart(2, "0");
    this.setData({
      pickerDate: `${now.getFullYear()}-${month}`,
      pickerLabel: `${now.getFullYear()}年${Number(month)}月`
    });
  },

  onShow() {
    this.loadStatistics();
  },

  onModeChange(e) {
    const modeIndex = Number(e.detail.value);
    const now = new Date();
    const month = `${now.getMonth() + 1}`.padStart(2, "0");
    const pickerDate =
      modeIndex === 0 ? `${now.getFullYear()}-${month}` : `${now.getFullYear()}`;
    this.setData(
      {
        modeIndex,
        dateFields: modeIndex === 0 ? "month" : "year",
        pickerDate
      },
      () => {
        this.updatePickerLabel();
        this.loadStatistics();
      }
    );
  },

  onTypeChange(e) {
    const typeIndex = Number(e.detail.value);
    this.setData({ typeIndex }, () => {
      this.loadStatistics();
    });
  },

  onDateChange(e) {
    this.setData({ pickerDate: e.detail.value }, () => {
      this.updatePickerLabel();
      this.loadStatistics();
    });
  },

  updatePickerLabel() {
    const mode = this.data.modeOptions[this.data.modeIndex].value;
    if (mode === "year") {
      this.setData({ pickerLabel: `${this.data.pickerDate}年` });
      return;
    }
    const [year, month] = this.data.pickerDate.split("-");
    this.setData({ pickerLabel: `${year}年${Number(month)}月` });
  },

  async loadStatistics() {
    try {
      const mode = this.data.modeOptions[this.data.modeIndex].value;
      const type = this.data.typeOptions[this.data.typeIndex].value;
      const parts = this.data.pickerDate.split("-");
      const year = Number(parts[0]);
      const month = Number(parts[1] || 1);
      console.log('Loading statistics for:', { mode, type, year, month });

      const { result } = await wx.cloud.callFunction({
        name: "getStatistics",
        data: { mode, type, year, month }
      });

      console.log('Cloud function result:', result);
      console.log('Total amount from result:', result.totalAmount);

      const pieData = (result.categoryPie || []).map((item) => ({
        name: item.category,
        value: item.amount
      }));
      const trend = result.trend || [];
      const xData = trend.map((item) => item.label);
      const yData = trend.map((item) => item.amount);

      console.log('Processed data:', { pieData, xData, yData, hasData: result.hasData });

      const hasData = !!result.hasData && pieData.some((item) => Number(item.value) > 0);

      // Process calendar data
      let calendarData = [];
      let monthCards = [];

      if (mode === 'month') {
        calendarData = this.generateMonthCalendar(year, month, trend);
      } else {
        monthCards = this.generateYearCards(year, trend);
      }

      this.setData({
        hasData,
        pieData,
        lineXData: xData,
        lineYData: yData,
        totalAmount: (result.totalAmount || 0).toFixed(2),
        calendarData,
        monthCards
      }, () => {
        console.log('setData callback, totalAmount:', this.data.totalAmount);
        console.log('hasData set to:', hasData);
        if (!hasData) return;
        this.initCharts();
      });
    } catch (err) {
      wx.showToast({ title: "统计加载失败", icon: "none" });
      console.error('Statistics loading error:', err);
    }
  },

  generateMonthCalendar(year, month, trend) {
    console.log('generateMonthCalendar - trend data:', trend);
    const daysInMonth = new Date(year, month, 0).getDate();
    const firstDay = new Date(year, month - 1, 1).getDay();

    const weeks = [];
    let currentDay = 1;

    for (let week = 0; week < 6; week++) {
      const weekData = [];
      for (let day = 0; day < 7; day++) {
        if (week === 0 && day < firstDay) {
          weekData.push({ isEmpty: true });
        } else if (currentDay > daysInMonth) {
          weekData.push({ isEmpty: true });
        } else {
          const trendItem = trend.find(t => t.label === `${currentDay}日`);
          const amount = trendItem ? trendItem.amount : 0;
          console.log(`Day ${currentDay}: trendItem:`, trendItem, 'amount:', amount);
          weekData.push({
            day: currentDay,
            amount: Number(amount) || 0,
            amountText: (Number(amount) || 0).toFixed(2),
            hasData: amount > 0,
            isEmpty: false
          });
          currentDay++;
        }
      }
      weeks.push(weekData);
      if (currentDay > daysInMonth) break;
    }

    console.log('Generated calendar data:', weeks);
    return weeks;
  },

  generateYearCards(year, trend) {
    const cards = [];
    for (let m = 1; m <= 12; m++) {
      const trendItem = trend.find(t => t.label === `${m}月`);
      const amount = trendItem ? trendItem.amount : 0;
      cards.push({
        month: m,
        amount: Number(amount) || 0,
        amountText: (Number(amount) || 0).toFixed(2),
        hasData: amount > 0
      });
    }
    return cards;
  },

  initCharts() {
    console.log('Initializing charts with data:', {
      pieData: this.data.pieData,
      lineXData: this.data.lineXData,
      lineYData: this.data.lineYData
    });
    
    // 初始化饼图
    const pie = this.selectComponent("#pieChart");
    if (pie) {
      pie.init((canvas, width, height, dpr) => {
        console.log('Pie chart canvas initialized');
        return initPieChart(canvas, width, height, dpr, this.data.pieData);
      });
    } else {
      console.error('Pie chart component not found');
    }
    
    // 初始化折线图
    const line = this.selectComponent("#lineChart");
    if (line) {
      line.init((canvas, width, height, dpr) => {
        console.log('Line chart canvas initialized');
        return initLineChart(canvas, width, height, dpr, this.data.lineXData, this.data.lineYData);
      });
    } else {
      console.error('Line chart component not found');
    }
  },
  
  goToChat() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  }

});
