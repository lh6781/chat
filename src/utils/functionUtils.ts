import * as echarts from "echarts";
import { useChatStore, useUserStore } from "@/stores/chat";
var categoryMap: any = {
  1: "I类",
  2: "II类",
  3: "III类",
  4: "IV类",
  5: "V类",
  6: "劣V类",
};
var colors = ["#A8E6CE", "#66CDAA", "#FFD700", "#FFA500", "#FF6347", "#DC143C"];
export function extractDayCalendarAndCleanText(
  markdownText: string,
  messagesIndex: number
) {
  const regex = /<dayCalendar>([\s\S]*?)<\/dayCalendar>/g;
  let calendarData: any[] = [];
  let matchIndex = 0;

  const cleanedText = markdownText
    .replace(regex, (match, json) => {
      try {
        const parsed = JSON.parse(json);

        // 处理空数组或空对象的情况
        const isEmptyArray = Array.isArray(parsed) && parsed.length === 0;
        const isEmptyObject =
          parsed && typeof parsed === "object" && !Array.isArray(parsed) && Object.keys(parsed).length === 0;

        if (isEmptyArray || isEmptyObject) {
          return ""; // 空内容直接忽略
        }

        if (Array.isArray(parsed)) {
          const id = `calendar-chart-${messagesIndex}-${matchIndex++}`;
          calendarData.push({
            data: parsed,
            id,
            messageIndex: messagesIndex,
          });

          // 计算图表高度
          const seriesCount = parsed.length;
          let height = 300;
          if (seriesCount === 2) {
            height = 400;
          } else if (seriesCount > 2) {
            height = seriesCount * 160;
          }

          return `<div id="${id}" style="width: 100%; height: ${height}px;"></div>`;
        }
      } catch (e) {
        console.error("JSON 解析失败:", e);
      }
      return ""; // 出错时移除标签内容
    })
    .trim();

  return { calendarData, cleanedText };
}
export function mergeCalendarData(calendarData: any[]): any[] {
  const yearMap = new Map<string, any[]>();

  for (const group of calendarData) {
    for (const item of group.data || []) {
      const year = item.name.substring(0, 4);
      if (!yearMap.has(year)) {
        yearMap.set(year, []);
      }
      yearMap.get(year)?.push(item);
    }
  }

  const result: any[] = [];
  let index = 0;
  for (const [year, data] of yearMap.entries()) {
    result.push({
      id: `calendar-${year}`,
      messageIndex: calendarData[0]?.messageIndex ?? 0,
      data,
    });
    index++;
  }

  return result;
}
export function buildCalendarAndSeries(indexGroup: any[]) {
  const calendar = [];
  const series = [];
  for (let i = 0; i < indexGroup.length; i++) {
    const group = indexGroup[i];
    const dataArray = group.data;

    if (!Array.isArray(dataArray) || dataArray.length === 0) continue;

    // 默认使用第一个项的 name 字段确定年份
    const year = dataArray[0].name.substring(0, 4);

    calendar.push({
      range: year,
      cellSize: [15, 15],
      left: 70,
      right: 30,
      top: 100 + 140 * i,
      yearLabel: {
        show: true,
        formatter: year,
        textStyle: { color: "#fff", fontSize: 14 },
        margin: 30,
      },
      monthLabel: {
        nameMap: "cn",
        fontSize: 10,
        margin: 5,
        textStyle: { color: "#fff" },
      },
      dayLabel: {
        firstDay: 1,
        nameMap: ["日", "一", "二", "三", "四", "五", "六"],
        fontSize: 10,
        margin: 5,
        textStyle: { color: "#fff" },
      },
      itemStyle: {
        borderColor: "#ccc",
        borderWidth: 1,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: "#000000",
          width: 1,
          type: "solid",
        },
      },
    });
    series.push({
      type: "heatmap",
      coordinateSystem: "calendar",
      calendarIndex: i,
      // data: dataArray.map((d: any) => [d.name, d.value]), // ? 保持这种格式
      data: dataArray[0].value,
      label: {
        show: true,
        formatter: (params: any) => {
          if (params.value && params.value[0]) {
            const date = new Date(params.value[0]);
            return date.getDate().toString();
          }
          return "";
        },
        fontSize: 8,
        color: "#333333",
      },
      tooltip: {
        formatter: (params: any) => {
          if (params.value && params.value.length === 2) {
            return `${params.value[0]}<br/>水质：${
              categoryMap[params.value[1]]
            }`;
          }
          return "";
        },
      },
    });
  }
  return { calendar, series };
}
export function getOption(markdownText: any, messagesIndex: any) {
  const { calendarData, cleanedText } = extractDayCalendarAndCleanText(
    markdownText,
    messagesIndex
  );

  // 合并 calendarData
  const mergedIndexGroup = mergeCalendarData(calendarData);

  // 生成 calendar 和 series
  const { calendar, series } = buildCalendarAndSeries(mergedIndexGroup);

  const option = {
    tooltip: { position: "top" },
    visualMap: {
      type: "piecewise",
      orient: "horizontal",
      left: "center",
      top: 50,
      itemWidth: 15,
      itemHeight: 15,
      itemGap: 10,
      textStyle: { fontSize: 12, color: "#fff" },
      pieces: [
        { value: 1, label: "I类", color: colors[0] },
        { value: 2, label: "II类", color: colors[1] },
        { value: 3, label: "III类", color: colors[2] },
        { value: 4, label: "IV类", color: colors[3] },
        { value: 5, label: "V类", color: colors[4] },
        { value: 6, label: "劣V类", color: colors[5] },
      ],
      show: true,
    },
    toolbox: {
      show: true,
      top: 20,
      right: 20,
      iconStyle: {
        color: '#ffffff',      // 默认状态下图标颜色（改成白色）
        borderColor: '#ffffff' // 图标边框颜色（可选）
      },
      emphasis: {
        iconStyle: {
          color: '#ffff66'      // 鼠标悬停时变成浅黄色，也可用 '#fff'
        }
      },
      feature: {
        saveAsImage: {
          show: true,
          type: 'png',
          name: 'chart-image',
          title: '保存为图片',
          backgroundColor: '#005aaa' // 保证导出图像背景也是蓝色
        }
      }
    },
    calendar,
    series,
  };
  return { calendarData, cleanedText, option };
}
/**
 * 渲染日历图表
 * @param {Array} calendarData - 含有 id 的日历图数据数组
 */
export function renderCalendarCharts(calendarData: any[]) {
  const chatStore = useChatStore();
  calendarData.forEach((item) => {
    const dom = document.getElementById(item.id);
    if (!dom) {
      console.warn(`未找到 DOM 元素: ${item.id}`);
      return;
    }

    const message = chatStore.messages[item.messageIndex];
    if (!message || !message.option) {
      console.warn(
        `未找到对应的 message 或 option: index=${item.messageIndex}`
      );
      return;
    }
    const myChart = echarts.init(dom);
    myChart.setOption(message.option); // 使用对应消息的 option
    window.addEventListener("resize", () => myChart.resize());
  });
}
