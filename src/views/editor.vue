<template>
  <div class="editor">
    <div class="left">
      <EditChat></EditChat>
    </div>
    <div class="right">
      <!-- 通过 iframe 显示文件 -->
      <div class="button-class">
        <div class="xia-button" @click="download"></div>
        <div class="close-button" @click="returnIndex"></div>
      </div>

      <iframe
        v-if="iframeUrl"
        :src="iframeUrl"
        width="100%"
        height="98%"
        frameborder="0"
      ></iframe>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import EditChat from "@/components/editor/EditChat.vue";
import { useRoute, useRouter } from "vue-router";
import { useChatStore } from "@/stores/chat";
onMounted(() => {
  if (route.query.previewUrl) {
    previewFile(route.query.previewUrl);
  }
  window.addEventListener('message', handleMessage);

}); // 监听 query.previewUrl 的变化，重新加载预览
const iframeUrl = ref("");
const route = useRoute();
const router = useRouter();
const chatStore = useChatStore();
const previewUrl = ref("");
// 预览文件的函数
const previewFile = (fileUrl: any) => {
  // 构建预览 URL
  if (route.query.fileType == "docx") {
    previewUrl.value = `http://10.119.249.226:8013/?doc=${fileUrl}`;
  } else {
    previewUrl.value = `http://10.119.249.226:8012/onlinePreview?url=${fileUrl}`;
  }
  // 设置 iframe 的 URL
  iframeUrl.value =
    previewUrl.value;
};

const returnIndex = () => {
  router.push({
    path: "/index",
  });
};
const download = () => {
  const link: any = document.createElement("a");
  link.href = route.query.previewUrl;
  // link.download = "自定义文件名.pdf";
  link.target = "_blank";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
const handleMessage = (event: MessageEvent) => {
  // if (event.origin !== 'http://10.119.249.226:8012') return;
  if (event.data === 'document_loaded') {
    console.log('?? 文档已加载完成');
  }
};

watch(
  () => route.query.previewUrl,
  (newPreviewUrl) => {
    if (newPreviewUrl) {
      previewFile(newPreviewUrl);
    }
  },
  { immediate: true } // 当组件挂载时立即执行一次（用来处理初始的 previewUrl）
);
</script>
<style lang="scss" scoped>
.editor {
  display: flex;
  width: 100%;
  height: 100%;
  background: #0c294c;
  .left {
    padding: 12px 0 12px 15px;
  }
  .right {
    flex: 1;
    .button-class {
      position: absolute;
      display: flex;
      right: 40px;
      top: 102px;
      .close-button {
        // position: absolute;
        // right: 40px;
        //  top: 12px;
        width: 24px;
        height: 24px;
        margin-left: 20px;
        cursor: pointer;
        background-image: url("@/assets/chat/gb-mr.png");
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
        &:hover {
          background-image: url("@/assets/chat/gb-xz.png");
        }
      }
      .xia-button {
        // position: absolute;
        // right: 40px;
        // top: 30px;
        width: 24px;
        height: 24px;

        cursor: pointer;
        background-image: url("@/assets/editchat/xz.png");
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
        &:hover {
          background-image: url("@/assets/editchat/xzxz.png");
        }
      }
    }
  }
}
// 1440x900
@media screen and (max-width: 1440px) {
}
// 1366x768
@media screen and (max-width: 1366px) {
}
// 1280x960
@media screen and (max-width: 1280px) {

}
</style>
