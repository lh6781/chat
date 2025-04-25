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
  // background: url('@/assets/zz.png') center no-repeat;
}
</style>
