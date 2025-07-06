<script setup lang="ts">
import { RouterLink, RouterView } from "vue-router";
import Cookies from "js-cookie";
import { useUserStore } from "@/stores/chat";

const userStore = useUserStore();
const cookieUser = Cookies.get("userInfo");
if (cookieUser) {
  try {
    const userObj = JSON.parse(cookieUser);
    if (userObj.username) {
      userStore.setUser({
        id: Number(userObj.userid),
        username: userObj.username,
      });
    }
  } catch (err) {
    console.error("Cookie 解析失败", err);
  }
}
</script>

<template>
  <div class="app">
    <RouterView />
  </div>
</template>

<style scoped lang="scss">
.app {
  // width: 100vw;
  height: 100%;
  // background: url('@/assets/chat/bgt.png') center no-repeat;
  // background-size: 100%;
  // background-size: auto;
  // background-repeat: no-repeat;
  // background-position: center;
  /* 背景图片 + 半透明颜色遮罩 */
  // background: 
  //   linear-gradient(rgba(12, 41, 76, 0.8), rgba(12, 41, 76, 0.8)),
  //   url("@/assets/chat/bgt.png") center/cover;

}
</style>
