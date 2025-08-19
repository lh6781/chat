<template>
  <div class="login">
    <div class="container"></div>
    <div class="right-login">
      <div class="login-card">
        <el-form v-if="userStore.isAlter">
          <div class="login-title">
            修改密码
            <div class="fh" @click="fh">
              <img src="../assets/login_slices/fh.png" alt="" />
            </div>
          </div>
          <div class="xgmm">
            <div class="zh">
              <div class="zh-icon">
                <el-icon><Lock /></el-icon>
              </div>
              <div class="zh-title">旧密码：</div>
            </div>
            <el-form-item label="" prop="newpassword" class="input-group w350">
              <input
                :type="showPassword ? 'text' : 'password'"
                placeholder="请输入旧密码"
                v-model="form.password"
              />
              <span
                @click="togglePassword"
                style="
                  position: absolute;
                  right: 8px;
                  top: 50%;
                  transform: translateY(-50%);
                  cursor: pointer;
                  color: #999;
                "
              >
                <el-icon v-if="showPassword"><View /></el-icon>
                <el-icon v-else><Hide /></el-icon>
              </span>
            </el-form-item>
          </div>

          <div class="xgmm">
            <div class="zh">
              <div class="zh-icon">
                <el-icon><Lock /></el-icon>
              </div>
              <div class="zh-title">新密码：</div>
            </div>

            <el-form-item label="" prop="newpassword" class="input-group w350">
              <input
                :type="showPassword ? 'text' : 'password'"
                placeholder="请输入新密码"
                v-model="form.newpassword"
              />
              <span
                @click="togglePassword"
                style="
                  position: absolute;
                  right: 8px;
                  top: 50%;
                  transform: translateY(-50%);
                  cursor: pointer;
                  color: #999;
                "
              >
                <el-icon v-if="showPassword"><View /></el-icon>
                <el-icon v-else><Hide /></el-icon>
              </span>
            </el-form-item>
          </div>
          <div class="xgmm">
            <div class="zh">
              <div class="zh-icon">
                <el-icon><Lock /></el-icon>
              </div>
              <div class="zh-title">确认密码：</div>
            </div>
            <el-form-item label="" prop="newpassword" class="input-group w350">
              <input
                :type="showPassword ? 'text' : 'password'"
                placeholder="确认密码"
                v-model="form.qrpassword"
              />
              <span
                @click="togglePassword"
                style="
                  position: absolute;
                  right: 8px;
                  top: 50%;
                  transform: translateY(-50%);
                  cursor: pointer;
                  color: #999;
                "
              >
                <el-icon v-if="showPassword"><View /></el-icon>
                <el-icon v-else><Hide /></el-icon>
              </span>
            </el-form-item>
          </div>
          <button
            class="login-btn"
            @click="handleAlterPassword"
            type="button"
            style="margin-top: 100px"
          >
            修改密码 &rarr;
          </button>
        </el-form>

        <el-form
          :model="form"
          ref="formRef"
          label-width=".8rem"
          class="login-form"
          @submit.prevent="handleLogin"
          v-else
        >
          <h1 class="title">邯郸市生态环境智慧办公助手</h1>

          <el-form-item label="" prop="username">
            <div class="input-group">
              <el-icon><User /></el-icon>
              <input
                type="text"
                placeholder="请输入账号"
                v-model="form.username"
              />
            </div>
          </el-form-item>

          <el-form-item label="" prop="password">
            <div class="input-group" style="position: relative">
              <el-icon><Lock /></el-icon>
              <input
                :type="showPassword ? 'text' : 'password'"
                v-model="form.password"
                placeholder="请输入密码"
                style="padding-right: 2rem"
              />
              <span
                @click="togglePassword"
                style="
                  position: absolute;
                  right: 8px;
                  top: 50%;
                  transform: translateY(-50%);
                  cursor: pointer;
                  color: #999;
                "
              >
                <el-icon v-if="showPassword"><View /></el-icon>
                <el-icon v-else><Hide /></el-icon>
              </span>
            </div>
          </el-form-item>

          <div class="verify-group">
            <div class="input-group">
              <input
                type="text"
                placeholder="请输入验证码"
                v-model="form.captcha"
              />
            </div>
            <div class="verify-code">
              <img
                :src="captcha.img"
                @click="refreshCaptcha"
                alt="captcha"
                style="cursor: pointer"
              />
            </div>
          </div>

          <div class="options">
            <label>
              <input type="checkbox" v-model="form.remember" />
              记住密码
            </label>
          </div>

          <button class="login-btn" @click="handleLogin" type="button">
            立即登录 &rarr;
          </button>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import api from "@/utils/api/api";
import { setToken, getToken } from "@/utils/auth";
import { removeToken } from "@/utils/auth";
import { useChatStore, useUserStore } from "@/stores/chat";
import { fetchConversations, setBaseURL } from "@/api/chatApi";
import encrypt from "@/utils/jsencrypt";

interface Form {
  username: string;
  password: string;
  captcha: string;
  newpassword?: string;
  qrpassword?: string;
  remember?: boolean;
}

const formRef = ref();
const form = ref<Form>({
  username: "",
  password: "",
  captcha: "",
  remember: false,
});
const userStore = useUserStore();
const captcha: any = ref({});
const router = useRouter();
const chatStore = useChatStore();
const showPassword = ref(false);
const generateCaptchaUrl = () => {
  api("chat.captchaImage", {}).then((res) => {
    res.img = `data:image/jpeg;base64,${res.data.image}`;
    res.uuid = res.data.uuid;
    captcha.value = res;
  });
};

const refreshCaptcha = () => {
  generateCaptchaUrl();
};
const handleLogin = () => {
  if (!form.value.username) {
    ElMessage.error("请输入用户名");
    refreshCaptcha();
    return;
  }
  if (!form.value.password) {
    ElMessage.error("请输入密码");
    refreshCaptcha();
    return;
  }
  if (!form.value.captcha) {
    ElMessage.error("请输入验证码");
    refreshCaptcha();
    return;
  }
  api("chat.login", {
    username: form.value.username,
    password: encrypt(form.value.password),
    code: form.value.captcha,
    uuid: captcha.value.uuid,
  })
    .then((res) => {
      userStore.setUser({
        id: captcha.value.uuid,
        username: form.value.username,
      });
      initChat();
      setToken(res.data, "");
      setToken(
        JSON.stringify({
          username: form.value.username,
          userid: captcha.value.uuid,
        }),
        "userInfo"
      );
      if (res.code == 3011) {
        ElMessage.warning(res.message);
        userStore.isAlter = true;
        return;
      } else {
        ElMessage.success("登录成功");
        router.push("/index");
      }
      resetStatus();
      if (form.value.remember) {
        localStorage.setItem(
          "loginInfo",
          JSON.stringify({
            username: form.value.username,
            password: btoa(form.value.password), // Base64 编码
          })
        );
      } else {
        localStorage.removeItem("loginInfo");
      }
    })
    .catch((e) => {
      refreshCaptcha();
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
  api("chat.updatePassword", {
    newPassword: encrypt(form.value.newpassword),
    oldPassword: encrypt(form.value.password),
  }).then((res) => {
    ElMessage.success("修改成功");
    removeToken();
    removeToken("userInfo");
    userStore.isAlter = false;
    resetStatus();
  });
};
const fh = () => {
  userStore.isAlter = false;
  resetStatus();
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
  setBaseURL("app-yoL3dd2we7uuymUhSMJJL3t1");
  getConversations();
};
const togglePassword = () => {
  showPassword.value = !showPassword.value;
};
const resetStatus = () => {
  form.value = {
    username: "",
    password: "",
    captcha: "",
    remember: false,
  };
};
onMounted(() => {
  refreshCaptcha();
  if (!userStore.isAlter) {
    const saved = localStorage.getItem("loginInfo");
    if (saved) {
      const info = JSON.parse(saved);
      form.value.username = info.username;
      form.value.password = atob(info.password); // Base64 解码
      form.value.remember = true;
    }
  }
});
</script>

<style scoped lang="scss">
.login {
  display: flex;
  // align-items: center;
  // justify-content: flex-end;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  // background-image: url(/src/assets/yxsc/login_background2.png);
  // background-size: 110%;
  background-repeat: no-repeat;
  background-position: center;
  // padding-right: 0.56rem;

  body,
  html {
    margin: 0;
    padding: 0;
    height: 100%;
    font-family: "Microsoft YaHei", "PingFang SC", "Hiragino Sans GB",
      "Heiti SC", "WenQuanYi Micro Hei", sans-serif;
    overflow: hidden;
  }

  .container {
    height: 100%;
    width: 1329px;
    background-image: url(/src/assets/yxsc/login_background2.png);
    background-size: cover;
    background-repeat: no-repeat;
    background-position: top center;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .right-login {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    .login-card {
      // width: 450px;
      // padding: 40px 50px;
      background-color: rgba(255, 255, 255, 0.95);
      border-radius: 20px;
      // box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
      display: flex;
      flex-direction: column;
      align-items: center;
      /* 根据图片位置微调，使其更靠右 */
      position: relative;
      // left: 22%;
      .xgmm {
        display: flex;
        align-items: center;
        margin-top: 60px;
        .zh {
          display: flex;
          align-items: center;
          .zh-icon {
            font-size: 20px;
          }
          .zh-title {
            font-size: 20px;
            margin-left: 8px;
            width: 100px;
          }
        }
        .w350 {
          width: 350px !important;
          margin-bottom: 0px;
        }
      }
      .login-title {
        display: flex;
        justify-content: space-between;
        position: absolute;
        width: 100%;
        font-weight: 500;
        font-size: 0.3rem;
        top: -160px;
        // color: #fff;
        .fh {
          cursor: pointer;
        }
      }
    }

    .logo {
      width: 100px;
      height: 100px;
      margin-bottom: 20px;
    }

    .title {
      font-size: 40px;
      color: #081333;
      margin: 0;
      font-weight: 500;
      margin-bottom: 130px;
    }

    .subtitle {
      font-size: 16px;
      color: #666;
      margin-top: 5px;
      margin-bottom: 40px;
    }

    .input-group {
      width: 100%;
      margin-bottom: 35px;
      position: relative;
      display: flex;
      align-items: center;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 0 15px;
    }

    .input-group i {
      color: #999;
      font-size: 18px;
    }

    .input-group input {
      width: 100%;
      padding: 15px 10px;
      border: none;
      outline: none;
      font-size: 16px;
      background-color: transparent;
    }

    .input-group input::placeholder {
      color: #aaa;
    }

    .verify-group {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }

    .verify-group .input-group {
      width: 58%;
      margin-bottom: 0;
    }

    .verify-code {
      width: 38%;
      height: 54px;
      line-height: 54px;
      text-align: center;
      font-size: 28px;
      font-weight: bold;
      color: #333;
      letter-spacing: 4px;
      border: 1px solid #ddd;
      border-radius: 8px;
      background-color: #f5f5f5;
      cursor: pointer;
      user-select: none; /* 防止文本被选中 */
      img {
        width: 100%;
        height: 100%;
      }
    }

    .options {
      width: 100%;
      display: flex;
      justify-content: flex-start;
      align-items: center;
      margin-bottom: 30px;
    }

    .options label {
      color: #666;
      font-size: 14px;
      display: flex;
      align-items: center;
      cursor: pointer;
    }

    .options input[type="checkbox"] {
      margin-right: 8px;
      width: 16px;
      height: 16px;
    }

    .login-btn {
      width: 100%;
      padding: 15px;
      border: none;
      border-radius: 8px;
      background-color: #409eff;
      color: white;
      font-size: 18px;
      font-weight: bold;
      cursor: pointer;
      transition: background-color 0.3s ease;
    }

    .login-btn:hover {
      background-color: #3a8ee6;
    }
  }

  // .login-content {
  //   display: flex;
  //   height: 8.72rem;
  //   width: 5.58rem;
  //   background: #082344;
  //   box-shadow: 0rem 0rem 0rem 0.01rem rgba(52, 100, 161, 0.56);
  //   border-radius: 0.1rem 0.1rem 0.1rem 0.1rem;
  //   padding: 0.42rem 0.53rem 0 0.66rem;
  //   .login-content-right {
  //     height: 100%;
  //     display: flex;

  //     flex-direction: column;
  //     .login-form {
  //       width: 5rem;
  //       margin-top: 0.9rem;
  //       border-radius: 0.05rem;
  //       .zh {
  //         display: flex;
  //         color: #fff;
  //         margin-bottom: 0.16rem;
  //         .zh-icon {
  //         }
  //         .zh-title {
  //           margin-left: 0.08rem;
  //         }
  //       }
  //       .input-class {
  //         width: 100%;
  //         max-width: 4.39rem;
  //       }
  //       .xgma {
  //         font-weight: 500;
  //         font-size: 0.14rem;
  //         color: #28a1fe;
  //         padding-left: 2.1rem;
  //         margin-top: -0.15rem;
  //       }
  //     }
  //     .login-title {
  //       display: flex;
  //       justify-content: space-between;
  //       font-weight: 500;
  //       font-size: 0.3rem;
  //       color: #fff;
  //       .fh {
  //         margin-right: 0.6rem;
  //         cursor: pointer;
  //       }
  //     }
  //   }
  // }
}
.el-form-item {
  margin-bottom: 0px;
}
:deep(.el-input__inner) {
  background: transparent !important;
  color: #fff !important;
  caret-color: #fff !important;
}

:deep(.el-form-item__content) {
  margin-left: 0rem !important;
}

:deep(.el-input__wrapper) {
  background: #0b2f57 !important;
  box-shadow: none;
}
:deep(input.el-input__inner:-webkit-autofill),
:deep(input.el-input__inner:-webkit-autofill:hover),
:deep(input.el-input__inner:-webkit-autofill:focus),
:deep(input.el-input__inner:-webkit-autofill:active) {
  -webkit-box-shadow: 0 0 0rem 10rem #0b2f57 inset !important;
  -webkit-text-fill-color: #fff !important; // 控制光标和文字
  caret-color: #fff !important; // 额外添加，强制光标为白色
  transition: background-color 5000s ease-in-out 0s !important;
}
// /* 分辨率 ≤ 1280px（1280x960） */
// @media screen and (max-width: 1280px) {
//   .login {
//     background-size: 140%;
//   }
// }

// /* 分辨率 ≤ 1366px（1366x768） */
// @media screen and (max-width: 1366px) {
// }

// /* 分辨率 ≤ 1440px（1440x900） */
// @media screen and (max-width: 1440px) {
//   .login {
//     background-size: 120%;
//   }
// }
</style>
