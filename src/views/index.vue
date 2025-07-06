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
import { useUserStore } from "@/stores/chat";

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const token = getToken('userInfo');
if (!token) {
  router.push("/login");
}
</script>

<template>
  <div class="chat">
    <!-- <Header></Header> -->
    <div class="chat-view">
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
  background: rgba(2, 24, 48, 100); /* 透明度 50% */
  padding: 0.12rem 0 0.12rem 0.15rem;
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
      background: url("@/assets/chat/bgt.png") center no-repeat;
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
