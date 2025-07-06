<template>
  <div class="chat-window" :class="chatWindowEdit">
    <div class="bkg" :class="chatTopEdit"></div>
    <div
      class="main-container1 markhtml"
      ref="container"
      :class="[
        chatStore.messages.length ? '' : 'widthcon',
        mainContainer1Edit,
        route.path == '/editor' ? 'a' : '',
      ]"
      @scroll="handleScroll"
    >
      <div
        v-for="(msg, index) in messages"
        :key="index"
        :class="['chat-message', msg.role]"
      >
        <div class="text">
          <!-- 用户上传的文件链接 -->
          <div
            v-if="msg.role === 'user' && msg.inputs?.file_url"
            class="file-lis-li"
          >
            <el-link :href="msg.inputs?.file_url">
              <el-icon><Document /></el-icon>
              {{ msg.inputs?.file_name }}
            </el-link>
          </div>
          <!-- AI 回复中插入组件 -->
          <el-steps
            direction="vertical"
            :active="
              chatStore.selectedSideIndex == 4
                ? chatStore.activeIndex
                : msg.activeIndex
            "
            finish-status="success"
            :space="45"
            v-if="msg.steps?.length"
            style="font-size: 0.15rem"
          >
            <el-step
              v-for="(step, i) in msg.steps"
              :key="i"
              :title="step.title"
              :description="step.description"
            />
          </el-steps>
          <!-- AI 或用户文本内容 -->
          <div
            v-if="
              chatStore.selectedXl == '断面污染成因智析' && msg.zxResponseText
            "
          >
            <div class="wrapper-main markhtml">
              <template v-for="(part, partIndex) in msg.zxResponseText.parts">
                <!-- 深度分析组件 -->
                <div
                  v-if="part.type === 'analysis'"
                  class="my-[8px] border border-[#e5e7eb] rounded-[8px] overflow-hidden"
                >
                  <div
                    @click="part.isExpanded = !part.isExpanded"
                    class="flex justify-between items-center px-[12px] py-[8px] bg-[#f3f4f6] cursor-pointer hover:bg-[#e5e7eb] transition-colors"
                  >
                    <span class="text-[#374151] font-medium">深度分析</span>
                    <svg
                      :class="[
                        'w-[20px] h-[20px] transition-transform',
                        part.isExpanded ? 'rotate-180' : '',
                      ]"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                  <div v-show="part.isExpanded" class="px-[12px] py-[8px]">
                    <template v-for="(subPart, subIndex) in part.subParts">
                      <!-- 工具调用数据 -->
                      <div
                        v-if="subPart.type === 'tools'"
                        class="my-[8px] border border-[#bfdbfe] rounded-[8px] overflow-hidden"
                      >
                        <div
                          @click="subPart.isExpanded = !subPart.isExpanded"
                          class="flex justify-between items-center px-[12px] py-[8px] bg-[#dbeafe] cursor-pointer hover:bg-[#bfdbfe] transition-colors"
                        >
                          <span class="text-[#1d4ed8] font-medium">{{
                            subPart.name || "工具调用数据"
                          }}</span>
                          <svg
                            :class="[
                              'w-[20px] h-[20px] transition-transform',
                              subPart.isExpanded ? 'rotate-180' : '',
                            ]"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              stroke-width="2"
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </div>
                        <div
                          v-show="subPart.isExpanded"
                          class="px-[12px] py-[8px] text-[14px] font-mono whitespace-pre-wrap"
                        >
                          {{ subPart.content }}
                        </div>
                      </div>
                      <!-- 普通文本 -->
                      <div
                        v-else
                        class="prose prose-sm"
                        v-html="subPart.content"
                      ></div>
                    </template>
                  </div>
                </div>

                <!-- 工具调用数据（非分析部分） -->
                <div
                  v-else-if="part.type === 'tools'"
                  class="my-[8px] bg-[#eff6ff] border border-[#bfdbfe] rounded-[8px] overflow-hidden"
                >
                  <div
                    @click="part.isExpanded = !part.isExpanded"
                    class="flex justify-between items-center px-[12px] py-[8px] bg-[#dbeafe] cursor-pointer hover:bg-[#bfdbfe] transition-colors"
                  >
                    <span class="text-[#1d4ed8] font-medium">{{
                      part.name || "工具调用数据"
                    }}</span>
                    <svg
                      :class="[
                        'w-[20px] h-[20px] transition-transform',
                        part.isExpanded ? 'rotate-180' : '',
                      ]"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                  <div
                    v-show="part.isExpanded"
                    class="px-[12px] py-[8px] text-[14px] font-mono whitespace-pre-wrap"
                  >
                    {{ part.content }}
                  </div>
                </div>

                <!-- 普通文本 -->
                <div v-else class="prose prose-sm" v-html="part.content"></div>
              </template>
            </div>
          </div>
          <!-- <div v-else v-html="marked.parse(msg.text)" @click="handleDocxClick" ref="output"></div> -->
          <div v-else ref="output" @click="handleDocxClick"></div>
        </div>

        <!-- 加载中动画 -->
        <div
          v-if="
            msg.role === 'bot' &&
            chatStore.isLoading &&
            chatStore.messages.length - 1 === index
          "
          class="loading"
        >
          <span>.</span><span>.</span><span>.</span>
          <!-- {{  chatStore.isLoading}}{{   msg.role}}{{chatStore.messages.length - 1 === index }} -->
        </div>

        <!-- 工具按钮：复制/重试 -->
        <div class="tool-box" v-if="msg.role === 'bot'">
          <el-tooltip
            content="复制"
            placement="top"
            :append-to-body="true"
            :visible-arrow="true"
          >
            <div class="tool-main" @click="copyResponse(msg.text)">
              <div class="fz size"></div>
              <div class="fz12">复制</div>
            </div>
          </el-tooltip>

          <el-tooltip
            content="重试"
            placement="top"
            :append-to-body="true"
            :visible-arrow="true"
          >
            <div class="tool-main" @click="tryAgain(msg)">
              <div class="cs size"></div>
              <div class="fz12">重试</div>
            </div>
          </el-tooltip>
          <el-tooltip
            content="反馈"
            placement="top"
            :append-to-body="true"
            :visible-arrow="true"
          >
            <div class="tool-main" @click="showFk(msg)">
              <div class="cp size"></div>
              <div class="fz12">反馈</div>
            </div>
          </el-tooltip>
        </div>
      </div>
    </div>
    <!-- <div
      class="wt-tip"
      v-if="
        !chatStore.messages.length &&
        chatStore.selectedSideIndex == 2 &&
        route.path !== '/editor'
      "
    >
      <ul>
        <li
          v-for="(item, index) in zcList"
          @click="handleZcClick(index, item)"
          :class="[
            chatStore.selectedXl == item.title ? 'selected' : '',
            index == 1 ? 'disabled' : '',
          ]"
        >
          <div style="display: flex">
            <div class="zc-icon">
              <img :src="item.img" alt="" />
            </div>
            <div class="zc-title">{{ item.title }}</div>
          </div>
          <div class="zc-sm">{{ item.sm }}</div>
        </li>
      </ul>
    </div>
    <div
      class="wt-tip"
      v-if="
        !chatStore.messages.length &&
        chatStore.selectedSideIndex == 4 &&
        route.path !== '/editor'
      "
    >
      <ul>
        <li
          v-for="(item, index) in czList"
          @click="handleZcClick(index, item)"
          :class="[chatStore.selectedXl == item.title ? 'selected' : '']"
        >
          <div style="display: flex">
            <div class="zc-icon">
              <img :src="item.img" alt="" />
            </div>
            <div class="zc-title" v-html="item.title"></div>
          </div>
          <div class="zc-sm" v-html="item.sm"></div>
        </li>
      </ul>
    </div>
    <div
      class="wt-tip"
      v-if="
        !chatStore.messages.length &&
        chatStore.selectedSideIndex == 0 &&
        route.path !== '/editor'
      "
    >
      <ul>
        <li
          v-for="(item, index) in zdList"
          @click="handleZcClick(index, item)"
          :class="[chatStore.selectedXl == item.title ? 'selected' : '']"
        >
          <div style="display: flex">
            <div class="zc-icon">
              <img :src="item.img" alt="" />
            </div>
            <div class="zc-title">{{ item.title }}</div>
          </div>
          <div class="zc-sm">{{ item.sm }}</div>
        </li>
      </ul>
    </div> -->
    <FkPop :msg="selectedFkMsg"></FkPop>
  </div>
</template>
<script setup lang="ts">
import ding from "../assets/chat/ding.png";
import huang from "../assets/chat/huang.png";
import lan from "../assets/chat/lan.png";
import lv from "../assets/chat/lv.png";
import { useChatStore, useUserStore } from "@/stores/chat";
import {
  computed,
  onMounted,
  onBeforeUnmount,
  ref,
  watch,
  nextTick,
} from "vue";
import { ElMessage } from "element-plus";
import { feedbacks, texToAudio } from "@/api/chatApi";
import { useRoute, useRouter } from "vue-router";
import { inject } from "vue";
import FkPop from "./pop/FkPop.vue";
import marked from "@/utils/marked";
import { renderAllMessages, renderContent } from "@/utils/gongshi";

onMounted(() => {
  nextTick(() => {
    container.value!.scrollTop = container.value!.scrollHeight;
  });

  // 监听用户滚动
  container.value!.addEventListener("scroll", checkIfAtBottom);

  // MutationObserver 自动滚动
  observer = new MutationObserver(() => {
    if (isAutoScroll && chatStore.isLoading) {
      container.value!.scrollTop = container.value!.scrollHeight;
    }
  });

  observer.observe(container.value!, { childList: true, subtree: true });

  renderAllMessages();
});
onBeforeUnmount(() => {
  if (observer) observer.disconnect();
});
const container: any = ref(null);
const output = ref<HTMLElement[]>([]);
let observer: any = null;
const chatStore = useChatStore();
const messages = computed(() => chatStore.messages);
const router = useRouter();
const userStore = useUserStore();
const username: any = userStore.getUsername;
const chatTopEdit = inject("chat-top-edit", "");
const chatWindowEdit = inject("chat-window-edit", "");
const mainContainer1Edit = inject("main-container1-edit", "");
const route = useRoute();
const selectedFkMsg: any = ref();
const zcList: any = ref([
  // {
  //   title: "普通对话",
  //   sm: "普通对话",
  //   img: ding,
  // },
  {
    title: "水环境智查",
    sm: "查询和分析水生态环境监测数据",
    img: ding,
  },

  // {
  //   title: "空气质量智查",
  //   sm: "查询和分析大气环境监测数据",
  //   img: lan,
  // },

  {
    title: "体检监测断面智选",
    sm: "用聚类、长短期趋势等算法分析河流体检监测情况",
    img: huang,
  },
  {
    title: "断面污染成因智析",
    sm: "结合流域资料以及水质、污染源、气象等数据分析超标断面污染成因",
    img: lv,
  },
  {
    title: "碧水日历",
    sm: "生成碧水日历",
    img: lv,
  },
]);
const czList: any = ref([
  // {
  //   title: "普通对话",
  //   sm: "普通对话",
  //   img: ding,
  // },
  {
    title: "水环境质量分析报告",
    sm: `基于水环境监测数据自动生成日报、月报、体检监测报告等<br/>
日报： 2025年1月1日至今（截至昨日）<br/>
月报： 2025年1月至2025年4月`,
    img: ding,
  },

  // {
  //   title: "空气质量分析报告",
  //   sm: "基于大气环境监测数据自动生成日报、会商报告等",
  //   img: lan,
  // },
]);
const zdList: any = ref([
  {
    title: "普通对话",
    sm: "普通对话",
    img: ding,
  },
  {
    title: "帮我写作",
    sm: "生成公文",
    img: ding,
  },

  {
    title: "生成流程图",
    sm: "生成流程图",
    img: lan,
  },
]);
let isAutoScroll = true;
watch(
  () => chatStore.messages.length,
  (val) => {
    if (val) {
      chatStore.output = output.value;
      nextTick(() => {
        // console.log(container.value.scrollTop);
        // console.log(container.value.scrollHeight);
        setTimeout(() => {
          container.value.scrollTop = container.value.scrollHeight;
        }, 500);
      });
    }
  },
  { immediate: true }
);
const fallbackCopy = (text: string) => {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed"; // 防止页面跳动
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  try {
    const successful = document.execCommand("copy");
    ElMessage.success(successful ? "复制成功" : "复制失败，请手动复制");
  } catch (err) {
    ElMessage.error("复制失败，请手动复制");
  }
  document.bodyNaNpxoveChild(textarea);
};

const copyResponse = async (text: string) => {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(text)
      .then(() => ElMessage.success("复制成功"))
      .catch(() => {
        fallbackCopy(text);
      });
  } else {
    fallbackCopy(text);
  }
};
const getFeedbacks = (msg: any, flag: any) => {
  feedbacks(msg.id, flag, username).then((v) => {
    ElMessage.success(flag == "like" ? "点赞成功" : "点踩成功");
  });
};
const getYy = (msg: any) => {
  texToAudio(msg.id, username).then((v) => {});
};
const tryAgain = (msg: any) => {
  chatStore.tryagainQuery = msg;
};

const returnIndex = () => {
  router.push("/index");
};
const handleDocxClick = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  if (target.tagName === "A" && target instanceof HTMLAnchorElement) {
    event.preventDefault(); // 阻止默认跳转行为
    const url = target.href;
    if (url) {
      window.open(url, "_blank"); // 在新窗口打开链接
    }
  }
};

// 处理用户消息链接
const handleDocxClick1 = (url: any) => {
  if (url) {
    router.push({ path: "/editor", query: { previewUrl: url } });
  }
};
const handleZcClick = (index: any, item: any) => {
  if (item.title == chatStore.selectedXl || item.title == "普通对话") {
    chatStore.selectedXl = "";
  } else {
    chatStore.selectedXl = item.title;
  }
};
const handleScroll = (e: Event) => {
  const target = e.target as HTMLElement;
  // chatStore.showMentionBox=false
  // chatStore.isCShMention=true
};
const showFk = (e: any) => {
  console.log(e);
  selectedFkMsg.value = e;
  chatStore.isShowFkPop = true;
};
const checkIfAtBottom = () => {
  const el = container.value;
  if (!el) return;

  const threshold = 10; // 可容忍的误差（防止抖动）
  isAutoScroll = el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
};
</script>
<style lang="scss">
strong {
  font-weight: bolder !important;
}
.markhtml {
  table {
    width: 100%;
    border-collapse: collapse;
    font-family: Arial, sans-serif;
    margin: 15px 0;
  }

  th,
  td {
    border: 0.01rem solid #3aa1e8 !important;
    padding: 0.08rem;
    text-align: left;
  }

  th {
    background-color: #065b94;
    color: black;
  }

  tr:nth-child(even) {
    background-color: #0066ab;
  }

  tr:nth-child(odd) {
    background-color: #0475bf;
  }

  th {
    font-weight: bold;
    color: #ffffff;
  }

  td {
    color: #ffffff;
  }

  strong {
    font-weight: bold;
  }

  ul {
    margin: 0 25px;
  }

  li {
    list-style: disc;
  }
  ol {
    margin: 0 0 0 25px;
  }
  h3 {
    margin: 10px;
  }
  a {
    text-decoration: underline;
  }
}
</style>
<style lang="scss" scoped>
.chat-window {
  // position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: white;
  padding-top: 0.37rem;
  padding: 0 0.9rem;
  position: absolute;
  height: 100%;
  .jmdh {
    position: absolute;
    top: -0.1rem;
    left: 0.2rem;
    width: 2.56rem;
    height: 2.42rem;
    img {
      width: 100%;
      height: 100%;
    }
  }
  .bkg {
    background: url("@/assets/chat/gx.png");
    width: 8.58rem;
    height: 4.83rem;
    position: absolute;
    top: -1.6rem;
    background-size: 100%;
  }
  .chat-top {
    display: flex;
    padding-top: 0.37rem;
    margin .top-text {
    }
    .kqzl {
      margin-left: 0.18rem;
    }
    .zl-text {
    }
    .liang {
      margin: 0 0.18rem;
    }
    .pm-img {
      margin-left: 0.18rem;
    }
    .pm-text {
    }
    .pm-value {
      margin-left: 0.18rem;
    }
  }
  .main-container1 {
    position: relative;
    margin-top: 1.37rem;
    // max-height: 6.2rem;
    max-height: calc(100% - 2.8rem);
    overflow-y: auto;
    // width: 100%;
    width: 13.3rem;
    line-height: 1.6;
    font-size: 0.15rem;
    .mr-title {
      display: flex;
      justify-content: center;
      font-size: 0.3rem;
      margin-right: 1.4rem;
    }
    .chat-message {
      margin-top: 0.2rem;
      .text {
      }
      .tool-box {
        display: flex;
        margin-top: 0.15rem;
        .tool-main {
          display: flex;
          cursor: pointer;
        }
        .size {
          width: 0.22rem;
          height: 0.22rem;
          // width: 22px;
          // height: 22px;
          margin-left: 0.1rem;
          cursor: pointer;
          background-size: contain;
        }
        .yy {
          background-image: url("@/assets/chat/yylb-mr.png");
          &:hover {
            background-image: url("@/assets/chat/lb-xz.png");
          }
        }
        .fz {
          background-image: url("@/assets/chat/fz-mr.png");
          &:hover {
            background-image: url("@/assets/chat/fz-xz.png");
          }
        }
        .cs {
          background-image: url("@/assets/chat/sx-mr.png");
          &:hover {
            background-image: url("@/assets/chat/sx-xz.png");
          }
        }
        .fx {
          background-image: url("@/assets/chat/zf-mr.png");
          &:hover {
            background-image: url("@/assets/chat/zf-xz.png");
          }
        }
        .dz {
          background-image: url("@/assets/chat/dz-mr.png");
          &:hover {
            background-image: url("@/assets/chat/dz-xz.png");
          }
        }
        .cp {
          background-image: url("@/assets/chat/cp-mr.png");
          &:hover {
            background-image: url("@/assets/chat/cp-xz.png");
          }
        }
        .bj {
          background-image: url("@/assets/chat/bj-mr.png");
          &:hover {
            background-image: url("@/assets/chat/bj-mr.png");
          }
        }
        .fz12 {
          font-size: 0.12rem;
          // font-size: 12px;
          cursor: pointer;
          margin-left: 0.04rem;
        }
      }
    }
    .bot {
      background: #005aaa;
      border-radius: 0rem 0.1rem 0.1rem 0.1rem;
      padding: 0.34rem 0.1rem 0.15rem 0.22rem;
    }

    .user {
      background: #0084ff;
      // max-width: 3rem;
      width: fit-content;
      margin-left: auto;
      border-radius: 0.1rem 0rem 0.1rem 0.1rem;
      padding: 0.1rem 0.14rem;
      max-width: 12rem;
    }
  }
  .widthcon {
    width: 100%;
  }
  .close-button {
    position: absolute;
    right: 0.4rem;
    width: 0.24rem;
    height: 0.24rem;
    top: 0.37rem;
    cursor: pointer;
    background-image: url("@/assets/chat/gb-mr.png");
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    &:hover {
      background-image: url("@/assets/chat/gb-xz.png");
    }
  }
  .wt-tip {
    width: 11.24rem;
    position: absolute;
    // top: 4.5rem;
    // top: 450px;
    // top: 450px;
    top: 50% !important;
    .zc-icon {
      img {
        width: 0.24rem;
        height: 0.24rem;
      }
    }
    .zc-title {
      font-size: 0.14rem;
      margin-left: 0.1rem;
    }
    .zc-sm {
      margin-left: 0.27rem;
      font-size: 0.12rem;
      background: transparent;
      color: #c1c8d1;
    }
    ul {
      display: flex;
      flex-wrap: wrap;
      li {
        border-radius: 0.1rem 0.1rem 0.1rem 0.1rem;
        border: 0.01rem solid #1869a8;
        background: #003b70;
        flex-basis: 32%;
        margin-left: 0.2rem;
        padding: 0.1rem 0 0 0.1rem;
        height: 1rem;
        margin-top: 0.2rem;
        cursor: pointer;
        &:nth-child(3n + 1) {
          margin-left: 0;
        }
        &:hover {
          box-shadow: 0rem 0rem 0.1rem 0.01rem #28a1fe;
        }
      }
      .selected {
        box-shadow: 0rem 0rem 0.1rem 0.01rem #28a1fe;
      }
    }
  }
}
.jmdh-csh {
  position: absolute;
  width: 2.56rem;
  height: 2.42rem;
  // right: 0rem;
  right: 8%;
  top: 2%;
  img {
    width: 100%;
    height: 100%;
  }
}
.loading {
  display: flex;
  font-size: 0.24rem;
  font-weight: bold;
}

.loading span {
  animation: blink 1.5s infinite;
  opacity: 0;
}

.loading span:nth-child(1) {
  animation-delay: 0s;
}
.loading span:nth-child(2) {
  animation-delay: 0.3s;
}
.loading span:nth-child(3) {
  animation-delay: 0.6s;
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
.disabled {
  color: gray;
  pointer-events: none;
  opacity: 0.6;
  cursor: not-allowed;
}
.draggable-box {
  width: 2rem;
  height: auto;
  z-index: 1000;
}

:deep(.el-step__title.is-success) {
  color: #7dfd8b !important;
}
:deep(.el-step__title.is-process) {
  color: #fab445 !important;
}
:deep(.el-step__head.is-process) {
  color: #fab445 !important;
  border-color: #fab445;
}
:deep(.el-step.is-vertical .el-step__title) {
  font-size: 0.16rem;
}
:deep(.el-step.is-vertical .el-step__line) {
  left: 0.11rem;
}
:deep(.el-step__icon) {
  width: 0.24rem;
  height: 0.24rem;
}
@keyframes blink {
  0% {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
@media screen and (min-height: 1080px) {
  .chat-window .main-container1 {
    // max-height: 7.7rem;
  }
  .jmdh-csh {
    margin-top: 0.33rem;
  }
  .mr-title {
    margin-top: 0rem !important;
  }
  .chat-window .wt-tip {
    top: 6rem !important;
  }
}

// 1440x900
@media screen and (max-width: 1440px) {
  .chat-window .bkg {
    background-size: contain;
  }
  .chat-window .main-container1 {
    // max-height: 8.4rem;
  }
  .chat-window .wt-tip {
    // top: 5.5rem;
    top: 400px;
  }
  .a {
    max-height: 8.6rem !important;
  }
}
// 1366x768
@media screen and (max-width: 1366px) {
  .chat-window .bkg {
    background-size: contain;
  }
  .chat-window .main-container1 {
    // max-height: 7.7rem;
  }
  .chat-window .wt-tip {
    // top: 5.5rem;
    top: 400px;
  }
  .a {
    max-height: 8rem !important;
  }
}
// 1280x960
@media screen and (max-width: 1280px) {
  .chat-window .bkg {
    background-size: contain;
  }
  .chat-window .main-container1 {
    // max-height: 9.3rem;
  }
  .chat-window .wt-tip {
    // top: 5.5rem;
    top: 380px;
  }
  .a {
    max-height: 10rem !important;
  }
}
</style>
