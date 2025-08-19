export default {
  chat: {
    //登录
    login: {
      url: "/login",
      auth: false,
      method: "post",
      loading: true,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    },
    //登录验证码
    captchaImage: {
      url: "/captcha/generate",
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
    updatePassword: {
      url: "/user/update-password",
      auth: false,
      method: "put",
      loading: true,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    },
    forceUpdatePassword: {
      url: "/force-update-password",
      auth: false,
      method: "put",
      loading: true,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    },
    //反馈
    add: {
      url: "/common/exceptionRecord/add",
      auth: false,
      method: "post",
      loading: true,
    },
    //在线用户
    list: {
      url: "/monitor/online/list",
      auth: false,
      method: "get",
      loading: true,
    },
    noPwdLogin: {
      url: "/noPwdLogin",
      auth: false,
      method: "get",
      loading: true,
    },
  },
};
