<template>
  <el-dialog
    v-model="chatStore.isShowFkPop"
    title=""
    width="500"
    :before-close="handleClose"
    style="position: relative"
    :show-close="false"
  >
    <div class="fk-pop">
      <div class="close" @click="close"></div>
      <div class="fk-main">
        <div class="fk-pop-title">
          <div class="fk-icon"></div>
          <div class="fk-text">请写下您的反馈类型</div>
        </div>
        <div class="fk-input">
          <el-input
            v-model="tjParams.type"
            placeholder="请输入反馈的类型,留空则提交当前的问题文字"
          />
        </div>
      </div>
      <div class="fk-main">
        <div class="fk-pop-title">
          <div class="fk-icon"></div>
          <div class="fk-text">请写下您的问题描述</div>
        </div>
        <div class="fk-input">
          <textarea
            ref="textareaRef"
            v-model="tjParams.questionRemark"
            class="input-box-area"
            placeholder="请输入相关的问题描述"
            @input="autoResize"
            style="
              width: 9.19rem;
              min-height: 1.2rem;
              overflow-y: hidden;
               font-size: 0.16rem;
            "
          ></textarea>
        </div>
      </div>
      <div class="fk-main">
        <div class="fk-pop-title">
          <div class="fk-icon"></div>
          <div class="fk-text">上传文件</div>
        </div>
        <div class="fk-input">
          <el-upload
            ref="upload"
            class="upload-demo"
            :action="fileUrl"
            :on-success="handleSuccess"
            :show-file-list="false"
            :on-exceed="handleExceed"
            accept=".docx,.pptx,.txt,.xlsx,.xls,.csv,.json,.xml,.doc,.htm,.md"
            :headers="{
              Authorization: `Bearer ${token}`,
            }"
          >
            <template #trigger>
              <el-button type="primary" style="font-size: 0.16rem;">点击上传</el-button>
            </template>
          </el-upload>
          <div v-if="fileList.length" class="file-list">
            <div
              v-for="(file, index) in fileList"
              :key="index"
              class="file-lis-li"
            >
              <el-link :href="file.url" target="_blank">
                <el-icon><Document /></el-icon>{{ file.name }}
              </el-link>
              <el-button type="text" icon="Delete" @click="removeFile(index)">
              </el-button>
            </div>
          </div>
        </div>
      </div>
      <div class="fk-main">
        <div class="fk-pop-title">
          <div class="fk-icon"></div>
          <div class="fk-text">上传图片</div>
        </div>
        <div class="fk-input">
          <el-upload
            v-model:file-list="imgFileList"
            action="http://10.119.249.226:9410/upload"
            list-type="picture-card"
            :on-preview="handlePictureCardPreview"
            :on-remove="handleRemove"
            :on-success="imgHandleSuccess"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>

          <el-dialog v-model="dialogVisible">
            <img w-full :src="dialogImageUrl" alt="Preview Image" />
          </el-dialog>
        </div>
      </div>
      <div class="tijiao" @click="submit">
        <div class="tj-text">提交</div>
      </div>
    </div>

    <!-- <template #footer>
      <div class="dialog-footer">
        <el-button @click="chatStore.isShowFkPop = false">取消</el-button>
        <el-button type="primary" @click="chatStore.isShowFkPop = false">
          提交
        </el-button>
      </div>
    </template> -->
  </el-dialog>
</template>

<script lang="ts" setup>
import { nextTick, onMounted, ref } from "vue";
import { ElMessageBox } from "element-plus";
import { useChatStore } from "@/stores/chat";
import { genFileId } from "element-plus";
import { token } from "@/api/chatApi";
import api from "@/utils/api/api";
import { ElMessage } from "element-plus";
import marked from "@/utils/marked";
// 初次挂载时也适配一次高度
onMounted(() => {
  nextTick(() => autoResize());
});
const chatStore = useChatStore();
const tjParams: any = ref({});
const textareaRef = ref(null);
const fileList: any = ref([]);
const imgFileList: any = ref([]);

const dialogImageUrl = ref("");
const dialogVisible = ref(false);
const upload = ref();
const fileUrl: any = ref("http://10.119.249.226:9410/upload");
const handleRemove = (uploadFile: any, uploadFiles: any) => {
  console.log(uploadFile, uploadFiles);
};
const { msg } = defineProps<{
  msg: any;
}>();
const handlePictureCardPreview = (uploadFile: any) => {
  dialogImageUrl.value = uploadFile.url!;
  dialogVisible.value = true;
};
const handleClose = () => {
  chatStore.isShowFkPop = false;
  // ElMessageBox.confirm('Are you sure to close this dialog?')
  //   .then(() => {
  //     done()
  //   })
  //   .catch(() => {
  //   })
};
const autoResize = () => {
  const textarea: any = textareaRef.value;
  if (textarea) {
    textarea.style.height = "auto"; // 先清零高度，重新计算
    textarea.style.height = textarea.scrollHeight + "px";
  }
};
const handleExceed = (files: any) => {
  console.log("files", files);
  upload.value!.clearFiles();
  const file = files[0];
  file.uid = genFileId();
  upload.value!.handleStart(file);
  submitUpload();
};

const submitUpload = () => {
  upload.value!.submit();
};
const handleSuccess = (res: any, file: any) => {
  // console.log("res", res, file);
  fileList.value.push({
    name: file.name || "",
    upload_file_id: res.id || "",
    transfer_method: "local_file",
    type: "document",
    url: res.file_url,
  });
};
const imgHandleSuccess = (res: any, file: any) => {
  // console.log(imgFileList.value);
};
const removeFile = (index: any) => {
  fileList.value.splice(index, 1);
};
const close = () => {
  chatStore.isShowFkPop = false;
};
const submit = () => {
  let urlList: any = [...fileList.value, ...imgFileList.value]
    .map((item) => [item.url, item.response?.file_url])
    .flat()
    .filter(Boolean);
  let params: any = {};
  params.type = tjParams.value.type;
  params.questionRemark = tjParams.value.questionRemark;
  params.question = marked.parse(msg.query);
  params.content = marked.parse(msg.answer);
  params.fileUrls = urlList.join(",");
  console.log("params", params);
  api("chat.add", params).then((res) => {
    // ElMessage.success("感谢提供改进 的宝贵意见，我们将尽快优化改进。");
    tjParams.value = {};
    chatStore.isShowFkPop = false;
  });
};
</script>
<style lang="scss" scoped>
.fk-pop {
  background: #0c294b;
  border: 0.01rem solid #338ff6;
  color: #fff;
  padding: 0.28rem 0.3rem;
  width: 9.79rem;
  .close {
    height: 0.19rem;
    width: 0.19rem;
    background: url("@/assets/chat/close.png");
    position: absolute;
    right: -4.6rem;
    top: 0.1rem;
    cursor: pointer;
  }
  .fk-main {
    .fk-pop-title {
      display: flex;
      align-items: center;
      .fk-icon {
        width: 0.04rem;
        height: 0.18rem;
        background: #28a1fe;
      }
      .fk-text {
        margin-left: 0.05rem;
        font-size: 0.18rem;
      }
    }
    .fk-input {
      margin-top: 0.12rem;
      margin-bottom: 0.24rem;
      width: 9.19rem;
      .input-box-area {
        background: #0b2f57 !important;
        &:focus {
          border: 0.01rem solid #409eff; /* 更明显的边框颜色 */
          outline: none; /* 去除默认轮廓 */
        }
      }
    }
  }
}
.tijiao {
  display: flex;
  position: absolute;
  align-items: center;
  justify-content: center;
  bottom: 0.1rem;
  left: 4.2rem;
  width: 1.6rem;
  height: 0.46rem;
  background: #28a1fe;
  border-radius: 0.06rem 0.06rem 0.06rem 0.06rem;
  color: #fff;
  cursor: pointer;
  .tj-text {
    font-size: 0.16rem;
  }
}
.file-list {
  // margin-top: .1rem;
  list-style: none;
  padding: 0;
  padding: 0 !important;
  display: flex;
  margin-right: 0.3rem;
  margin-left: 0.1rem;
}
.file-lis-li {
  display: flex;
  align-items: center;
  gap: 0.1rem;
  margin-bottom: 0rem !important;
  a {
    color: #fff !important;
  }
}
.file-list .el-icon-document {
  color: #409eff;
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
::v-deep .el-input__inner {
  font-size: 0.16rem; /* 设置你需要的字号 */
}
// 1440x900
@media screen and (max-width: 1440px) {
  .fk-pop .close {
    background-size: cover;
    right: -2.8rem;
    top: 0.2rem;
  }
}
// 1366x768
@media screen and (max-width: 1366px) {
  .fk-pop .close {
    background-size: cover;
    right: -2.5rem;
    top: 0.2rem;
  }
}
// 1280x960
@media screen and (max-width: 1280px) {
  .fk-pop .close {
    background-size: cover;
    right: -2.1rem;
    top: 0.2rem;
  }
}
</style>
<style>
.el-dialog__header {
  padding: 0rem !important;
}
.el-dialog {
  padding: 0rem !important;
}
</style>
