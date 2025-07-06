<template>
  <div class="edit-chat">
    <div class="edit-top">
      <div class="new-chat" @click="newChat">
        <div class="inline">
          <div
            style="
              font-size: 0.2rem;
              margin-bottom: 0.04rem;
              margin-right: 0.02rem;
            "
          >
            +
          </div>
          <span style="font-weight: 500">新对话</span>
        </div>
      </div>
    </div>
    <div class="edit-window">
      <ChatWindow />
    </div>
    <div class="edit-input">
      <ChatInput />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from "vue";
import ChatInput from "@/components/ChatInput.vue";
import ChatWindow from "@/components/ChatWindow.vue";
import { provide } from "vue";
import { useChatStore } from "@/stores/chat";

provide("chat-main-edit", "edit-dhdk");
provide("chat-top-edit", "chat-top-edit");
provide("chat-window-edit", "chat-window-edit");
provide("main-container1-edit", "main-container1-edit");
const chatStore = useChatStore();
const newChat = () => {
  chatStore.clearMessages();
  chatStore.setConversationInfo({});
  chatStore.isLoading = false;
  chatStore.triggerNewChat = true;
};
</script>
<style scoped lang="scss">
.edit-chat {
  width: 5.62rem;
  height: 100%;
  background: url("@/assets/editchat/dk.png");
  .edit-top {
    background: url("@/assets/editchat/dkx.png");
    background-repeat: no-repeat;
    background-position: bottom center; /* 让图片在底部居中 */
    background-size: contain; /* 让图片适应 div 的宽度 */
    display: flex;
    align-items: center;
    padding: 0.23rem 0rem 0.2rem 0.36rem;
    font-weight: 500;
    font-size: 0.2rem;
    color: #ffffff;
    .new-chat {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 1.15rem;
      height: 0.4rem;
      //   padding: .08rem .16rem;
      font-size: 0.16rem;
      background: #005397;
      border-radius: 0.06rem 0.06rem 0.06rem 0.06rem;
      border: 0.01rem solid #28a1fe;
      cursor: pointer;
      &:hover {
        background: #0069bf;
      }
      .inline {
        display: flex;
        align-items: center;
      }
    }
  }
}
.edit-dhdk {
  width: 5.21rem;
  background: url("@/assets/editchat/dhdk.png") no-repeat center center;
  margin-left: 0.2rem;
}
</style>
<style lang="scss">
.chat-top-edit {
  display: none !important;
}
.chat-window-edit {
  padding: 0 0.2rem !important;
}
.main-container1-edit {
  width: 100% !important;
  width: 100% !important;
  margin-top: 0rem !important;
  max-height: 6.6rem !important;
}
// 1440x900
@media screen and (max-width: 14.4rem) {
  .edit-dhdk {
    bottom: 6% !important;
  }
}
// 1366x768
@media screen and (max-width: 13.66rem) {
  .edit-dhdk {
    bottom: 1% !important;
  }
}
// 1280x960
@media screen and (max-width: 12.8rem) {
  .main-container1-edit {
    max-height: 630px !important;
  }
}
</style>
