import router from "@/router";
import { getToken, removeToken } from "@/utils/auth";
import errorCode from "@/utils/errorCode";
import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { ElMessage, ElMessageBox, ElNotification } from "element-plus";
// 允许任何格式的 API 响应
interface ApiResponse extends Record<string, any> {}
// app-mObcbTWR9Iq6OdHIa2hUXlH1 监测问题智答
// app-XsTIdG1UEb0EQXsXqHgATvki 智查
// app-Lz8sjWN8vjBNZw9hgokPg9vl 分析报告智成
// app-pbVFhohxfQlcPjVyrt0PSIMU 智考
export let token = "app-XsTIdG1UEb0EQXsXqHgATvki";
export const setBaseURL = (param: string) => {
  token = param;
};
export let isRelogin = { show: false }; // 标志变量
// 创建 Axios 实例
const api: AxiosInstance = axios.create({
  baseURL: "http://10.119.249.226/v1",
  // timeout: 10000,
  headers: {
    "Content-Type": "application/json", // 默认 Content-Type
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config: any) => {
    // const token = localStorage.getItem("token");
    // const token = "app-XsTIdG1UEb0EQXsXqHgATvki";
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }

    // 如果请求头中未设置 `Content-Type`，则默认使用 `application/json`
    if (!config.headers["Content-Type"]) {
      config.headers["Content-Type"] = "application/json";
    }
    const userToken = getToken() || "";
    if (userToken === undefined || userToken === "undefined") {
      localStorage.clear();
      removeToken();
      removeToken('userInfo');
    }
    if (userToken) {
      // config.headers["Authorization"] = "Bearer " + token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器
api.interceptors.response.use(
  (res: any) => {
    const code = res.data.code || res.data.status || 200;
    const msg = errorCode[code] || res.data.msg || errorCode["default"];

    if (
      res.request.responseType === "blob" ||
      res.request.responseType === "arraybuffer"
    ) {
      return res.data;
    }

    if (code === 401 || code === 406) {
      if (!isRelogin.show) {
        isRelogin.show = true;
        ElMessageBox.confirm(
          "无效的会话，或者会话已过期，请重新登录。",
          "提示",
          {
            confirmButtonText: "重新登录",
            cancelButtonText: "取消",
            type: "warning",
          }
        )
          .then(() => {
            isRelogin.show = false;
            removeToken();
            removeToken("userInfo");
            router.push("/login"); // 使用路由实例进行跳转
          })
          .catch(() => {
            removeToken();
            removeToken("userInfo");
            isRelogin.show = false;
          });
      }
      return Promise.reject("无效的会话，或者会话已过期，请重新登录。");
    } else if (code === 500) {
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
  }, // 直接返回 data
  (error) => {
    console.error("API Error:", error);
    return Promise.reject(error);
  }
);

// 通用请求方法（支持自定义 Content-Type）
export const get = <T = any>(
  url: string,
  params?: object,
  headers?: object
): Promise<T> => api.get(url, { params, headers });

export const post = <T = any>(
  url: string,
  data?: object,
  headers?: object
): Promise<T> => api.post(url, data, { headers });

// 会话重命名 API
export const renameConversation = (
  conversationId: string,
  user: string,
  name = "",
  autoGenerate = true
) => {
  return post(`/conversations/${conversationId}/name`, {
    name,
    auto_generate: autoGenerate,
    user,
  });
};

// 获取会话列表
export const fetchConversations = async (user: string) => {
  try {
    const response = await api.get(`/conversations?user=${user}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching conversations:", error);
    throw error;
  }
};

// 获取会话历史消息
export const messages = async (id: any, user: any) => {
  try {
    const response = await api.get(
      `/messages?conversation_id=${id}&user=${user}`
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching conversations:", error);
    throw error;
  }
};

// 点赞
export const feedbacks = (
  messageId: any,
  rating: any,
  user = "admin",
  content = ""
) => {
  return post(`/messages/${messageId}/feedbacks`, {
    rating,
    user,
    content,
  });
};
// 文本转语音
export const texToAudio = (message_id: any, user: any, text = "") => {
  return post(
    `http://10.119.249.226/v1/text-to-audio`,
    {
      message_id,
      user,
      text,
    }
    // { "Content-Type": "audio/wav" }
  );
};

export default api;
