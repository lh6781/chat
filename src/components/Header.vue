<template>
  <div class="header">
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
        <div
          style="
            display: flex;
            align-items: center;
            color: #fff;
            cursor: pointer;
          "
        >
          <div class="tx">
            <img src="@/assets/chat/mrtx.png" alt="" />
          </div>
          <div class="user-name">
            <span>测试</span>
          </div>
          <div class="head-select">
            <el-icon class="icon"><ArrowDownBold /></el-icon>
          </div>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              @click=""
              style="background-color: rgba(13, 65, 112, 1); color: #fff"
              >修改密码</el-dropdown-item
            >
            <el-dropdown-item
              @click=""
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
import { ref, reactive } from "vue";
</script>
<style scoped lang="scss">
.header {
  display: flex;
  justify-content: space-between;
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
    .lingdang {
      img {
        width: 31px;
        height: 35px;
      }
    }
    .tx {
      img {
        width: 45px;
        height: 45px;
      }
    }
  }
}
</style>
