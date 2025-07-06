export default {
  mounted(el: HTMLElement) {
    el.style.position = "absolute";
    el.style.cursor = "move";

    let offsetX = 0;
    let offsetY = 0;
    let isDragging = false;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;

      // 防止跳动：用 offsetLeft 和 offsetTop 来算差值
      offsetX = e.clientX - el.offsetLeft;
      offsetY = e.clientY - el.offsetTop;

      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;

      let x = e.clientX - offsetX;
      let y = e.clientY - offsetY;

      // 限制在窗口内
    //   const maxX = window.innerWidth - el.offsetWidth;
    //   const maxY = window.innerHeight - el.offsetHeight;

    //   x = Math.max(0, Math.min(x, maxX));
    //   y = Math.max(0, Math.min(y, maxY));

      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    };

    const onMouseUp = () => {
      isDragging = false;
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    el.addEventListener("mousedown", onMouseDown);

    // 为了解绑时能移除监听
    (el as any)._onMouseDown = onMouseDown;
  },

  unmounted(el: HTMLElement) {
    el.removeEventListener("mousedown", (el as any)._onMouseDown);
  },
};
