<template>
  <div>
    <UmoEditor v-model="content" v-if="content" />

    <div class="btns">
      <button @click="saveContent" class="save-btn">保存</button>
      <button @click="downloadHTML" class="download-btn">下载 HTML</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";

const content = ref("");

onMounted(async () => {
  const res = await fetch(
    "http://10.119.249.226:9000/ai-word/06b7082e-bbd2-4c3f-afb5-c10a8a9bcb4d.txt"
  );
  const raw = await res.text();
  content.value = parseDoc(raw);
  console.log("content.value", content.value);
});

// 保存内容
function saveContent() {
  console.log("保存内容：", content.value);
  // 可调用后端接口保存
}
function parseDoc(text: string) {
  if (text.trim().startsWith("<")) {
    return text; // 是 HTML
  } else {
    return `<p>${text.replace(/\n/g, "</p><p>")}</p>`; // 纯文本自动转段落
  }
}

// 下载 HTML 文件
function downloadHTML() {
  const blob = new Blob([content.value], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "我的文档.html";
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<style scoped>
.btns {
  margin-top: 1rem;
  display: flex;
  gap: 10px;
}
.save-btn,
.download-btn {
  padding: 0.5rem 1rem;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.download-btn {
  background-color: #67c23a;
}
</style>
