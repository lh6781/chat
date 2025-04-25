<template>
  <div class="sidebar">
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
            <el-dropdown-item @click="alterPassword">修改密码</el-dropdown-item>
            <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    <div class="sidebar-center">
      <div class="new-chat" @click="newChat">
        <span>+新对话</span>
      </div>
      <ul>
        <li
          v-for="(item, index) in jcList"
          :key="index"
          @click="jczd(item, index)"
          :class="selectedIndex === index ? 'selected' : ''"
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
    <div class="sidebar-bottom">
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

      <ul>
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
import { useRouter } from "vue-router";
import { ref } from "vue";
import { useChatStore, useUserStore } from "@/stores/chat";
import { fetchConversations, messages, setBaseURL } from "@/api/chatApi";
import zd from "../assets/chat/zd.png";
import zk from "../assets/chat/zk.png";
import zc from "../assets/chat/zc.png";
import zp from "../assets/chat/zp.png";
import fxzc from "../assets/chat/fxzc.png";
import { removeToken } from "@/utils/auth";
import { ElMessage } from "element-plus";

const chatStore = useChatStore();
const router = useRouter();
const menus = [{ name: "AI 监测聊天", path: "/chat" }];
const jcList = ref([
  { img: zd, label: "监测问题智答" },
  { img: zk, label: "监测试题智考" },
  { img: zc, label: "监测数据智查" },
  { img: zp, label: "监测能力智判" },
  { img: fxzc, label: "分析报告智成" },
]);
const isFold: any = ref(false);
const selectedIndex: any = ref(2);
const userStore = useUserStore();
const username: any = userStore.getUsername;
const selectedLsIndex: any = ref(-1);
const getConversations = () => {
  fetchConversations(username).then((v) => {
    chatStore.setHistoryList(v);
  });
};
const getMessages = (item: any, index: any) => {
  selectedLsIndex.value = index;
  messages(item.id, username).then((v) => {
    let messages: any = [];
    v.forEach((j: any) => {
      if (j.retriever_resources) {
        const pdfLinks = processRetrieverResources(j.retriever_resources);
        if (pdfLinks.length > 0) {
          j.answer += "\n\n**相关文件下载:**\n";
          pdfLinks.forEach((link: any) => {
            j.answer += `<a href="${link.url}" target="_blank" download="${link.name}">${link.name}</a><br/>`;
          });
        }
      }
      messages.push({ ...j, role: "user", text: marked.parse(j.query) });
      messages.push({ ...j, role: "bot", text: marked.parse(j.answer) });
    });

    chatStore.clearMessages();
    chatStore.setMessages(messages);
    chatStore.setConversationInfo({ conversation_id: item.id });
    chatStore.isLoading = false;
    chatStore.triggerNewChat = true;
  });
};
const newChat = () => {
  chatStore.clearMessages();
  chatStore.setConversationInfo({});
  chatStore.isLoading = false;
  chatStore.triggerNewChat = true;
  setBaseURL("app-XsTIdG1UEb0EQXsXqHgATvki");
  getConversations();
  selectedIndex.value = 2;
  selectedLsIndex.value = "";
};
const processRetrieverResources = (resources: any) => {
  const baseUrl = "http://10.119.249.226:9000/";
  const uniqueFiles = new Map(); // Map去重
  resources.forEach((resource: any) => {
    // const datasetId = resource.dataset_id;
    const datasetId = "f55fbd920f9011f0b09d0242c0a85006";
    let documentName = resource.document_name.replace(".md", ".pdf");
    // 只保留文件名，去掉文件夹路径
    documentName = documentName.split("/").pop();
    const encodedName = encodeURIComponent(documentName);
    const pdfUrl = `${baseUrl}${datasetId}/${encodedName}`;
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
  if (index == 0) {
    setBaseURL("app-mObcbTWR9Iq6OdHIa2hUXlH1");
  } else if (index == 4) {
    setBaseURL("app-Lz8sjWN8vjBNZw9hgokPg9vl");
  } else if (index == 2) {
    setBaseURL("app-XsTIdG1UEb0EQXsXqHgATvki");
  } else if (index == 1) {
    setBaseURL("app-pbVFhohxfQlcPjVyrt0PSIMU");
  }

  getConversations();
  chatStore.addMessage(
    "bot",
    "欢迎使用智答功能。小测将为你提供生态环境标准及技术指南的检索服务。"
  );
  selectedIndex.value = index;
};
const handleLogout = () => {
  removeToken();
  removeToken("userInfo");
  selectedIndex.value = 2;
  ElMessage.success("退出成功");
  router.push("/login");
};
const alterPassword = () => {
  userStore.isAlter = true;
  router.push("/login");
};
getConversations();
</script>
<style lang="scss" scoped>
.sidebar {
  color: white;
  width: 375px;
  display: flex;
  flex-direction: column;
  background: url("@/assets/chat/silder-dk.png") no-repeat;
  // margin: 12px 0px 0px 12px;
  .sidebar-header {
    background: url("@/assets/chat/dkx.png");
    background-repeat: no-repeat;
    background-position: bottom center; /* 让图片在底部居中 */
    background-size: contain; /* 让图片适应 div 的宽度 */
    display: flex;
    align-items: center;
    padding: 20px 0px 0px 36px;
    font-weight: 500;
    font-size: 20px;
    color: #ffffff;
    text-shadow: 0px 2px 6px #2977d4;
    .tx {
      width: 44px;
      height: 62px;
      img {
        width: 100%;
        height: 100%;
      }
    }
    .user-name {
      margin-left: 9px;
      font-size: 20px;
    }
  }
  .sidebar-center {
    padding: 0 40px 0 42px;
    border-bottom: 1px solid rgba(24, 105, 168, 0.52);
    padding-bottom: 60px;
    .new-chat {
      display: flex;
      justify-content: center;
      padding: 8px 0;
      background: #28a1fe;
      border-radius: 10px 10px 10px 10px;
      margin-top: 46px;
      margin-bottom: 46px;
      cursor: pointer;
    }
    ul {
      li {
        padding: 8px 0px 8px 12px;
        background: #0d4170;
        border-radius: 10px;
        margin-top: 16px;
        cursor: pointer;
        &:hover {
          background: #28a1fe;
        }

        .jc {
          display: flex;

          .jc-img {
          }

          .jc-text {
            margin-left: 4px;
          }
        }
      }
    }
  }
  .sidebar-bottom {
    padding: 35px 40px 0 42px;
    // height: 551px;
    .history {
      display: flex;
      justify-content: space-between;
      .history-left {
        display: flex;
        align-items: center;
        .history-img {
        }
        .font {
          margin-left: 6px;
          font-weight: 500;
          font-size: 18px;
        }
      }
    }
    ul {
      max-height: 480px;
      overflow-y: auto;
      // min-height: 480px;
      // height: 469px;
      li {
        padding: 8px 0 8px 20px;
        margin-top: 11px;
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
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid #a7d7ff;
  margin-left: 15px;
  .icon {
    color: #a7d7ff;
    font-size: 16px;
  }
}
.menu-btn {
  margin-top: 10px;
  width: 100%;
}
.selected {
  background: #28a1fe !important;
}
.el-tooltip__trigger:focus {
  outline: none;
}
@media screen and (max-height: 1070px) {
  .sidebar .sidebar-bottom ul {
    max-height: 330px;
  }
}
</style>
