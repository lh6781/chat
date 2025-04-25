<script setup lang="ts">
import ChatWindow from "@/components/ChatWindow.vue";
import ChatInput from "@/components/ChatInput.vue";
import Sidebar from "@/components/Sidebar.vue";
import api from "@/utils/api/api";

const getInfo = () => {
  api("chat.getInfo", {}).then((res) => {
  });
};
getInfo();
</script>

<template>
  <div class="chat">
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
  background: #0c294c;
  padding: 12px 0 12px 15px;
  height: 100%;
  .chat-view {
    display: flex;
    width: 100%;
    height: 100%;
    .chat-container {
      display: flex;
      flex-direction: column;
      flex: 1;
      height: 100%;
    }
  }
}
</style>
