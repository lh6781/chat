<template>
  <div class="chat-window">
    <div class="bkg"></div>
    <div class="chat-top">
      <div class="top-text">
        <span>{{ isAfternoon ? "下午" : "上午" }}好！</span>
        <!-- <span>{{isAfternoon?'下午':'上午'}}好！昨日国控断面全部达标。</span> -->
      </div>
      <div class="kqzl">
        <img src="@/assets/chat/kqzl.png" alt="" />
        <!-- <img src="../../../../assets/kqzl.png" alt="" /> -->
      </div>
      <div class="zl-text">空气质量</div>
      <div class="liang">-</div>
      <div class="pm-img">
        <img src="@/assets/chat/PM2.5.png" alt="" />
      </div>
      <!-- <div class="pm-text">{{ isAfternoon ? "Pm" : "Am" }}</div> -->
      <div class="pm-text">PM2.5</div>
      <div class="pm-value">-</div>
    </div>
    <!-- <div class="close-button" @click="returnIndex"></div> -->
    <div class="main-container1 markhtml" ref="container">
      <!-- <div
        v-for="(msg, index) in messages"
        :key="index"
        :class="['chat-message', msg.role]"
      >
        <div class="text">
          <div
            v-if="msg.role == 'user' && msg.inputs?.file_url"
            class="file-lis-li"
          >
            <el-link :href="msg.inputs?.file_url" target="_blank">
              <el-icon><Document /></el-icon>
              {{ msg.inputs?.file_name }}
            </el-link>
          </div>
          <div v-html="msg.text"></div>
        </div>
        <div
          v-if="
            msg.role == 'bot' &&
            chatStore.isLoading &&
            chatStore.messages.length - 1 == index
          "
          class="loading"
        >
          <span>.</span><span>.</span><span>.</span>
        </div>
        <div class="tool-box" v-if="msg.role == 'bot'">
          <el-tooltip
            :content="'复制'"
            placement="top"
            :append-to-body="true"
            :visible-arrow="true"
          >
            <div class="fz size" @click="copyResponse(msg.text)"></div>
          </el-tooltip>
          <el-tooltip
            :content="'重试'"
            placement="top"
            :append-to-body="true"
            :visible-arrow="true"
          >
            <div class="cs size" @click="tryAgain(msg)"></div>
          </el-tooltip>
        </div>
      </div> -->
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
            <el-link :href="msg.inputs?.file_url" target="_blank">
              <el-icon><Document /></el-icon>
              {{ msg.inputs?.file_name }}
            </el-link>
          </div>
          <!-- AI 回复中插入组件 -->
          <el-steps
            direction="vertical"
            :active="chatStore.activeIndex"
            finish-status="success"
            :space="45"
            v-if="chatStore.activeIndex !== -1"
          >
            <el-step
              v-for="(step, i) in msg.steps"
              :key="i"
              :title="step.title"
              :description="step.description"
            />
          </el-steps>
          <!-- AI 或用户文本内容 -->
          <div v-if="msg.text" v-html="msg.text" @click="handleDocxClick"></div>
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
        </div>

        <!-- 工具按钮：复制/重试 -->
        <div class="tool-box" v-if="msg.role === 'bot'">
          <el-tooltip
            content="复制"
            placement="top"
            :append-to-body="true"
            :visible-arrow="true"
          >
            <div class="fz size" @click="copyResponse(msg.text)"></div>
          </el-tooltip>
          <el-tooltip
            content="重试"
            placement="top"
            :append-to-body="true"
            :visible-arrow="true"
          >
            <div class="cs size" @click="tryAgain(msg)"></div>
          </el-tooltip>
        </div>
      </div>
    </div>
    <div class="jmdh">
      <img src="@/assets/chat/jmdh.png" alt="" />
    </div>
  </div>
</template>
<script setup lang="ts">
import { useChatStore, useUserStore } from "@/stores/chat";
import { computed, onMounted, onBeforeUnmount, ref } from "vue";
import { ElMessage } from "element-plus";
import { feedbacks, texToAudio } from "@/api/chatApi";
import { useRouter } from "vue-router";

onMounted(() => {
  observer = new MutationObserver(() => {
    container.value.scrollTop = container.value.scrollHeight;
  });

  observer.observe(container.value, { childList: true, subtree: true });
});

onBeforeUnmount(() => {
  if (observer) observer.disconnect();
});
const container: any = ref(null);
let observer: any = null;
const chatStore = useChatStore();
const messages = computed(() => chatStore.messages);
const isAfternoon = new Date().getHours() >= 12;
const router = useRouter();
const userStore = useUserStore();
const username: any = userStore.getUsername;
const copyResponse = async (text: any) => {
  if (navigator.clipboard) {
    // text = text.textContent
    navigator.clipboard
      .writeText(text)
      .then(() => {
        ElMessage.success("复制成功");
      })
      .catch(() => {
        ElMessage.error("复制失败，请手动复制");
      });
  } else {
    ElMessage.error("当前浏览器不支持剪贴板操作");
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
  chatStore.tryagainQuery = msg.query;
};

const returnIndex = () => {
  router.push("/index");
};
const handleDocxClick = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  // 判断是否是 a 标签，并且 href 以 .docx 结尾
  if (target.tagName === "A" && target instanceof HTMLAnchorElement) {
    const href = target.getAttribute("href");
    if (href && href.endsWith(".docx")) {
      event.preventDefault(); // 可选：阻止默认跳转
      console.log("点击了 docx 链接：", href);
      router.push("/editor");
      // 你可以在这里执行下载或自定义处理
    }
  }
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
    margin: 0.5rem 0;
  }

  th,
  td {
    border: 1px solid #3aa1e8 !important;
    padding: 8px;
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
    margin: 0 1rem;
  }

  li {
    list-style: disc;
  }
}
</style>
<style lang="scss" scoped>
.chat-window {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: white;
  padding-top: 37px;
  padding: 0 100px 0 103px;
  .jmdh {
    position: absolute;
    top: -10px;
    left: 20px;
    width: 256px;
    height: 242px;
    img {
      width: 100%;
      height: 100%;
    }
  }
  .bkg {
    background: url("@/assets/chat/gx.png");
    width: 858px;
    height: 483px;
    position: absolute;
    top: -160px;
  }
  .chat-top {
    display: flex;
    padding-top: 37px;
    margin .top-text {
    }
    .kqzl {
      margin-left: 18px;
    }
    .zl-text {
    }
    .liang {
      margin: 0 18px;
    }
    .pm-img {
      margin-left: 18px;
    }
    .pm-text {
    }
    .pm-value {
      margin-left: 18px;
    }
  }
  .main-container1 {
    position: relative;
    margin-top: 87px;
    max-height: 760px;
    overflow-y: auto;
    width: 100%;
    line-height: 1.6;
    .chat-message {
      margin-top: 20px;
      .text {
      }
      .tool-box {
        display: flex;
        margin-top: 15px;
        .size {
          width: 22px;
          height: 22px;
          margin-left: 10px;
          cursor: pointer;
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
      }
    }
    .bot {
      background: #005aaa;
      border-radius: 0px 10px 10px 10px;
      padding: 34px 10px 15px 22px;
    }

    .user {
      background: #0084ff;
      // max-width: 300px;
      width: fit-content;
      margin-left: auto;
      border-radius: 10px 0px 10px 10px;
      padding: 10px 14px;
      max-width: 1200px;
    }
  }
  .close-button {
    position: absolute;
    right: 40px;
    width: 24px;
    height: 24px;
    top: 37px;
    cursor: pointer;
    background-image: url("@/assets/chat/gb-mr.png");
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    &:hover {
      background-image: url("@/assets/chat/gb-xz.png");
    }
  }
}
.loading {
  display: flex;
  font-size: 24px;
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
@media screen and (max-height: 1070px) {
  .chat-window .main-container1 {
    max-height: 600px;
  }
}
</style>
