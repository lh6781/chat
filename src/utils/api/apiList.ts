export default {
  chat: {
    //登录
    login: {
      url: "/login",
      auth: false,
      method: "post",
      loading: true,
    },
    //登录验证码
    captchaImage: {
      url: "/captchaImage",
      auth: false,
      method: "get",
      loading: true,
    },
    //token是否过期
    getInfo: {
      url: "/getInfo",
      auth: false,
      method: "get",
      loading: true,
    },
    //修改密码
    updatePwd: {
      url: "/system/user/profile/updatePwd",
      auth: false,
      method: "put",
      loading: true,
    },
  },
};
