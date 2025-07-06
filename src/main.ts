import "./polyfills/object-hasOwn";
if (!Array.prototype.at) {
  Array.prototype.at = function (index) {
    return index < 0 ? this[this.length + index] : this[index];
  };
}
import "core-js/es/array/at";
import "./assets/main.scss";
import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "./App.vue";
import router from "./router";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import * as echarts from "echarts";
import marked from "./utils/marked";
import draggable from "@/directives/draggable";
import '@/utils/resize'
// import markedKatex from "marked-katex-extension";
// import "katex/dist/katex.min.css";
// import { marked } from "marked";
// 添加 katex 插件

const app = createApp(App);
app.directive("draggable", draggable);
app.use(createPinia());
app.use(router);
app.use(ElementPlus);
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}
// app.config.globalProperties.$marked = marked
app.mount("#app");
