<template>
  <div
    class="chat-main"
    :class="[
      chatStore.messages.length || route.path == '/editor' ? '' : 'chat-csh',
      chatMainEdit,
      route.path == '/editor' ? 'a' : '',
    ]"
  >
    <div v-if="fileList.length" class="file-list">
      <div v-for="(file, index) in fileList" :key="index" class="file-lis-li">
        <el-link :href="file.url" target="_blank">
          <el-icon><Document /></el-icon>{{ file.name }}
        </el-link>
        <el-button type="text" icon="Delete" @click="removeFile(index)">
        </el-button>
      </div>
    </div>
    <div
      class="chat-input"
      v-if="
        chatStore.selectedSideIndex !== 4 &&
        chatStore.selectedXl !== '断面污染成因智析' &&
        chatStore.selectedXl !== '帮我写作' &&
        chatStore.selectedXl !== '生成流程图' &&
        chatStore.selectedXl !== '碧水日历'
      "
    >
      <div
        class="input-box"
        :class="[chatStore.messages.length ? '' : 'input-box-csh']"
      >
        <textarea
          ref="textareaRef"
          v-model="message"
          class="input-box"
          placeholder="发送消息给我"
          @compositionstart="handleCompositionStart"
          @compositionend="handleCompositionEnd"
          @input="handleInput"
          @keyup.enter="sendMessage"
        ></textarea>
      </div>
    </div>

    <!-- <div class="editor" @click="enableEditing">
      <span data-slate-editor="true" @click="enableEditing" class="slate-input">
        帮我写作 我的职业是</span
      >
      <span
        class="placeholder"
        contenteditable="false"
        data-type="职业"
        @blur="disableEditing"
        @keydown.enter="disableEditing"
        >[输入职业]</span
      >
      <span class="slate-input" data-slate-editor="true">，帮我写一份关于</span>
      <span
        class="placeholder"
        contenteditable="false"
        data-type="目的"
        @blur="disableEditing"
        @keydown.enter="disableEditing"
        >[目的：项目进展总结]</span
      >
      <span class="slate-input" data-slate-editor="true"> 的总结汇报...</span>
    </div> -->

    <div
      class="editor"
      ref="editorRef"
      @click="enableEditing"
      @keydown="handleBackspace"
      @keydown.enter.prevent="sendMessage"
      v-if="
        (chatStore.selectedSideIndex == 4 ||
          chatStore.selectedXl == '断面污染成因智析' ||
          chatStore.selectedXl == '帮我写作' ||
          chatStore.selectedXl == '生成流程图' ||
          chatStore.selectedXl == '碧水日历') &&
        templateData.length
      "
      contenteditable="false"
    >
      <template v-for="(item, index) in templateData" :key="index">
        <span
          v-if="item.type === 'text'"
          class="slate-input"
          data-slate-editor="true"
        >
          {{ item.value }}
        </span>
        <span
          v-else-if="item.type === 'placeholder'"
          class="placeholder"
          :data-type="item.dataType"
          contenteditable="false"
          @blur="(e) => disableEditing(e, item)"
          @keydown.enter="(e) => disableEditing(e, item)"
        >
          {{ item.value }}
        </span>
      </template>
    </div>
    <div
      class="editor"
      ref="editorRef"
      @click="enableEditing"
      @keydown="handleBackspace"
      @keydown.enter.prevent="sendMessage"
      v-if="
        (chatStore.selectedSideIndex == 4 ||
          chatStore.selectedXl == '断面污染成因智析' ||
          chatStore.selectedXl == '帮我写作' ||
          chatStore.selectedXl == '生成流程图' ||
          chatStore.selectedXl == '碧水日历') &&
        !templateData.length
      "
      :contenteditable="templateData.length ? false : true"
    ></div>
    <div class="tool-box">
      <el-tooltip
        placement="top"
        :append-to-body="true"
        :visible-arrow="true"
        effect="dark"
        v-if="chatStore.selectedSideIndex !== 2"
      >
        <template #content>
          <span> {{ isSelected ? "关闭联网搜索" : "打开联网搜索" }} </span>
        </template>
        <!-- active-text="知识库" -->
        <div
          class="ds-button"
          :class="{ selected: isSelected }"
          role="button"
          tabindex="0"
          @click="toggle"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="10"
              cy="10"
              r="9"
              stroke="currentColor"
              stroke-width="1.8"
            />
            <path
              d="M10 1c1.657 0 3 4.03 3 9s-1.343 9-3 9M10 19c-1.657 0-3-4.03-3-9s1.343-9 3-9M1 10h18"
              stroke="currentColor"
              stroke-width="1.8"
            />
          </svg>
          <span style="font-size: 12px">联网搜索</span>
        </div>
      </el-tooltip>
      <div v-if="chatStore.selectedSideIndex !== 2">
        <el-tooltip
          placement="top"
          :append-to-body="true"
          :visible-arrow="true"
          effect="dark"
        >
          <template #content>
            <span>
              <strong>打开</strong> 使用大模型，
              <strong>关闭</strong> 使用非大模型
            </span>
          </template>
          <!-- active-text="知识库" -->
          <el-switch
            v-model="mxValue"
            size="small"
            @change="mxChange"
            active-text="是否直接回复"
            :class="mxValue ? 'mx-on' : 'mx-off'"
          />
        </el-tooltip>
      </div>
      <el-tooltip
        :content="'附件'"
        placement="top"
        :append-to-body="true"
        :visible-arrow="true"
        v-if="chatStore.selectedSideIndex == 0"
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
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,
          .pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation,
          .txt,text/plain,
          .xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,
          .xls,application/vnd.ms-excel,
          .csv,text/csv,
          .json,application/json,
          .xml,application/xml,
          .doc,application/msword,
          .htm,text/html,
          .md,text/markdown,
          image/jpeg, image/png, .jpg, .jpeg, .png,
          .pdf,application/pdf"
          :headers="{ Authorization: `Bearer ${token}` }"
        >
          <template #trigger>
            <div class="lj size"></div>
          </template>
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
        :content="chatStore.isLoading ? '停止' : '发送'"
        placement="top"
        :append-to-body="true"
        :visible-arrow="true"
      >
        <div
          class="send size"
          @click="sendMessage"
          :class="[chatStore.isLoading ? 'tz' : '']"
        ></div>
      </el-tooltip>
    </div>
    <div v-if="chatStore.showMentionBox" style="position: relative">
      <InputPop />
    </div>
  </div>
</template>
<script setup lang="ts">
import {
  ref,
  nextTick,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
} from "vue";
import { useChatStore, useUserStore } from "@/stores/chat";
import {
  renameConversation,
  fetchConversations,
  messages,
  setBaseURL,
  getApiBase,
  stop,
} from "@/api/chatApi";
import type { UploadInstance, UploadProps, UploadRawFile } from "element-plus";
import { genFileId, valueEquals } from "element-plus";
import { token } from "@/api/chatApi";
import { inject } from "vue";
import { onBeforeRouteUpdate, useRoute, useRouter } from "vue-router";
import InputPop from "@/components/pop/InputPop.vue";
import marked from "@/utils/marked";
import {
  convertThinkTagToDetails,
  countNodeTags,
  extractAndFormatNodes,
  extractFileUrl,
  renderAllMessages,
  renderContent,
} from "@/utils/gongshi";
import { getOption, renderCalendarCharts } from "@/utils/functionUtils";
import { use } from "echarts";
const chatMainEdit = inject("chat-main-edit", "");
const userStore = useUserStore();

const chatStore = useChatStore();
const message = ref("");
const responseText = ref(""); // 用于存储拼接的完整消息
const conversationId = ref("");
const upload = ref<UploadInstance>();
const fileList: any = ref([]);
const username: any = userStore.getUsername;
// const fileUrl: any = ref("http://172.31.97.35:9410/upload");
const fileUrl: any = ref(getApiBase(9410) + "/upload");
const activeFlag: any = ref("rb");
const templateData: any = ref([
  // { type: "text", value: "帮我生成一条关于 " },
  // { type: "placeholder", value: "[话题]", dataType: "" },
  // { type: "text", value: " 的朋友圈。" },
]);
const route = useRoute();
const router = useRouter();
const defaultPlaceholders = templateData.value
  .filter((item: any) => item.type === "placeholder")
  .map((item: any) => item.value);

const editorRef: any = ref<HTMLElement | null>(null);
const isCollectingFileNames: any = ref("");
const fileNamesBuffer: any = ref("");
const isComposing = ref(false);
const textareaRef: any = ref(null);
const zxText: any = ref({
  content: responseText.value,
  parts: [{ content: "" }],
});
const mxValue: any = ref(false);
const isTryagain: any = ref(false);
const isSelected = ref(false); // 是否选中联网搜索
const sideType: any = ref("qa");
onMounted(() => {
  if (editorRef.value) {
    editorRef.value.addEventListener("paste", handlePaste);
  }
});

onBeforeUnmount(() => {
  if (editorRef.value) {
    // editorRef.value.valueNaNpxoveEventListener("paste", handlePaste);
  }
});
watch(
  () => chatStore.tryagainQuery,
  (val) => {
    if (val) {
      console.log(val);
      fileList.value = [
        { name: val.inputs?.file_name, url: val.inputs?.file_url },
      ];
      isTryagain.value = true;
      let params: any = {
        inputs: val.inputs,
        query: val.query,
      };
      sendMessage(params);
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
    message.value = "";
    isSelected.value = false;
    mxValue.value = false;
  },
  { immediate: true }
);
watch(
  () => chatStore.selectedXl,
  async (val) => {
    if (val === "水环境质量分析报告") {
      templateData.value = [
        { type: "text", value: "生成重庆市" },
        { type: "placeholder", value: "[日期]", dataType: "" },
        { type: "text", value: "水环境" },
        { type: "placeholder", value: "[日报/月报]", dataType: "" },
      ];
    } else if (val == "断面污染成因智析") {
      templateData.value = [
        { type: "placeholder", value: "[断面名称]", dataType: "" },
        { type: "placeholder", value: "[某年某月/某年某月某日]", dataType: "" },
        { type: "text", value: "超标成因分析", dataType: "" },
      ];
    } else if (val == "帮我写作") {
      templateData.value = [
        { type: "text", value: "请帮我生成", dataType: "" },
        { type: "placeholder", value: "[类型]", dataType: "" },
        { type: "text", value: "的公文", dataType: "" },
      ];
    } else if (val == "生成流程图") {
      templateData.value = [
        { type: "text", value: "请帮我生成", dataType: "" },
        { type: "placeholder", value: "[类型]", dataType: "" },
        { type: "text", value: "的流程图", dataType: "" },
      ];
    } else if (val == "碧水日历") {
      templateData.value = [
        { type: "text", value: "请帮我生成", dataType: "" },
        { type: "placeholder", value: "[玉滩水库]", dataType: "" },
        { type: "text", value: "断面", dataType: "" },
        { type: "placeholder", value: "[年份]", dataType: "" },
        { type: "text", value: "年", dataType: "" },
        { type: "placeholder", value: "[月份]", dataType: "" },
        { type: "text", value: "月", dataType: "" },
        { type: "text", value: "-", dataType: "" },
        { type: "placeholder", value: "[年份]", dataType: "" },
        { type: "text", value: "年", dataType: "" },
        { type: "placeholder", value: "[月份]", dataType: "" },
        { type: "text", value: "月", dataType: "" },
        { type: "text", value: "的碧水日历图", dataType: "" },
      ];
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
const sendMessage = async (againParams?: any) => {
  setTimeout(() => {
    renderAllMessages();
  }, 0);
  if (chatStore.isLoading) {
    console.log(chatStore.historyList);
    stop(chatStore.task_id, username);
    chatStore.abortCurrentRequest();
    chatStore.isLoading = false;
    return;
  }
  if (
    (message.value.trim() === "" &&
      !fileList.value.length &&
      !isTryagain.value) ||
    chatStore.isLoading
  )
    return;
  // 先将用户消息加入 store
  if (isTryagain.value) {
    chatStore.addMessage("user", {
      text: againParams.query,
      inputs: {
        file_url: fileList.value[0]?.url || "",
        file_name: fileList.value[0]?.name || "",
      },
    });
  } else {
    chatStore.addMessage("user", {
      text: message.value,
      inputs: {
        file_url: fileList.value[0]?.url || "",
        file_name: fileList.value[0]?.name || "",
      },
    });
  }
  // 清空输入框
  const userMessage = message.value;
  const userFile = [...fileList.value];
  message.value = "";
  fileList.value = [];
  chatStore.isLoading = true;
  let response: any;
  let activeSettime: any = "";
  let params: any = {
    response_mode: "streaming",
    conversation_id: chatStore.conversationInfo.conversation_id || "",
    user: username,
    files: [],
  };
  if (isTryagain.value) {
    params.inputs = againParams.inputs;
    params.query = againParams.query;
  } else {
    params.inputs = {
      file_url: userFile[0]?.url || "",
      file_name: userFile[0]?.name || "",
      only_use_mode: mxValue.value == true ? "1" : "0",
      search_enabled: isSelected.value ? "1" : "0",
      getway: new URL(getApiBase(5666)).hostname,
    };
    params.query = userMessage;
    if (chatStore.selectedSideIndex == 0) {
      params.inputs.type = "qa";
    } else if (chatStore.selectedSideIndex == 1) {
      params.inputs.type = "aiwrite";
    } else if (chatStore.selectedSideIndex == 2) {
      params.inputs.type = "ai_air";
    }
  }
  // 中止上一次
  chatStore.abortCurrentRequest();
  // stop()
  // 创建新的 controller 用于本次请求
  const controller = chatStore.createAbortController();
  const signal = controller.signal;
  let url = `${getApiBase(5666)}/v1/chat-messages`;
  try {
    // 发送请求
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(params),
      signal,
    });

    // 检查 HTTP 状态码是否成功
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `请求失败，状态码：${response.status}`
      );
    }
    isTryagain.value = false;
    // 先插入一个 AI 消息占位
    chatStore.addMessage("bot", "");

    // 解析流式数据
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    responseText.value = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        chatStore.isLoading = false;
        if (chatStore.selectedXl !== "断面污染成因智析") {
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
          messages(chatStore.conversationInfo.conversation_id, username).then(
            (v) => {
              let messages: any = [];
              let messageCounter = 0; // 新增消息计数器
              v.forEach((j: any) => {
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
                // j.answer = j.answer.replace(/^<type>.*?<type>/, "");
                j.answer = j.answer.replace(/<type>.*?<type>/g, "");
                j.answer = j.answer.replace(
                  /<file_names>[\s\S]*?<\/file_names>/,
                  ""
                );
                j.answer = j.answer
                  .replace(/<error>[\s\S]*?<\/error>/, "")
                  .trim();
                j.answer = convertThinkTagToDetails(j.answer);
                const { nodes, cleanText } = extractAndFormatNodes(
                  j.answer || ""
                ); // 处理node节点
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
              chatStore.clearMessages();
              chatStore.setMessages(messages);
              renderAllMessages();
            }
          );
          if (
            (chatStore.selectedSideIndex == 4 ||
              chatStore.selectedXl == "帮我写作") &&
            route.path !== "/editor"
          ) {
            const href = extractFileUrl(
              marked.parse(
                chatStore.messages[chatStore.messages.length - 1].text
              )
            );
            if (href) {
              // 使用正则匹配文件后缀
              const fileExtensionMatch = href.match(/\.([a-z0-9]+)$/i);
              if (fileExtensionMatch) {
                const fileType = fileExtensionMatch[1].toLowerCase(); // 获取小写的文件类型
                if (["docx", "pdf"].includes(fileType)) {
                  router.push({
                    path: "/editor",
                    query: {
                      previewUrl: href,
                      fileType: fileType, // 添加文件类型参数
                    },
                  });
                }
              }
            }
          }
        }

        clearInterval(activeSettime);
        if (chatStore.selectedSideIndex == 4) {
          chatStore.activeIndex = -1;
        }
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
              handleTypeMessage(json);
            } else if (chatStore.selectedXl == "断面污染成因智析") {
              if (json.event == "message_end") {
                chatStore.isLoading = false;
                return;
              }
              if (json.answer) {
                responseText.value += json.answer;
              }
              chatStore.messages[chatStore.messages.length - 1].zxResponseText =
                { content: responseText.value, parts: [] };
              updateMessageParts(
                chatStore.messages[chatStore.messages.length - 1].zxResponseText
              );
            } else {
              if (json.task_id) chatStore.task_id = json.task_id;
              if (chatStore.isLoading && json.answer) {
                handleFileNameStream(json);
                handleErrorMessage(json);
                // 普通文本处理
                if (
                  !isCollectingFileNames.value &&
                  !json.answer.startsWith(
                    "<file_names>" && !json.answer.startsWith("<error>")
                  )
                ) {
                  responseText.value += convertThinkTagToDetails(json.answer);
                  const { nodes, cleanText } = extractAndFormatNodes(
                    responseText.value
                  ); // 处理node节点
                  const { cleanedText, calendarData, option } = getOption(
                    cleanText,
                    chatStore.messages.length - 1
                  ); // 处理日历echarts
                  // 更新到聊天窗口
                  chatStore.updateLastMessage({
                    type: "text",
                    text: cleanedText,
                    steps: nodes,
                    option,
                    calendarData,
                  });
                  const { output, messages } = chatStore;
                  renderContent(cleanedText, output[messages.length - 1]);
                  // console.log(responseText.value);
                  if (chatStore.selectedSideIndex == 4) {
                    chatStore.activeIndex = -1;
                  }
                }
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
            // console.error("解析 JSON 失败:", error);
            return;
            if (chatStore.selectedXl !== "断面污染成因智析") {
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
        }
      });

      // 确保 UI 及时更新
      await nextTick();
    }
  } catch (error) {
    // console.error("请求发生错误：", error);
    chatStore.isLoading = false;
    // chatStore.addMessage("bot", "发生错误：" + error.message);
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
  // const baseUrl = "http://172.31.97.35:9000/";
  const baseUrl = getApiBase(9000);
  const uniqueFiles = new Map(); // Map去重

  resources.forEach((resource: any) => {
    // const datasetId = resource.dataset_id;
    const datasetId = "f55fbd920f9011f0b09d0242c0a85006";
    let documentName: any = "";
    if (resource.name) {
      documentName = resource.name.replace(".md", ".pdf");
    } else {
      documentName = resource.document_name.replace(".md", ".pdf");
    }
    console.log(documentName);

    // 只保留文件名，去掉文件夹路径
    documentName = documentName.split("/").pop();
    const encodedName = encodeURIComponent(documentName);
    // const pdfUrl = `${baseUrl}${datasetId}/${documentName}`;
    const pdfUrl = `${baseUrl}/ai-knowledge/${documentName}`;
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
  // if (fileList.value.length == 2) {
  //   fileList.value[fileList.value.length - 1] = {
  //     name: file.name || "",
  //     upload_file_id: res.id || "",
  //     transfer_method: "local_file",
  //     type: "document",
  //     url: "",
  //   };
  // } else if (fileList.value.length <= 1) {
  //   fileList.value.push({
  //     name: file.name || "",
  //     upload_file_id: res.id || "",
  //     transfer_method: "local_file",
  //     type: "document",
  //     url: "",
  //   });
  // }
  fileList.value = [
    {
      name: file.name || "",
      upload_file_id: res.id || "",
      transfer_method: "local_file",
      type: "document",
      url: res.file_url,
    },
  ];
  console.log("fileList", fileList.value);
};
const removeFile = (index: any) => {
  fileList.value.splice(index, 1);
};
const searchTip = () => {};
/**
 * 点击时开启编辑
 */
const enableEditing = (e: Event) => {
  const target = e.target as HTMLElement;
  // 如果点击的是 placeholder 元素，清空文本并启用编辑
  if (target.classList.contains("placeholder")) {
    templateData.value.forEach((v: any) => {
      if (target.textContent == v.value) {
        target.textContent = "";
      }
    });
    // if (
    //   target.textContent == "[输入职业]" ||
    //   target.textContent == "[目的：项目进展总结]"
    // ) {
    //   target.textContent = ""; // 清空文本
    // }

    target.setAttribute("contenteditable", "true"); // 将当前点击区域变为可编辑
    target.focus(); // 使光标自动定位到该位置
  } else if (target.dataset.slateEditor) {
    target.setAttribute("contenteditable", "true"); // 将当前点击区域变为可编辑
    target.focus(); // 使光标自动定位到该位置
  }
};

/**
 * 失去焦点或按回车后，禁用编辑
 */
const disableEditing = (e: FocusEvent | KeyboardEvent, item: any) => {
  const target = e.target as HTMLElement;
  // 如果是回车键直接禁用编辑
  if (e instanceof KeyboardEvent && e.key === "Enter") {
    target.blur(); // 失去焦点
  } else {
    // 如果内容为空，恢复提示词
    if (!target.textContent?.trim()) {
      // console.log("内容为空");
      // if (target.dataset.type === "职业") {
      //   target.textContent = "[输入职业]";
      // } else if (target.dataset.type === "目的") {
      //   target.textContent = "[目的：项目进展总结]";
      // }
      target.textContent = item.value;
    }
    target.setAttribute("contenteditable", "false");
  }
};
const handleSend = () => {
  const text = extractEditorText(editorRef.value!, defaultPlaceholders);
  message.value = text;
  // console.log("最终文本：", text);
};
const extractEditorText = (
  editorEl: HTMLElement,
  defaultPlaceholders: any = []
) => {
  if (!editorEl) return "";

  const clone = editorEl.cloneNode(true) as HTMLElement;

  clone.querySelectorAll(".placeholder").forEach((el) => {
    const text = el.textContent?.trim();
    if (defaultPlaceholders.includes(text)) {
      elNaNpxove();
    }
  });

  return clone.textContent?.trim() || "";
};
const handleBackspace = (e: KeyboardEvent) => {
  if (e.key !== "Backspace") return;

  const selection = window.getSelection();
  if (!selection || !selection.anchorNode) return;

  const anchorNode = selection.anchorNode;
  const anchorOffset = selection.anchorOffset;
  const parent = anchorNode.parentElement;
  console.log("anchorNode", anchorNode);
  console.log("anchorOffset", anchorOffset);
  console.log("parent", parent);
  console.log("anchorNode.nodeType", anchorNode.nodeType);
  if (anchorOffset === 0 && parent) {
    const prevEl = parent.previousElementSibling;
    console.log("prevEl", prevEl);

    if (
      prevEl instanceof HTMLElement &&
      prevEl.classList.contains("placeholder")
    ) {
      e.preventDefault(); // 阻止默认删除
      prevEl.setAttribute("contenteditable", "true");
      console.log("包含");
      placeCaretAtEnd(prevEl);
    }
  }
};
// 工具函数：将光标移动到元素内容末尾
function placeCaretAtEnd(el: HTMLElement) {
  el.focus();
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false); // 光标放到末尾
  const sel = window.getSelection();
  if (sel) {
    selNaNpxoveAllRanges();
    sel.addRange(range);
  }
}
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
function handleCompositionStart() {
  isComposing.value = true;
}

function handleCompositionEnd(e) {
  isComposing.value = false;
  handleInput(e); // 结束输入法后再检查内容
}

function handleInput(e) {
  if (isComposing.value) return;

  const val = e.target.value;
  const cursor = e.target.selectionStart;
  if (val.startsWith("@") && cursor === 1) {
    chatStore.showMentionBox = "noTypeError";
    chatStore.isCShMention = true;
  } else {
    chatStore.showMentionBox = false;
  }
}
/**
 * 处理包含 <file_names> 标签的流式 JSON 数据
 * @param json - 包含 answer 字段的 JSON 对象
 */
function handleFileNameStream(json: any) {
  const answer = json.answer;

  // 1. 如果包含 <file_names> 开始标签，开始收集
  if (answer.includes("<file_names>")) {
    isCollectingFileNames.value = true;
    fileNamesBuffer.value = answer;
  }
  // 2. 如果正在收集中
  else if (isCollectingFileNames.value) {
    fileNamesBuffer.value += answer;
  }

  // 3. 如果包含 </file_names> 结束标签，收集完成
  if (isCollectingFileNames.value && answer.includes("</file_names>")) {
    isCollectingFileNames.value = false;

    const match = fileNamesBuffer.value.match(
      /<file_names>([\s\S]*?)<\/file_names>/
    );

    if (match && match[1]) {
      const unicodeText = match[1];
      try {
        const decoded = JSON.parse(`"${unicodeText}"`);
        const files = decoded
          .split(",")
          .filter((name: string) => name.trim() !== "");
        const fileList = files.map((name: string) => ({
          document_name: name.trim(),
        }));

        const pdfLinks = processRetrieverResources(fileList);

        if (pdfLinks.length > 0) {
          responseText.value += "\n\n**相关文件下载:**\n";
          pdfLinks.forEach((link: any) => {
            responseText.value += `<a href="${link.url}" target="_blank" download="${link.name}">${link.name}</a><br/>`;
          });
        }

        // 更新 markdown 消息
        const formattedAnswer = marked.parse(responseText.value);
        chatStore.updateLastMessage({
          type: "text",
          text: formattedAnswer,
        });
      } catch (e) {
        console.error("文件名解码失败:", e);
      } finally {
        // 清空 buffer
        fileNamesBuffer.value = "";
      }
    }
  }
}
// 方法：处理带 <type> 标签的 JSON 片段并更新聊天记录
function handleTypeMessage(json: any) {
  if (!json.answer.startsWith("<type>")) {
    responseText.value += json.answer || "";
  }
  let steps: any[] = [];
  if (json.answer.startsWith("<type>")) {
    const result = json.answer.replace(/^<type>(.*?)<type>$/, "$1").trim();

    if (result === "month") {
      steps = [
        { title: "本月特别关注情况", description: "" },
        { title: "地表水、饮用水、库区水华等水质情况", description: "" },
        { title: "水质情况附录表", description: "" },
        { title: "正在合成文档数据", description: "" },
      ];
      activeFlag.value = "yb";
    } else if (result === "day") {
      steps = [
        { title: "生成基本情况", description: "" },
        { title: "生成国控断面当日超标情况表", description: "" },
        { title: "生成国控断面当日需重点关注情况表", description: "" },
        { title: "生成国控断面各月及当年累计超Ⅲ类情况表", description: "" },
        { title: "生成国控断面当年累计临近超考核目标情况表", description: "" },
        { title: "生成市控断面当日超Ⅲ类情况表", description: "" },
        { title: "生成市控断面当日需重点关注情况表", description: "" },
        { title: "生成市控断面当年累计超Ⅲ类情况表", description: "" },
        { title: "正在合成文档数据", description: "" },
      ];
      activeFlag.value = "rb";
    }
  }

  const formattedAnswer = marked.parse(responseText.value);
  chatStore.updateLastMessage({
    type: "text",
    text: formattedAnswer,
    steps,
  });
}
function handleErrorMessage(json: any) {
  // 提取 error 内容
  const errorMatch = json.answer.match(/<error>([\s\S]*?)<\/error>/);
  if (errorMatch && errorMatch[1]) {
    const errorContent = errorMatch[1].trim();
    if (errorContent == "noTypeError") {
      chatStore.showMentionBox = "noTypeError"; //资源目录弹窗
      chatStore.isCShMention = false;
    } else if (errorContent == "dataError") {
      chatStore.isCShMention = false;
      chatStore.showMentionBox = "dataError"; //只弹出一段
    }
    console.log("捕获的错误内容：", errorContent);
    // 从 json.answer 中移除整个 <error>...</error> 段
    json.answer = json.answer.replace(/<error>[\s\S]*?<\/error>/, "").trim();
    chatStore.updateLastMessage({
      type: "text",
      text: json.answer,
    });
  }
}
const updateMessageParts = (message: any) => {
  const newParts: any = parseMessageContent(message.content);
  if (message.parts && message.parts.length > 0) {
    newParts.forEach((newPart: any, index: any) => {
      if (message.parts[index]) {
        if (newPart.type === "analysis") {
          newPart.isExpanded = message.parts[index].isExpanded;
          newPart.subParts.forEach((subPart: any, subIndex: any) => {
            if (
              subPart.type === "tools" &&
              message.parts[index].subParts?.[subIndex]?.type === "tools"
            ) {
              subPart.isExpanded =
                message.parts[index].subParts[subIndex].isExpanded;
            }
          });
        } else if (newPart.type === "tools") {
          newPart.isExpanded = message.parts[index].isExpanded;
        }
      }
    });
  }
  message.parts = newParts;
};
const parseMessageContent = (content: any) => {
  if (!content) return [];
  // 首先按analysis标签分割
  const parts = content.split(
    /(<analysis>[\s\S]*?<\/analysis>|<think>[\s\S]*?<\/think>)/
  );
  return parts
    .map((part: any) => {
      if (part.startsWith("<analysis>")) {
        // 对analysis内容进行进一步解析
        const analysisContent = part
          .replace("<analysis>", "")
          .replace("</analysis>", "");
        const subParts = analysisContent
          .split(/(<tools>[\s\S]*?<\/tools>)/)
          .map((subPart: any) => {
            if (subPart.startsWith("<tools>")) {
              // 解析name字段
              const nameMatch = subPart.match(/<name>(.*?)<\/name>/);
              const toolContent = subPart
                .replace(/<tools>/, "")
                .replace(/<\/tools>/, "")
                .replace(/<name>.*?<\/name>/, "");
              return {
                type: "tools",
                name: nameMatch ? nameMatch[1] : "工具调用数据",
                content: toolContent,
                isExpanded: true,
              };
            }
            return {
              type: "text",
              content: marked.parse(subPart),
            };
          })
          .filter((subPart: any) => subPart.content?.trim());
        // .filter((subPart) => marked.parse(subPart.content?.trim()));
        return {
          type: "analysis",
          content: analysisContent,
          subParts,
          isExpanded: true,
        };
      } else if (part.startsWith("<think>")) {
        // 处理think标签内容
        const thinkContent = part
          .replace("<think>", "")
          .replace("</think>", "");
        return {
          type: "analysis", // 复用analysis组件的样式和交互
          content: thinkContent,
          subParts: [
            {
              type: "text",
              content: marked.parse(thinkContent),
            },
          ],
          isExpanded: true,
          title: "深度思考", // 添加自定义标题
        };
      }
      return {
        type: "text",
        content: marked.parse(part),
      };
    })
    .filter((part: any) => part.content?.trim());
};
const mxChange = () => {};
function handlePaste(e: ClipboardEvent) {
  e.preventDefault();
  const text = e.clipboardData?.getData("text/plain");
  if (text) {
    document.execCommand("insertText", false, text);
  }
}
function toggle() {
  isSelected.value = !isSelected.value;
}
</script>
<style lang="scss" scoped>
.chat-main {
  position: absolute;
  // bottom: 0.15rem;
  bottom: 0%;
  width: 13.3rem;
  height: 1.27rem;
  background: url("@/assets/chat/dhdk.png") no-repeat center center;
  background-size: cover;
  // margin-left: 1.03rem;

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
      border-radius: 0.1rem;
      padding: 0.08rem 0.12rem;
      min-height: 0.36rem;
      max-height: 1rem;
      overflow: hidden;

      textarea {
        flex: 1;
        border: none;
        background: transparent;
        resize: none;
        outline: none;
        font-size: 0.16rem;
        line-height: 1.5;
        min-height: 0.36rem;
        max-height: 1rem;
        overflow-y: auto;
        color: white; // 让文字清晰可见
      }
    }
  }
  .tool-box {
    position: absolute;
    right: 0.3rem;
    bottom: 0.05rem;
    display: flex;
    gap: 0.08rem;
    .lj {
      background-image: url("@/assets/chat/lj-mr.png");
      margin-top: 3px;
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
      width: 22px !important;
      height: 22px !important;
      background-image: url("@/assets/chat/fs-mr.png");
      background-repeat: no-repeat;
      &:hover {
        background-image: url("@/assets/chat/fs-xz.png");
      }
      margin-top: 3px;
    }
    .tz {
      background-image: url("@/assets/chat/tingzi.png") !important;
    }
    .size {
      // width: .22rem;
      // height: .22rem;
      width: 22px;
      height: 22px;
      cursor: pointer;
    }
  }
  .file-list {
    // margin-top: .1rem;
    list-style: none;
    padding: 0;
    padding: 0 !important;
    display: flex;
    margin-right: 0.3rem;
    margin-left: 0.1rem;
  }
  .file-lis-li {
    display: flex;
    align-items: center;
    gap: 0.1rem;
    margin-bottom: 0rem !important;
    a {
      color: #fff !important;
    }
  }
  .file-list .el-icon-document {
    color: #409eff;
  }
}
.chat-csh {
  // width: 11.24rem;
  // height: 2.25rem;
  // bottom: 4.35rem;
  width: 11.24rem;
  height: 1.37rem;
  // bottom: 5.15rem;
  // bottom: 515px;
  bottom: 55% !important;
  background: url("@/assets/chat/dhdk2.png") no-repeat center center;
  background-size: 11.24rem 1.37rem;
}
.input-box-csh {
  max-height: 1rem !important;
  textarea {
    flex: 1;
    border: none;
    background: transparent;
    resize: none;
    outline: none;
    font-size: 0.16rem;
    line-height: 1.5;
    min-height: 1rem !important;
    max-height: 1rem !important;
    overflow-y: auto;
    color: white; // 让文字清晰可见
  }
}
.input-tip {
  background: #0d4170;
  color: #fff;
  z-index: 99999;
  position: absolute;
  bottom: 1.4rem;
  width: 100%;
  padding: 0.2rem;
  .input-tip-top {
    display: flex;
    justify-content: space-between;
    .search-input {
    }
    .search-button {
      font-weight: 500;
      font-size: 0.14rem;
      width: 0.8rem;
      height: 0.4rem;
      background: #28a1fe;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      img {
        width: 0.17rem;
        height: 0.17rem;
      }
    }
  }
  .tip-list {
    ul {
      li {
        cursor: pointer;
        display: flex;
        align-items: center;
        margin-top: 0.1rem;
        padding: 0.02rem 0;
        border: 0.01rem solid transparent;
        &:hover {
          background: rgba(19, 161, 255, 0.1);
          border: 0.01rem solid #338ff6;
        }
        .tip-icon {
          width: 0.08rem;
          height: 0.08rem;
          border-radius: 50%;
          background-color: #14d5ff;
        }
        .tip-text {
          margin-left: 0.08rem;
          font-weight: 500;
          font-size: 0.16rem;
        }
        .tip-sm {
          margin-left: 0.08rem;
          font-size: 0.12rem;
          color: #c0c4cb;
        }
      }
    }
  }
}
.editor {
  // border: .01rem solid #ccc;
  padding: 0.08rem;
  min-height: 1rem;
  border-radius: 0.06rem;
  overflow-y: auto;
  max-height: 98%;
  color: #fff;
  outline: none;
  font-size: 0.15rem;
  .placeholder {
    // background-color: #e6f0ff;
    color: #06f;
    padding: 0.02rem 0.04rem;
    border-radius: 0.04rem;
    cursor: pointer;
    user-select: none; // 禁止选中文本

    &:focus {
      outline: none; // 去掉输入时的蓝边
      background-color: #fff8dc; // 编辑时背景色变浅黄，更明显
    }
  }
  .slate-input {
    user-select: none; // 禁止选中文本
    outline: none; // 去掉输入时的蓝边
  }
}
$bg-color: rgb(2, 24, 48);
$hover-color: rgb(3, 32, 64);
$selected-text-color: $bg-color;
$selected-bg-color: #ffffff;
$selected-hover-color: #f2f4f6;

.ds-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  color: #fff;
  border-radius: 6px;
  font-size: 14px;
  border-radius: 50px;
  cursor: pointer;
  transition: background-color 0.3s ease, opacity 0.3s ease;
  user-select: none;
  border: 1px solid #1869a8;

  &:hover {
    background-color: $hover-color;
    opacity: 0.9;
  }

  svg {
    vertical-align: middle;
  }

  &.selected {
    background-color: $selected-bg-color;
    color: $selected-text-color;
    border: 1px solid $bg-color;

    &:hover {
      background-color: $selected-hover-color;
    }
  }
}

:deep(.el-input__inner) {
  background: transparent !important;
  color: #fff !important;
  caret-color: #fff !important;
}

:deep(.el-form-item__content) {
  margin-left: 0rem !important;
}

:deep(.el-input__wrapper) {
  background: rgba(40, 161, 254, 0.2) !important;
  box-shadow: none;
}
/* ? 激活状态时（active-text） */
::v-deep(.mx-on .el-switch__label.is-active) {
  // color: rgba(176, 185, 190, 1);
}

/* ? 非激活状态时（inactive-text） */
::v-deep(.mx-off .el-switch__label:not(.is-active)) {
  color: gray;
}
::v-deep(.el-switch__label:not(.is-active)) {
  color: gray;
}
::v-deep(.mx-off.el-switch.is-disabled) .el-switch__label--left {
  color: #ffcc00; /* 自定义颜色 */
  span {
    // font-size: 0.12rem !important;
  }
}
// 1440x900
@media screen and (max-width: 1440px) {
  .chat-csh {
  }
  .chat-main {
    // bottom: 0.75rem;
  }
  .a {
    bottom: 6% !important;
  }
}
// 1366x768
@media screen and (max-width: 1366px) {
  .chat-csh {
  }
  .chat-main {
    // bottom: 10px;
  }
  .a {
    bottom: 1% !important;
  }
}
// 1280x960
@media screen and (max-width: 1280px) {
  .chat-csh {
  }
  .chat-main {
    // bottom: 2.15rem;
  }
  .a {
    bottom: 12% !important;
  }
}
</style>
