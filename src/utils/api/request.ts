import { ElMessage, ElMessageBox, ElNotification } from "element-plus";
import axios from "axios";
import router from "@/router"; // 导入路由实例
import { getToken, removeToken } from "@/utils/auth";
import errorCode from "@/utils/errorCode";
import { tansParams, blobValidate } from "@/utils/ruoyi";

export let isRelogin = { show: false }; // 标志变量

axios.defaults.headers["Content-Type"] = "application/json;charset=utf-8";
axios.defaults.headers["h5"] = "1";

const service: any = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 300000,
});

service.interceptors.request.use(
  (config: any) => {
    const isToken =
      (config.headers || {}).isToken === undefined
        ? true
        : !!(config.headers || {}).isToken;
    const token = getToken() || "";

    if (token === undefined || token === "undefined") {
      localStorage.clear();
      removeToken();
      removeToken("userInfo");
    }

    if (isToken && token) {
      config.headers["Authorization"] = "Bearer " + token;
      config.headers["yxctoken"] = "Bearer " + token;
    }

    const isRepeatSubmit = (config.headers || {}).repeatSubmit === false;
    if (
      !isRepeatSubmit &&
      (config.method === "post" || config.method === "put")
    ) {
      if (config.type === "json") {
        config.data = config.params;
        config.params = null;
        // config.url += `?Authorization=${token}`;
      } else {
        config.data = config.params;
        config.params = null;
        // config.url += `?token=${token}`;
        if (config.urlParams) {
          config.url += `&${config.urlParams}`;
        }
      }
    }

    return config;
  },
  (error: any) => {
    console.log(error);
    return Promise.reject(error);
  }
);

service.interceptors.response.use(
  (res: any) => {
    const code = res.data.code || res.data.status || 200;
    let msg:any = errorCode[code] || res.data.msg || errorCode["default"];

    if (
      res.request.responseType === "blob" ||
      res.request.responseType === "arraybuffer"
    ) {
      return res.data;
    }

    if (code === 401 || code === 406) {
      // if (!isRelogin.show) {
      //   isRelogin.show = true;
      //   ElMessageBox.confirm('无效的会话，或者会话已过期，请重新登录。', '提示', {
      //     confirmButtonText: '重新登录',
      //     cancelButtonText: '取消',
      //     type: 'warning'
      //   }).then(() => {
      //     isRelogin.show = false;
      //     removeToken();
      //     router.push('/login');
      //   }).catch(() => {
      //     removeToken()
      //     isRelogin.show = false;
      //   });
      // }
      removeToken();
      removeToken("userInfo");
      router.push("/login");
      ElMessage({
        message: "无效的会话，或者会话已过期，请重新登录。",
        type: "error",
      });
      return Promise.reject("无效的会话，或者会话已过期，请重新登录。");
    } else if (code === 500) {
      if (res.data.message) {
        msg = res.data.message;
      }
      ElMessage({
        message: msg,
        type: "error",
      });
      return Promise.reject(new Error(msg));
    } else if (!(code === 200 || res.status === 200)) {
      ElNotification.error({
        title: msg,
      });
      return Promise.reject("error");
    } else {
      return res.data;
    }
  },
  (error: any) => {
    console.log("err" + error);
    let errorMessage = "";

    if (error.message === "Network Error") {
      errorMessage = "接口连接开小差了，请稍后再试";
    } else if (error.message.includes("timeout")) {
      errorMessage = "系统接口请接口连接开小差了，请稍后再试";
    } else if (error.message.includes("Request failed with status code")) {
      errorMessage = "系统接口请接口连接开小差了，请稍后再试";
    }

    ElMessage({
      message: errorMessage,
      type: "error",
    });

    return Promise.reject(error);
  }
);

export default service;
