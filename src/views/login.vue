<template>
  <div class="login">
    <div class="login-content">
      <div class="login-content-right">
        <div class="login-title">
          {{ !userStore.isAlter ? "登录" : "修改密码" }}
          <div class="fh" @click="fh" v-if="userStore.isAlter">
            <img src="../assets/login_slices/fh.png" alt="" />
          </div>
        </div>
        <el-form
          :model="form"
          ref="formRef"
          label-width="80px"
          class="login-form"
        >
          <div class="zh" v-if="!userStore.isAlter">
            <div class="zh-icon">
              <img src="../assets/login_slices/zh.png" alt="" />
            </div>
            <div class="zh-title">账号：</div>
          </div>
          <el-form-item label="" prop="username" v-if="!userStore.isAlter">
            <el-input
              v-model="form.username"
              placeholder="请输入用户名"
              style="width: 439px"
              clearable
              @keyup.enter="handleLogin"
            >
              <template #prefix>
                <!-- <img src="../assets/login/zh.png" alt="" /> -->
              </template>
            </el-input>
          </el-form-item>
          <div class="zh">
            <div class="zh-icon">
              <img src="../assets/login_slices/mm.png" alt="" />
            </div>
            <div class="zh-title">密码：</div>
          </div>
          <el-form-item label="" prop="password">
            <el-input
              type="password"
              v-model="form.password"
              placeholder="请输入密码"
              style="width: 439px"
              clearable
              show-password
              @keyup.enter="handleLogin"
            >
              <template #prefix>
                <!-- <img src="../assets/login/mima.png" alt="" /> -->
              </template></el-input
            >
          </el-form-item>
          <div class="zh" v-if="userStore.isAlter">
            <div class="zh-icon">
              <img src="../assets/login_slices/mm.png" alt="" />
            </div>
            <div class="zh-title">新密码：</div>
          </div>
          <el-form-item label="" prop="newpassword" v-if="userStore.isAlter">
            <el-input
              type="password"
              v-model="form.newpassword"
              placeholder="请输入新密码"
              style="width: 439px"
              clearable
              show-password
              @keyup.enter="handleLogin"
            >
              <template #prefix> </template
            ></el-input>
          </el-form-item>
          <div class="zh" v-if="userStore.isAlter">
            <div class="zh-icon">
              <img src="../assets/login_slices/mm.png" alt="" />
            </div>
            <div class="zh-title">确认密码：</div>
          </div>
          <el-form-item label="" prop="newpassword" v-if="userStore.isAlter">
            <el-input
              type="password"
              v-model="form.qrpassword"
              placeholder="请输入新密码"
              style="width: 439px"
              clearable
              show-password
              @keyup.enter="handleLogin"
            >
              <template #prefix> </template
            ></el-input>
          </el-form-item>
          <div class="zh" v-if="!userStore.isAlter">
            <div class="zh-icon">
              <img src="../assets/login_slices/yzm.png" alt="" />
            </div>
            <div class="zh-title">验证码</div>
          </div>
          <el-form-item label="" prop="captcha" v-if="!userStore.isAlter">
            <div style="display: flex; align-items: center">
              <el-input
                v-model="form.captcha"
                placeholder="请输入验证码"
                style="flex: 1"
                clearable
                @keyup.enter="handleLogin"
              />
              <img
                :src="captcha.img"
                @click="refreshCaptcha"
                alt="captcha"
                style="margin-left: 10px; cursor: pointer; height: 36px"
              />
            </div>
          </el-form-item>
          <!-- <div class="xgma">
            <span>修改密码</span>
          </div> -->
          <el-form-item>
            <div
              style="
                width: 439px;
                height: 54px;
                background: #28a1fe;
                border-radius: 4px 4px 4px 4px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                margin-top: 156px;
              "
              @click="handleLogin"
            >
              <span style="font-weight: 500; font-size: 18px; color: #ffffff">
                {{ !userStore.isAlter ? "登 录" : "确定" }}</span
              >
            </div>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import api from "@/utils/api/api";
import { setToken, getToken } from "@/utils/auth";
import { removeToken } from "@/utils/auth";
import { useChatStore, useUserStore } from "@/stores/chat";
import { fetchConversations, setBaseURL } from "@/api/chatApi";

interface Form {
  username: string;
  password: string;
  captcha: string;
  newpassword?: string;
  qrpassword?: string;
}

const formRef = ref();
const form = ref<Form>({
  username: "",
  password: "",
  captcha: "",
});
const userStore = useUserStore();
const captcha: any = ref({});
const router = useRouter();
const chatStore = useChatStore();
const generateCaptchaUrl = () => {
  api("chat.captchaImage", {}).then((res) => {
    res.img = `data:image/jpeg;base64,${res.img}`;
    captcha.value = res;
  });
};

const refreshCaptcha = () => {
  generateCaptchaUrl();
};
generateCaptchaUrl();
const handleLogin = () => {
  if (userStore.isAlter) {
    handleAlterPassword();
    return;
  }
  if (!form.value.username) {
    ElMessage.error("请输入用户名");
    return;
  }
  if (!form.value.password) {
    ElMessage.error("请输入密码");
    return;
  }
  if (!form.value.captcha) {
    ElMessage.error("请输入验证码");
    return;
  }
  api("chat.login", {
    username: form.value.username,
    password: form.value.password,
    code: form.value.captcha,
    uuid: captcha.value.uuid,
  }).then((res) => {
    ElMessage.success("登录成功");
    userStore.setUser({
      id: captcha.value.uuid,
      username: form.value.username,
    });
    initChat();
    setToken(res.token, "");
    setToken(
      JSON.stringify({
        username: form.value.username,
        userid: captcha.value.uuid,
      }),
      "userInfo"
    );
    router.push("/index");
  });
};
const handleAlterPassword = () => {
  if (!form.value.password) {
    ElMessage.error("请输入老密码");
    return;
  }
  if (!form.value.newpassword) {
    ElMessage.error("请输入新密码");
    return;
  }
  if (form.value.newpassword !== form.value.qrpassword) {
    ElMessage.error("两次输入的密码不一致");
    return;
  }
  api("chat.updatePwd", {
    newPassword: form.value.newpassword,
    oldPassword: form.value.password,
  }).then((res) => {
    ElMessage.success("修改成功");
    removeToken();
    removeToken("userInfo");
    userStore.isAlter = false;
    form.value.password = "";
  });
};
const fh = () => {
  userStore.isAlter = false;
  router.push("/index");
};
const token = getToken();
if (token && !userStore.isAlter) {
  router.push("/index");
}
const getConversations = () => {
  fetchConversations(form.value.username).then((v) => {
    chatStore.setHistoryList(v);
  });
};
const initChat = () => {
  chatStore.clearMessages();
  chatStore.setConversationInfo({});
  chatStore.isLoading = false;
  chatStore.triggerNewChat = true;
  setBaseURL("app-XsTIdG1UEb0EQXsXqHgATvki");
  getConversations();
};
</script>

<style scoped lang="scss">
.login {
  display: flex;
  align-items: center;
  justify-content: end;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background-size: 100%;
  background: url("@/assets/login_slices/bgt.png");
  padding-right: 56px;
  background-size: auto;
  background-repeat: no-repeat;
  background-position: center;
  .login-content {
    display: flex;
    height: 872px;
    width: 558px;
    background: #082344;
    box-shadow: 0px 0px 0px 1px rgba(52, 100, 161, 0.56);
    border-radius: 10px 10px 10px 10px;
    padding: 42px 53px 0 66px;
    .login-content-right {
      height: 100%;
      display: flex;

      flex-direction: column;
      .login-form {
        width: 500px;
        margin-top: 90px;
        border-radius: 5px;
        .zh {
          display: flex;
          color: #fff;
          margin-bottom: 16px;
          .zh-icon {
          }
          .zh-title {
            margin-left: 8px;
          }
        }
        .xgma {
          font-weight: 500;
          font-size: 14px;
          color: #28a1fe;
          padding-left: 210px;
          margin-top: -15px;
        }
      }
      .login-title {
        display: flex;
        justify-content: space-between;
        font-weight: 500;
        font-size: 30px;
        color: #fff;
        .fh {
          margin-right: 60px;
          cursor: pointer;
        }
      }
    }
  }
}
:deep(.el-input__inner) {
  background: transparent !important;
  color: #fff !important;
  caret-color: #fff !important;
}

:deep(.el-form-item__content) {
  margin-left: 0px !important;
}

:deep(.el-input__wrapper) {
  background: #0b2f57 !important;
  box-shadow: none;
}
:deep(input.el-input__inner:-webkit-autofill),
:deep(input.el-input__inner:-webkit-autofill:hover),
:deep(input.el-input__inner:-webkit-autofill:focus),
:deep(input.el-input__inner:-webkit-autofill:active) {
  -webkit-box-shadow: 0 0 0px 1000px #0b2f57 inset !important;
  -webkit-text-fill-color: #fff !important; // 控制光标和文字
  caret-color: #fff !important; // 额外添加，强制光标为白色
  transition: background-color 5000s ease-in-out 0s !important;
}
</style>
<style></style>
