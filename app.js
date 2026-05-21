App({
  globalData: {
    userInfo: null
  },
  onLaunch() {
    if (!wx.cloud) {
      console.error("请使用支持云开发的基础库");
      return;
    }
    wx.cloud.init({
      env: "cloud1-d1g2cpj2eed3e4064",
      traceUser: true
    });
  }
});
