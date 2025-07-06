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
// 知识问答 app-yoL3dd2we7uuymUhSMJJL3t1
// AI写作 app-yoL3dd2we7uuymUhSMJJL3t1
// 智查 app-vuJEWluzaYyGvFwL7RyeoxxL
// export let baseURL = "http://172.31.97.35:5666/v1"; //正式服
// const { protocol, hostname } = window.location;

// export let baseURL =
//   hostname === "localhost" || hostname === "127.0.0.1"
//     ? "http://172.31.97.35" // 本地开发指定地址
//     : window.location.origin; // 正式服使用当前访问地址

// console.log("baseURL", baseURL);

export let token = "app-yoL3dd2we7uuymUhSMJJL3t1";
export const setBaseURL = (param: string) => {
  token = param;
};
export let isRelogin = { show: false }; // 标志变量

// 创建 Axios 实例
const api: AxiosInstance = axios.create({
  baseURL: getApiBase(5666),
  // timeout: 10000,
  headers: {
    "Content-Type": "application/json", // 默认 Content-Type
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config: any) => {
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
      removeToken("userInfo");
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
export function getApiBase(port: number): string {
  const { protocol, hostname } = window.location;
  console.log(`${protocol}//${hostname}:${port}`);
  // 本地开发时，强制使用特定 IP
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return `http://172.31.97.35:${port}`;
  }

  // 正式环境使用当前主机名 + 指定端口
  return `${protocol}//${hostname}:${port}`;
}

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
  return post(`/v1/conversations/${conversationId}/name`, {
    name,
    auto_generate: autoGenerate,
    user,
  });
};

// 获取会话列表
export const fetchConversations = async (user: string) => {
  try {
    const response = await api.get(`/v1/conversations?user=${user}`);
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
      `/v1/messages?conversation_id=${id}&user=${user}`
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
  return post(`/v1/messages/${messageId}/feedbacks`, {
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

// 停止响应
export const stop = (task_id: any, user: any) => {
  return post(`/v1/chat-messages/${task_id}/stop`, { user });
};

export default api;
