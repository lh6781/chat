<template>
  <div class="header" ref="headerRef">
    <div class="header-left">
      <div class="h-icon">
        <img src="@/assets/yxsc/logo.png" alt="" />
      </div>
      <div class="h-title">邯郸市生态环境局知识助手</div>
    </div>
    <div class="header-right">
      <div class="lingdang">
        <img src="@/assets/yxsc/message.png" alt="" />
      </div>
      <el-dropdown>
        <div style="display: flex; align-items: center; cursor: pointer">
          <div class="tx">
            <img src="@/assets/chat/mrtx.png" alt="" />
          </div>
          <div class="user-name">
            <span style="font-weight: 600">测试</span>
          </div>
          <div class="head-select">
            <el-icon class="icon"><ArrowDownBold /></el-icon>
          </div>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              @click="alterPassword"
              style="background-color: rgba(13, 65, 112, 1); color: #fff"
              >修改密码</el-dropdown-item
            >
            <el-dropdown-item
              @click="handleLogout"
              style="background-color: rgba(13, 65, 112, 1); color: #fff"
              >退出登录</el-dropdown-item
            >
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from "vue";
import { removeToken } from "@/utils/auth";
import { useChatStore, useLayoutStore, useUserStore } from "@/stores/chat";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";

const chatStore = useChatStore();
const router = useRouter();
const userStore = useUserStore();
const headerRef = ref<HTMLElement | null>(null);
const layoutStore = useLayoutStore();

onMounted(() => {
  nextTick(() => {
    if (headerRef.value) {
      const height = headerRef.value.offsetHeight;
      console.log("height", height);
      layoutStore.setTargetHeight(height);
    }
  });
});
const handleLogout = () => {
  removeToken();
  removeToken("userInfo");
  chatStore.selectedSideIndex = 0;
  ElMessage.success("退出成功");
  router.push("/login");
  chatStore.showMentionBox = false;
};

const alterPassword = () => {
  userStore.isAlter = true;
  router.push("/login");
};
</script>
<style scoped lang="scss">
.header {
  display: flex;
  justify-content: space-between;
  padding: 0 25px;
  .header-left {
    display: flex;
    align-items: center;
    .h-icon {
      img {
        width: 56px;
        height: 56px;
      }
    }
    .h-title {
      margin-left: 20px;
      font-family: BDZYJT--GB1, BDZYJT--GB1;
      font-weight: 600;
      font-size: 24px;
      color: #1d1e2a;
      line-height: 71px;
      text-align: center;
      font-style: normal;
      text-transform: none;
    }
  }
  .header-right {
    display: flex;
    color: #000;
    .lingdang {
      display: flex;
      align-items: center;
      margin-right: 26px;
      img {
        width: 31px;
        height: 35px;
      }
    }
    .tx {
      margin-right: 14px;
      img {
        width: 29px;
        height: 41px;
      }
    }
    .user-name {
      font-size: 18px;
    }
    .head-select {
      margin-left: 8px;
    }
  }
}
</style>
<style>
.el-dropdown-menu {
  padding: 0rem !important;
}

.el-dropdown__popper.el-popper[data-popper-placement^="bottom"]
  .el-popper__arrow:before {
  background: rgba(13, 65, 112, 1) !important;
}
.el-popper.is-light,
.el-popper.is-light > .el-popper__arrow:before {
  border: none !important;
}
.el-tooltip__trigger:focus {
  outline: none;
}
</style>
