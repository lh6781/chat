function setRootFontSize() {
  const baseWidth = 1920; // 设计稿宽度
  const html = document.documentElement;
  const width = html.clientWidth;
  html.style.fontSize = (width / baseWidth) * 100 + "px"; // 100px = 1rem
}
setRootFontSize();
window.addEventListener("resize", setRootFontSize);
