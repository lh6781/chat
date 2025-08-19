<script setup lang="ts">
import ChatWindow from "@/components/ChatWindow.vue";
import ChatInput from "@/components/ChatInput.vue";
import Sidebar from "@/components/Sidebar.vue";
import Header from "@/components/Header.vue";
import Notice from "@/components/pop/Notice.vue";
import api from "@/utils/api/api";
import { useRoute, useRouter } from "vue-router";
import { getToken, setToken } from "@/utils/auth";
import { ref } from "vue";
import { useLayoutStore, useUserStore } from "@/stores/chat";

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const token = getToken("userInfo");
console.log('token',token);

if (!token) {
  router.push("/login");
}
const layoutStore = useLayoutStore();
const headerHeight = layoutStore.targetHeight || 0;
</script>

<template>
  <div class="chat">
    <Header></Header>
    <div
      class="chat-view"
      :style="{ height: `calc(100% - ${layoutStore.targetHeight}px)` }"
    >
      <Sidebar />
      <div class="chat-container">
        <ChatWindow />
        <ChatInput />
      </div>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.chat {
  height: 100%;
  .chat-view {
    display: flex;
    width: 100%;
    height: 100%;
    .chat-container {
      position: relative;
      display: flex;
      flex-direction: column;
      flex: 1;
      height: 100%;
      align-items: center;
      background: url("@/assets/yxsc/dialogue_background.png") center no-repeat;
      background-size: 100%;
      background-size: auto;
      background-repeat: no-repeat;
      background-position: right;
    }
  }
  .notice {
  }
}
</style>
