<template>
  <div class="sidebar" ref="sidebarContainer">
    <div class="sidebar-header">
      <el-dropdown>
        <div
          style="
            display: flex;
            align-items: center;
            color: #fff;
            cursor: pointer;
          "
        >
          <div class="tx">
            <img src="@/assets/chat/mrtx.png" alt="" />
          </div>
          <div class="user-name">
            <span>{{ username }}</span>
          </div>
          <div class="head-select">
            <el-icon class="icon"><ArrowDownBold /></el-icon>
          </div>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              @click="alterPassword"
              style="background-color: rgba(13, 65, 112, 1); color: #fff"
              >修改密码</el-dropdown-item
            >
            <el-dropdown-item
              @click="handleLogout"
              style="background-color: rgba(13, 65, 112, 1); color: #fff"
              >退出登录</el-dropdown-item
            >
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    <div class="sidebar-center" ref="sidebarCenter">
      <div class="new-chat" @click="newChat">
        <span>+新对话</span>
      </div>
      <ul>
        <li
          v-for="(item, index) in jcList"
          :key="index"
          @click="jczd(item, index)"
          :class="[chatStore.selectedSideIndex === index ? 'selected' : '']"
        >
          <div class="jc">
            <div class="jc-img">
              <img :src="item.img" alt="" />
            </div>
            <div class="jc-text">
              <span>{{ item.label }}</span>
            </div>
          </div>
        </li>
      </ul>
    </div>
    <div class="sidebar-bottom" ref="bottomRef">
      <div class="history">
        <div class="history-left">
          <div class="history-img">
            <img src="@/assets/chat/zk.png" alt="" />
          </div>
          <div class="font">历史对话</div>
        </div>

        <div class="his-icon">
          <img v-if="isFold" src="@/assets/chat/xia.png" alt="" />
          <img v-else src="@/assets/chat/shang.png" alt="" />
        </div>
      </div>

      <ul
        ref="historyListRef"
        :style="{ maxHeight: historyListMaxHeight + 'px' }"
      >
        <li
          v-for="(item, index) in chatStore.historyList"
          :key="index"
          @click="getMessages(item, index)"
          :class="selectedLsIndex === index ? 'selected' : ''"
        >
          {{ item.name }}
        </li>
      </ul>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onBeforeRouteUpdate, useRoute, useRouter } from "vue-router";
import { onMounted, ref, watch } from "vue";
import { useChatStore, useUserStore } from "@/stores/chat";
import {
  fetchConversations,
  getApiBase,
  messages,
  setBaseURL,
} from "@/api/chatApi";
import zd from "../assets/chat/zd.png";
import zk from "../assets/chat/zk.png";
import zc from "../assets/chat/zc.png";
import zp from "../assets/chat/zp.png";
import fxzc from "../assets/chat/fxzc.png";
import { removeToken } from "@/utils/auth";
import { ElMessage } from "element-plus";
import marked from "@/utils/marked";
import {
  extractAndFormatNodes,
  renderAllMessages,
  countNodeTags,
  convertThinkTagToDetails,
} from "@/utils/gongshi";
import { getOption } from "@/utils/functionUtils";

onMounted(() => {
  if (route.query.from === "editor") {
  }
  // 初始计算
  calculateMaxHeight();

  // 监听容器尺寸变化
  resizeObserver = new ResizeObserver(calculateMaxHeight);
  if (sidebarContainer.value) {
    resizeObserver.observe(sidebarContainer.value);
  }
});
const route = useRoute();
const chatStore = useChatStore();
const router = useRouter();
const menus = [{ name: "AI 监测聊天", path: "/chat" }];
const jcList = ref([
  { img: zd, label: "知识问答" },
  { img: zk, label: "帮我写作" },
  { img: zc, label: "环境质量" },
]);
const isFold: any = ref(false);
const selectedIndex: any = ref(2);
const userStore = useUserStore();
const username: any = userStore.getUsername;
const selectedLsIndex: any = ref(-1); // 历史对话index

const sidebarContainer = ref(null);
const sidebarCenter = ref(null);
const historyListMaxHeight = ref(0); // 存储计算后的高度
let resizeObserver = null;

// 计算可用高度函数
const calculateMaxHeight = () => {
  if (!sidebarContainer.value || !sidebarCenter.value) return;

  const totalHeight = sidebarContainer.value.clientHeight;
  const headerHeight =
    document.querySelector(".sidebar-header")?.clientHeight || 0;
  const centerHeight = sidebarCenter.value.clientHeight;
  const bottomPadding = 65; // 底部内边距值（根据实际样式调整）

  // 计算：总高度 - 头部高度 - 中间高度 - 底部内边距
  historyListMaxHeight.value =
    totalHeight - headerHeight - centerHeight - bottomPadding;
};

const getConversations = () => {
  fetchConversations(username).then((v) => {
    chatStore.setHistoryList(v);
  });
};
chatStore.abortCurrentRequest(); // 中止正在进行的流式请求
const getMessages = (item: any, index: any) => {
  selectedLsIndex.value = index;
  chatStore.showMentionBox = false;
  messages(item.id, username).then((v) => {
    let messages: any = [];
    let messageCounter = 0; // 新增消息计数器
    v.forEach((j: any, index: any) => {
      console.log(j.answer);

      // console.log( j.answer);
      // if (j.retriever_resources) {
      //   const pdfLinks = processRetrieverResources(j.retriever_resources);
      //   if (pdfLinks.length > 0) {
      //     j.answer += "\n\n**相关文件下载:**\n";
      //     pdfLinks.forEach((link: any) => {
      //       j.answer += `<a href="${link.url}" target="_blank" download="${link.name}">${link.name}</a>`;
      //     });
      //   }
      // }

      // 处理文件名称相关逻辑
      const { fileNames } = extractFileNames(j.answer);
      if (fileNames) {
        const pdfLinks = processRetrieverResources(fileNames);
        if (pdfLinks.length > 0) {
          j.answer += "\n\n**相关文件下载:**\n";
          pdfLinks.forEach((link: any) => {
            j.answer += `<a href="${link.url}" target="_blank" download="${link.name}">${link.name}</a><br/>`;
          });
        }
      }

      // 清理回答中的特殊标签
      j.answer = j.answer.replace(/<file_names>[\s\S]*?<\/file_names>/g, "");
      j.answer = j.answer.replace(/<type>.*?<type>/g, "");
      j.answer = j.answer.replace(/<error>[\s\S]*?<\/error>/, "").trim();
      j.answer = convertThinkTagToDetails(j.answer);

      // 处理节点和格式化文本
      const { nodes, cleanText } = extractAndFormatNodes(j.answer || "");

      // 先推入用户消息
      messages.push({ ...j, role: "user", text: j.query });
      messageCounter++; // 用户消息索引

      // 计算即将推入的bot消息索引
      const botMessageIndex = messageCounter; // 当前计数器值即bot消息索引

      // 处理日历和图表选项（传入最终消息索引）
      const { cleanedText, calendarData, option } = getOption(
        cleanText,
        botMessageIndex // 使用最终消息数组中的真实索引
      );

      // 推入bot消息
      messages.push({
        ...j,
        role: "bot",
        text: cleanedText,
        steps: nodes,
        activeIndex: countNodeTags(j.answer),
        calendarData,
        option,
      });
      messageCounter++; // bot消息索引
    });

    // 后续状态更新
    chatStore.clearMessages();
    chatStore.setMessages(messages);
    chatStore.setConversationInfo({ conversation_id: item.id });
    chatStore.isLoading = false;
    chatStore.triggerNewChat = true;
    // 渲染消息
    setTimeout(() => {
      renderAllMessages();
    }, 0);
  });
};
const newChat = () => {
  chatStore.clearMessages();
  chatStore.setConversationInfo({});
  chatStore.isLoading = false;
  chatStore.triggerNewChat = true;
  chatStore.selectedXl = "";
  chatStore.showMentionBox = false;
  chatStore.abortCurrentRequest(); // 中止正在进行的流式请求
  if (chatStore.selectedSideIndex == 0) {
    setBaseURL("app-yoL3dd2we7uuymUhSMJJL3t1");
  } else if (chatStore.selectedSideIndex == 1) {
    setBaseURL("app-yoL3dd2we7uuymUhSMJJL3t1");
  } else if (chatStore.selectedSideIndex == 2) {
    setBaseURL("app-lFDHWNw03a8S8f2z66yLW67f");
  }
  getConversations();
  // selectedIndex.value = 2;
  selectedLsIndex.value = "";
};
const processRetrieverResources = (resources: any) => {
  //  const baseUrl = "http://172.31.97.35:9000/";
  const baseUrl = getApiBase(9000);

  const uniqueFiles = new Map(); // Map去重
  resources.forEach((resource: any) => {
    // const datasetId = resource.dataset_id;
    const datasetId = "f55fbd920f9011f0b09d0242c0a85006";
    let documentName: any = "";
    if (resource.name) {
      documentName = resource.name.replace(".md", ".pdf");
    } else {
      d;
      documentName = resource.document_name.replace(".md", ".pdf");
    }

    // 只保留文件名，去掉文件夹路径
    documentName = documentName.split("/").pop();
    // const encodedName = encodeURIComponent(documentName);
    const pdfUrl = `${baseUrl}/ai-knowledge/${documentName}`;
    console.log("pdfUrl", pdfUrl);

    // 只有在 Map 中不存在相同文件名时，才添加
    if (!uniqueFiles.has(documentName)) {
      uniqueFiles.set(documentName, pdfUrl);
    }
  });

  // 转换成数组返回
  return Array.from(uniqueFiles.entries()).map(([name, url]) => ({
    name,
    url,
  }));
};
const jczd = (item: any, index: any) => {
  chatStore.clearMessages();
  chatStore.setConversationInfo({});
  chatStore.isLoading = false;
  chatStore.setSelectedSideIndex(index);
  selectedLsIndex.value = "";
  chatStore.selectedXl = "";
  chatStore.showMentionBox = false;
  chatStore.abortCurrentRequest(); // 中止正在进行的流式请求
  if (index == 0) {
    setBaseURL("app-yoL3dd2we7uuymUhSMJJL3t1");
  } else if (index == 1) {
    setBaseURL("app-yoL3dd2we7uuymUhSMJJL3t1");
  } else if (index == 2) {
    setBaseURL("app-lFDHWNw03a8S8f2z66yLW67f");
  }
  getConversations();
};
const handleLogout = () => {
  removeToken();
  removeToken("userInfo");
  chatStore.selectedSideIndex = 0;
  ElMessage.success("退出成功");
  router.push("/login");
  chatStore.showMentionBox = false;
};
const alterPassword = () => {
  userStore.isAlter = true;
  router.push("/login");
};
getConversations();
function extractFileNames(inputText: string): {
  cleanedText: string;
  fileNames: { name: string }[];
} {
  const match = inputText.match(/<file_names>([\s\S]*?)<\/file_names>/);
  let fileNames: { name: string }[] = [];

  if (match && match[1]) {
    const content = match[1];
    try {
      // 尝试解码 \u 格式
      const decoded = JSON.parse(`"${content}"`);
      fileNames = decoded
        .split(",")
        .map((name) => name.trim())
        .filter((name) => name)
        .map((name) => ({ name }));
    } catch {
      // 非 \u 格式
      fileNames = content
        .split(",")
        .map((name) => name.trim())
        .filter((name) => name)
        .map((name) => ({ document_name: name }));
    }
  }

  const cleanedText = inputText
    .replace(/<file_names>[\s\S]*?<\/file_names>/, "")
    .trim();

  return {
    cleanedText,
    fileNames,
  };
}
watch(
  () => route.fullPath,
  (newVal, oldVal) => {
    console.log("路由变化了，执行操作", newVal);
    // 比如根据 query 或 param 判断是不是 index 页面
  }
);
</script>
<style lang="scss" scoped>
.sidebar {
  color: white;
  width: 3.77rem;
  display: flex;
  flex-direction: column;
  background: url("@/assets/chat/silder-dk.png") no-repeat;
  background-size: 100% 100%;
  // margin: .12rem 0rem 0rem .12rem;
  .sidebar-header {
    background: url("@/assets/chat/dkx.png");
    background-repeat: no-repeat;
    background-position: bottom center; /* 让图片在底部居中 */
    background-size: contain; /* 让图片适应 div 的宽度 */
    display: flex;
    align-items: center;
    padding: 0.2rem 0rem 0rem 0.36rem;
    font-weight: 500;
    font-size: 0.2rem;
    color: #ffffff;
    text-shadow: 0rem 0.02rem 0.06rem #2977d4;
    .tx {
      img {
        width: 0.29rem;
        height: 0.41rem;
      }
    }
    .user-name {
      margin-left: 0.09rem;
      font-size: 0.2rem;
    }
  }
  .sidebar-center {
    padding: 0 0.4rem 0 0.42rem;
    border-bottom: 0.01rem solid rgba(24, 105, 168, 0.52);
    padding-bottom: 0.6rem;
    .new-chat {
      display: flex;
      justify-content: center;
      padding: 0.08rem 0;
      background: #28a1fe;
      border-radius: 0.1rem 0.1rem 0.1rem 0.1rem;
      margin-top: 0.46rem;
      margin-bottom: 0.46rem;
      cursor: pointer;
      font-size: 0.16rem;
    }
    ul {
      li {
        padding: 0.08rem 0rem 0.08rem 0.12rem;
        background: #0d4170;
        border-radius: 0.1rem;
        margin-top: 0.16rem;
        cursor: pointer;
        &:hover {
          background: #28a1fe;
        }

        .jc {
          display: flex;

          .jc-img {
            margin-top: 0.02rem;
            img {
              width: 0.14rem;
              height: 0.17rem;
            }
          }

          .jc-text {
            margin-left: 0.04rem;
            font-size: 0.16rem;
          }
        }
      }
    }
  }
  .sidebar-bottom {
    padding: 0.35rem 0.4rem 0 0.42rem;
    // height: 5.51rem;
    .history {
      display: flex;
      justify-content: space-between;
      .history-left {
        display: flex;
        align-items: center;
        .history-img {
          img {
            width: 0.14rem;
            height: 0.16rem;
          }
        }
        .font {
          margin-left: 0.06rem;
          font-weight: 500;
          font-size: 0.18rem;
        }
      }
    }
    ul {
      // max-height: 3rem;
      overflow-y: auto;
      // min-height: 4.8rem;
      // height: 4.69rem;
      font-size: 0.16rem;
      li {
        padding: 0.08rem 0 0.08rem 0.2rem;
        margin-top: 0.11rem;
        cursor: pointer;
        &:hover {
          background: #28a1fe;
        }
      }
    }
  }
}
.head-select {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 0.2rem;
  height: 0.2rem;
  border-radius: 50%;
  border: 0.02rem solid #a7d7ff;
  margin-left: 0.15rem;
  .icon {
    color: #a7d7ff;
    font-size: 0.16rem;
  }
}
.menu-btn {
  margin-top: 0.1rem;
  width: 100%;
}
.selected {
  background: #28a1fe !important;
}
.el-tooltip__trigger:focus {
  outline: none;
}
.disabled {
  color: gray;
  pointer-events: none;
  opacity: 0.6;
  cursor: not-allowed;
}

@media screen and (min-height: 1080px) {
  .sidebar .sidebar-bottom ul {
    // max-height: 4.5rem !important;
  }
}
// 1440x900
@media screen and (max-width: 1440px) {
  .sidebar .sidebar-bottom ul {
    // max-height: 5.7rem;
  }
}
// 1366x768
@media screen and (max-width: 1366px) {
  .sidebar .sidebar-bottom ul {
    // max-height: 4.1rem;
  }
}
// 1280x960
@media screen and (max-width: 1280px) {
  .sidebar .sidebar-bottom ul {
    // max-height: 54vh;
  }
}
</style>
<style>
.el-dropdown-menu {
  padding: 0rem !important;
}

.el-dropdown__popper.el-popper[data-popper-placement^="bottom"]
  .el-popper__arrow:before {
  background: rgba(13, 65, 112, 1) !important;
}
.el-popper.is-light,
.el-popper.is-light > .el-popper__arrow:before {
  border: none !important;
}
</style>
