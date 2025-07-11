import { defineStore } from "pinia";
import { computed, ref } from "vue";
interface Message {
  id?: string;
  conversation_id?: string;
  parent_message_id?: string;
  inputs?: Record<string, any>;
  query?: string;
  answer?: string;
  message_files?: any[];
  feedback?: any | null;
  retriever_resources?: any[];
  created_at?: number;
  agent_thoughts?: any[];
  status?: string;
  error?: string | null;
  steps?: {
    title: string;
    description: string;
  }[];
  type?: "text" | "component"; // 可以作为组件类型判断使用
  activeIndex?: Number;
  zxResponseText: any;
  role: any;
  text: any;
  option?: any; // echarts数据
  calendarData?: any; // echarts dom
}
export const useChatStore = defineStore("chat", () => {
  const messages = ref<Message[]>([]); // 聊天记录数组
  // 存储对话信息
  const conversationInfo: any = ref({
    conversation_id: "",
  });
  const historyList: any = ref([]); //历史对话列表
  const isLoading: any = ref(false); // 回答完成
  const tryagainQuery: any = ref("");
  const triggerNewChat: any = ref(false); // 点击了新对话
  const selectedSideIndex: any = ref(0); // 侧边栏index
  const activeIndex: any = ref(-1);
  const selectedXl: any = ref("");
  const showMentionBox: any = ref(""); // 是否显示输入提示框
  const isCShMention: any = ref(true);
  const isShowFkPop: any = ref(false); // 是否显示反馈框
  const output: any = ref("");
  const abortController = ref<AbortController | null>(null); // 终止请求
  const task_id:any=ref('') // 当前正在对话的任务id
  // function addMessage(role: string, text: string) {
  //   messages.value.push({ role, text });
  // }
  function addMessage(role: string, textOrMessage: any) {
    if (typeof textOrMessage === "string") {
      messages.value.push({ role, text: textOrMessage });
    } else {
      messages.value.push({ role, ...textOrMessage });
    }
  }

  // function updateLastMessage(text: string) {
  //   if (messages.value.length > 0) {
  //     messages.value[messages.value.length - 1].text = text;
  //   }
  // }
  function updateLastMessage(message: Partial<Message>) {
    const lastMsg = messages.value[messages.value.length - 1];
    if (!lastMsg) {
      console.warn("尝试更新消息失败：当前消息列表为空");
      return;
    }
    Object.assign(lastMsg, message);
  }
  function setMessages(historyMessages: any[]) {
    messages.value = historyMessages;
  }
  function clearMessages() {
    messages.value = [];
  }
  function setHistoryList(param: any) {
    historyList.value = param;
  }
  function setConversationInfo(param: any) {
    conversationInfo.value = param;
  }
  function setSelectedSideIndex(param: any) {
    selectedSideIndex.value = param;
  }
  function createAbortController() {
    abortController.value = new AbortController();
    return abortController.value;
  }

  function abortCurrentRequest() {
    if (abortController.value) {
      abortController.value.abort();
      abortController.value = null;
    }
  }
  return {
    messages,
    historyList,
    conversationInfo,
    isLoading,
    tryagainQuery,
    triggerNewChat,
    selectedSideIndex,
    activeIndex,
    selectedXl,
    showMentionBox,
    isCShMention,
    isShowFkPop,
    output,
    task_id,
    addMessage,
    updateLastMessage,
    setMessages,
    clearMessages,
    setHistoryList,
    setConversationInfo,
    setSelectedSideIndex,
    createAbortController,
    abortCurrentRequest,
  };
});

export const useUserStore = defineStore("user", () => {
  const user = ref<{ id: number | null; username: string | null }>({
    id: null,
    username: "",
  });

  const isAlter: any = ref(false);

  function setUser(userInfo: { id: number; username: string }) {
    user.value.id = userInfo.id;
    user.value.username = userInfo.username;
  }

  function clearUser() {
    user.value.id = null;
    user.value.username = null;
  }
  function alterPassword() {}

  const getUserId = computed(() => user.value.id);
  const getUsername = computed(() => user.value.username);

  return {
    setUser,
    clearUser,
    getUserId,
    getUsername,
    isAlter,
  };
});
export const useLayoutStore = defineStore("layout", () => {
  const targetHeight = ref(0);

  function setTargetHeight(height: number) {
    targetHeight.value = height;
  }

  return {
    targetHeight,
    setTargetHeight,
  };
});
