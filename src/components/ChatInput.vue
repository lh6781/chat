<template>
  <div class="chat-main">
    <div v-if="fileList.length" class="file-list">
      <div v-for="(file, index) in fileList" :key="index" class="file-lis-li">
        <el-link :href="file.url" target="_blank">
          <el-icon><Document /></el-icon>{{ file.name }}
        </el-link>
        <el-button type="text" icon="Delete" @click="removeFile(index)">
        </el-button>
      </div>
    </div>
    <div class="chat-input">
      <div class="input-box">
        <textarea
          ref="textareaRef"
          v-model="message"
          @input=""
          placeholder="输入问题..."
          @keydown.enter.prevent="sendMessage"
        ></textarea>
      </div>
    </div>
    <div class="tool-box">
      <el-tooltip
        :content="'附件'"
        placement="top"
        :append-to-body="true"
        :visible-arrow="true"
      >
        <!-- <div class="lj size"></div> -->
        <el-upload
          ref="upload"
          class="upload-demo"
          :action="fileUrl"
          :limit="2"
          :on-success="handleSuccess"
          :show-file-list="false"
          :on-exceed="handleExceed"
          accept=".docx,.pptx,.txt,.xlsx,.xls,.csv,.json,.xml,.doc,.htm,.md"
          :headers="{
            Authorization: `Bearer ${token}`,
          }"
        >
          <template #trigger> <div class="lj size"></div> </template>>
        </el-upload>
      </el-tooltip>
      <!-- <el-tooltip
        :content="'图片'"
        placement="top"
        :append-to-body="true"
        :visible-arrow="true"
      >
        <div class="tp size"></div>
      </el-tooltip> -->
      <!-- <el-tooltip
        :content="'剪切'"
        placement="top"
        :append-to-body="true"
        :visible-arrow="true"
      >
        <div class="jq size"></div>
      </el-tooltip>
      <el-tooltip
        :content="'语音'"
        placement="top"
        :append-to-body="true"
        :visible-arrow="true"
      >
        <div class="yu size"></div>
      </el-tooltip> -->

      <el-tooltip
        :content="'发送'"
        placement="top"
        :append-to-body="true"
        :visible-arrow="true"
      >
        <div class="send size" @click="sendMessage"></div>
      </el-tooltip>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, nextTick, computed, watch } from "vue";
import { useChatStore, useUserStore } from "@/stores/chat";
import {
  renameConversation,
  fetchConversations,
  messages,
} from "@/api/chatApi";
import type { UploadInstance, UploadProps, UploadRawFile } from "element-plus";
import { genFileId } from "element-plus";
import { token } from "@/api/chatApi";
import { getToken } from "@/utils/auth";
const userStore = useUserStore();

const chatStore = useChatStore();
const message = ref("");
const responseText = ref(""); // 用于存储拼接的完整消息
const conversationId = ref("");
const upload = ref<UploadInstance>();
const fileList: any = ref([]);
const username: any = userStore.getUsername;
const fileUrl: any = ref("http://10.119.249.226:9410/upload");
watch(
  () => chatStore.tryagainQuery,
  (val) => {
    if (val) {
      message.value = val;
      sendMessage();
    }
  }
);
watch(
  () => chatStore.triggerNewChat,
  (val) => {
    if (val) {
      message.value = "";
      fileList.value = [];
      setTimeout(() => {
        chatStore.triggerNewChat = false;
      }, 0);
    }
  }
);
watch(
  () => chatStore.selectedSideIndex,
  (val) => {
    if (val == 1) {
      fileUrl.value = "http://10.119.249.226/v1/files/upload";
    } else {
      fileUrl.value = "http://10.119.249.226:9410/upload";
    }
  }
);
// console.log("console", marked);
marked.setOptions({
  gfm: true,
  breaks: true,
  sanitize: false,
});

// 发送消息
const sendMessage = async () => {
  if (message.value.trim() === "" && !fileList.value.length) return;
  // 先将用户消息加入 store
  chatStore.addMessage("user", message.value);

  // 清空输入框
  const userMessage = message.value;
  const userFile = [...fileList.value];
  message.value = "";
  fileList.value = [];
  chatStore.isLoading = true;
  let response: any;
  const activeSettime: any = setInterval(() => {
    if (chatStore.activeIndex < 8) {
      chatStore.activeIndex++;
    }
  }, 1000);
  let params: any = {
    inputs: {
      file_url: userFile[0]?.url || "",
      file_name: userFile[0]?.name || "",
    },
    query: userMessage,
    response_mode: "streaming",
    conversation_id: chatStore.conversationInfo.conversation_id || "",
    user: username,
    files: [],
  };
  if (chatStore.selectedSideIndex == 1) {
    params.inputs = {};
    params.files = userFile;
  }
  try {
    // 发送请求
    response = await fetch("http://10.119.249.226/v1/chat-messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(params),
    });

    // 检查 HTTP 状态码是否成功
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `请求失败，状态码：${response.status}`
      );
    }

    // 先插入一个 AI 消息占位
    chatStore.addMessage("bot", "");

    // 解析流式数据
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    responseText.value = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        if (!chatStore.conversationInfo.conversation_id) {
          handleRename().then(() => {
            fetchConversations(username).then((v) => {
              chatStore.setHistoryList(v);
            });
          });
          chatStore.setConversationInfo({
            conversation_id: conversationId.value,
          });
        }
        chatStore.isLoading = false;
        messages(chatStore.conversationInfo.conversation_id, username).then(
          (v) => {
            let messages: any = [];
            v.forEach((j: any) => {
              if (j.retriever_resources) {
                const pdfLinks = processRetrieverResources(
                  j.retriever_resources
                );
                if (pdfLinks.length > 0) {
                  j.answer += "\n\n**相关文件下载:**\n";
                  pdfLinks.forEach((link: any) => {
                    j.answer += `<a href="${link.url}" target="_blank" download="${link.name}">${link.name}</a><br/>`;
                  });
                }
              }
              messages.push({
                ...j,
                role: "user",
                text: marked.parse(j.query),
              });
              messages.push({
                ...j,
                role: "bot",
                text: marked.parse(j.answer),
              });
            });
            chatStore.clearMessages();
            chatStore.setMessages(messages);
          }
        );
        clearInterval(activeSettime);
        chatStore.activeIndex = -1;
        chatStore.tryagainQuery = "";
        break; // 读取完成，退出循环
      }

      const chunk = decoder.decode(value, { stream: true });

      // 处理每一行 `data: {...}` 格式的数据

      chunk.split("\n").forEach((line) => {
        if (line.startsWith("data: ")) {
          try {
            const json = JSON.parse(line.replace("data: ", ""));

            if (chatStore.selectedSideIndex == 4 && chatStore.isLoading) {
              responseText.value += json.answer || "";
              const formattedAnswer = marked.parse(responseText.value);
              // chatStore.updateLastMessage(formattedAnswer);
              chatStore.updateLastMessage({
                type: "text",
                text: formattedAnswer,
                steps: [
                  { title: "生成基本情况", description: "" },
                  { title: "生成国控断面当日超标情况表", description: "" },
                  {
                    title: "生成国控断面当日需重点关注情况表",
                    description: "",
                  },
                  {
                    title: "生成国控断面各月及当年累计超Ⅲ类情况表",
                    description: "",
                  },
                  {
                    title: "生成国控断面当年累计临近超考核目标情况表",
                    description: "",
                  },
                  { title: "生成市控断面当日超Ⅲ类情况表", description: "" },
                  {
                    title: "生成市控断面当日需重点关注情况表",
                    description: "",
                  },
                  {
                    title: "生成市控断面当年累计超Ⅲ类情况表",
                    description: "",
                  },
                  {
                    title: "正在合成文档数据",
                    description: "",
                  },
                ],
              });
              if (json.answer) {
                chatStore.activeIndex = 9;
              }
            } else {
              if (json.answer && chatStore.isLoading) {
                responseText.value += json.answer;
                const formattedAnswer = marked.parse(responseText.value);
                // chatStore.updateLastMessage(formattedAnswer);
                chatStore.updateLastMessage({
                  type: "text",
                  text: formattedAnswer,
                });
                chatStore.activeIndex = -1;
              }
            }
            conversationId.value = json.conversation_id;
            if (
              json.event == "message_end" &&
              json.metadata.retriever_resources &&
              chatStore.isLoading
            ) {
              // 处理拼接 PDF 链接
              const pdfLinks = processRetrieverResources(
                json.metadata.retriever_resources
              );
              // 将 PDF 链接追加到回复
              if (pdfLinks.length > 0) {
                responseText.value += "\n\n**相关文件下载:**\n";
                pdfLinks.forEach((link: any) => {
                  // responseText.value += `\n[${link.name}](${link.url})\n`;
                  responseText.value += `<a href="${link.url}" target="_blank" download="${link.name}">${link.name}</a><br/>`;
                });
              }
              // 解析 Markdown
              // const formattedAnswer = marked.parse(responseText.value);
              // chatStore.updateLastMessage(formattedAnswer);
              const formattedAnswer = marked.parse(responseText.value);
              chatStore.updateLastMessage({
                type: "text",
                text: formattedAnswer,
              });
            }
          } catch (error) {
            console.error("解析 JSON 失败:", error);
            handleRename().then(() => {
              fetchConversations(username).then((v) => {
                chatStore.setHistoryList(v);
              });
            });
            chatStore.setConversationInfo({
              conversation_id: conversationId.value,
            });
          }
        }
      });

      // 确保 UI 及时更新
      await nextTick();
    }
  } catch (error) {
    console.error("请求发生错误：", error);
    chatStore.isLoading = false;
    chatStore.addMessage("bot", "发生错误：" + error.message);
  }
};
// 生成会话标题
const handleRename = async () => {
  try {
    const response = await renameConversation(
      conversationId.value,
      username,
      "",
      true
    );
    console.log("Rename Success:", response);
  } catch (error) {
    console.error("Rename Failed:", error);
  }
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
const handleExceed: UploadProps["onExceed"] = (files) => {
  console.log("files", files);
  upload.value!.clearFiles();
  const file = files[0] as UploadRawFile;
  file.uid = genFileId();
  upload.value!.handleStart(file);
  submitUpload();
};

const submitUpload = () => {
  upload.value!.submit();
};
const handleSuccess = (res: any, file: any) => {
  console.log("res", res, file);
  if (chatStore.selectedSideIndex == 1) {
    if (fileList.value.length == 2) {
      fileList.value[fileList.value.length - 1] = {
        name: file.name || "",
        upload_file_id: res.id || "",
        transfer_method: "local_file",
        type: "document",
        url: "",
      };
    } else if (fileList.value.length <= 1) {
      fileList.value.push({
        name: file.name || "",
        upload_file_id: res.id || "",
        transfer_method: "local_file",
        type: "document",
        url: "",
      });
    }
  } else {
    fileList.value = [
      {
        name: file.name || "",
        url: res.file_url || "#",
      },
    ];
  }
  console.log("fileList", fileList.value);
};
const removeFile = (index: any) => {
  fileList.value.splice(index, 1);
};
</script>
<style lang="scss" scoped>
.chat-main {
  position: fixed;
  bottom: 15px;
  width: 1330px;
  height: 127px;
  background: url("@/assets/chat/dhdk.png") no-repeat center center;
  background-size: cover;
  margin-left: 103px;

  .chat-input {
    display: flex;
    align-items: center;
    width: 100%;
    position: relative;

    .input-box {
      flex: 1;
      display: flex;
      align-items: center;
      background: transparent;
      border-radius: 10px;
      padding: 8px 12px;
      min-height: 36px;
      max-height: 100px;
      overflow: hidden;

      textarea {
        flex: 1;
        border: none;
        background: transparent;
        resize: none;
        outline: none;
        font-size: 16px;
        line-height: 1.5;
        min-height: 36px;
        max-height: 100px;
        overflow-y: auto;
        color: white; // 让文字清晰可见
      }
    }
  }
  .tool-box {
    position: absolute;
    right: 30px;
    bottom: 5px;
    display: flex;
    gap: 8px;
    .lj {
      background-image: url("@/assets/chat/lj-mr.png");
      &:hover {
        background-image: url("@/assets/chat/lj-xz.png");
      }
    }
    .tp {
      background-image: url("@/assets/chat/tp-mr.png");
      &:hover {
        background-image: url("@/assets/chat/tp-xz.png");
      }
    }
    .jq {
      background-image: url("@/assets/chat/jq-mr.png");
      &:hover {
        background-image: url("@/assets/chat/jq-xz.png");
      }
    }
    .yu {
      background-image: url("@/assets/chat/yy-mr.png");
      &:hover {
        background-image: url("@/assets/chat/yy-xz.png");
      }
    }
    .send {
      width: 20px !important;
      height: 20px !important;
      background-image: url("@/assets/chat/fs-mr.png");
      &:hover {
        background-image: url("@/assets/chat/fs-xz.png");
      }
    }
    .size {
      width: 22px;
      height: 22px;
      cursor: pointer;
    }
  }
  .file-list {
    // margin-top: 10px;
    list-style: none;
    padding: 0;
    padding: 0 !important;
    display: flex;
    margin-right: 30px;
    margin-left: 10px;
  }
  .file-lis-li {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 0px !important;
    a {
      color: #fff !important;
    }
  }
  .file-list .el-icon-document {
    color: #409eff;
  }
}
</style>
