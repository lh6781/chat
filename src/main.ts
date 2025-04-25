import "./assets/main.scss";
import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "./App.vue";
import router from "./router";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import { useUmoEditor } from "@umoteam/editor";
const app = createApp(App);
app.use(createPinia());
app.use(router);
app.use(ElementPlus);
app.use(useUmoEditor, {
  // 配置项
  // ...
});
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}
app.mount("#app");
