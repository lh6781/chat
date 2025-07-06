import { useChatStore, useUserStore } from "@/stores/chat";
import marked from "@/utils/marked";
import mermaid from "mermaid";
import { renderCalendarCharts } from "./functionUtils";
// 渲染Markdown、公式和Mermaid图表
export function renderContent(text, targetElement) {
  try {
    text = cleanMarkdownImageSyntax(text);
    // 步骤1: 保护公式和Mermaid代码
    const { protectedText, placeholders } = protectContent(text);

    // 步骤2: 渲染Markdown
    const markedOptions = {
      gfm: true,
      breaks: true,
      pedantic: false,
      sanitize: false,
      smartLists: true,
      smartypants: false,
    };
    const html = marked.parse(protectedText, markedOptions);

    // 步骤3: 还原公式和Mermaid代码
    const finalHtml = restoreContent(html, placeholders);
    // 步骤4: 输出渲染结果
    targetElement.innerHTML = finalHtml;

    // 步骤5: 触发MathJax重新渲染页面中的公式
    if (window.MathJax) {
      MathJax.typesetPromise([targetElement]).catch(function (err) {
        console.error("MathJax错误:", err);
        targetElement.innerHTML += `<div style="color:red; margin-top:10px;">公式渲染错误: ${err.message}</div>`;
      });
    }
    // console.log('mermaid',mermaid)
    // 步骤6: 渲染Mermaid图表
    try {
      mermaid.run({ nodes: targetElement.querySelectorAll(".mermaid") });
    } catch (mermaidError) {
      console.error("Mermaid错误:", mermaidError);
      targetElement.innerHTML += `<div style="color:red; margin-top:10px;">图表渲染错误: ${mermaidError.message}</div>`;
    }
  } catch (error) {
    console.error("渲染错误:", error);
    return;
    targetElement.innerHTML = `<div style="color:red;">渲染失败: ${error.message}</div>`;
  }
}
// 保护公式标记和Mermaid代码，防止被Markdown解析器修改
function protectContent(text) {
  // 使用唯一标识符创建占位符
  const placeholder = (id) => `PLACEHOLDER_${id}`;
  let placeholders = [];
  let counter = 0;

  // 替换函数
  function replaceMath(match) {
    const id = counter++;
    placeholders.push({ id, content: match, type: "math" });
    return placeholder(id);
  }

  // 替换Mermaid代码块
  function replaceMermaid(match, p1, p2) {
    const id = counter++;
    placeholders.push({ id, content: p1, type: "mermaid" });
    return `${placeholder(id)}`;
  }

  // 先处理Mermaid代码块
  let protectedText = text.replace(
    /```mermaid\n([\s\S]*?)```/g,
    replaceMermaid
  );

  // 再替换所有公式为占位符
  protectedText = protectedText
    .replace(/\\?\\\[([\s\S]*?)\\?\\\]/g, replaceMath)
    .replace(/\\?\\\(([\s\S]*?)\\?\\\)/g, replaceMath)
    .replace(/\$\$([\s\S]*?)\$\$/g, replaceMath)
    .replace(/(?<!\$)\$(?!\$)((?:\\.|[^\$\\])+)\$/g, replaceMath)
    .replace(/\\begin\{([^}]+)\}([\s\S]*?)\\end\{\1\}/g, replaceMath);

  return { protectedText, placeholders };
}

// 还原占位符内容
function restoreContent(html, placeholders) {
  let result = html;

  for (const { id, content, type } of placeholders) {
    const placeholder = new RegExp(`PLACEHOLDER_${id}`, "g");

    if (type === "math") {
      // 还原数学公式
      result = result.replace(placeholder, content);
    } else if (type === "mermaid") {
      // 为Mermaid图表创建容器
      result = result.replace(
        placeholder,
        `<div class="mermaid">${content}</div>`
      );
    }
  }

  return result;
}
export function renderAllMessages() {
  const chatStore = useChatStore();
  const { messages, output } = chatStore;
  for (let i = 0; i < Math.min(messages.length, output.length); i++) {
    const msg = messages[i];
    const el = output[i];
    if (el) {
      renderContent(msg.text, el);
      if (msg.calendarData) {
        renderCalendarCharts(msg.calendarData);
      }
    }
  }
}
export function extractAndFormatNodes(text: string): {
  nodes: { title: string; description: string }[];
  cleanText: string;
  flag?: any;
} {
  const nodes: { title: string; description: string }[] = [];
  const cleanText = text.replace(/<node>([^<]*)<\/node>?/g, (_, content) => {
    nodes.push({ title: content, description: "" });
    return "";
  });
  const chatStore = useChatStore();
  chatStore.updateLastMessage({
    text: cleanText,
    steps: nodes,
    activeIndex: nodes.length - 1,
  });

  // chatStore.activeIndex = nodes.length - 1;
  return { nodes, cleanText };
}

export function countNodeTags(text: string): number {
  const matches = text.match(/<node>[^<]*<\/node>/g);
  return matches ? matches.length : 0;
}
// 处理think标签
export function convertThinkTagToDetails(html: string): string {
  return html
    .replace(
      /<think>/gi,
      '<details style="color:gray;background-color: #f8f8f8;padding: 8px;border-radius: 4px;" open><summary>Thinking...</summary>'
    )
    .replace(/<\/think>/gi, "</details>");
}
// 处理图片不显示
function cleanMarkdownImageSyntax(md: string): string {
  return md.replace(/`(!\[[^\]]*\]\([^)]+\))`/g, "$1");
}
// 提取链接
export function extractFileUrl(html: any): string {
  const match = html.match(/href="(http[^"]+\.(docx|pdf))"/i);
  return match ? match[1] : "";
}
