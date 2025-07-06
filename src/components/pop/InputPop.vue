<template>
  <div class="input-pop" :style="positionStyle">
    <div class="close-button" @click="closePop"></div>
    <div v-show="chatStore.showMentionBox == 'noTypeError'">
      <div class="smart-water-title" v-if="!chatStore.isCShMention">
        <div class="icon-title">
          <img src="@/assets/chat/tsxx.png" alt="" />
        </div>
        <div class="title">水环境智查提示信息</div>
      </div>
      <div style="margin-bottom: 0.1rem" v-if="!chatStore.isCShMention">
        <div class="title-main">
          <div>
            当前未查询到数据，请参考资源目录以及分析方法参考示例提示词调整；当前问题已记录，将尽快优化。
          </div>
        </div>
      </div>
      <div class="pop-top">
        <div class="top-left">
          <div class="top-title">
            <div class="icon">
              <img src="@/assets/chat/zyml.png" alt="" />
            </div>
            <div class="title-text">资源目录</div>
          </div>
          <div class="top-left-echart">
            <div class="gx-echart" ref="chartRef"></div>
          </div>
        </div>
        <div class="top-right">
          <div class="top-title">
            <div class="icon">
              <img src="@/assets/chat/gnml.png" alt="" />
            </div>
            <div class="title-text">分析方法</div>
          </div>
          <ul>
            <li v-for="(item, index) in gnList" :key="index">
              <div class="index">
                {{ index + 1 }}
              </div>
              <div class="gn-title">
                {{ item.label }}
              </div>
            </li>
          </ul>
        </div>
      </div>
      <div class="pop-bottom">
        <div class="pop-bottom-top">
          <div class="sl-icon">
            <img src="@/assets/chat/zyml.png" alt="" />
          </div>
          <div class="bottom-title">
            {{
              chatStore.selectedXl == "空气质量智查" ? "大气环境" : "水环境"
            }}智查典型提示词示例如下：
          </div>
        </div>

        <ul>
          <li
            v-for="(itme, index) in chatStore.selectedXl == '空气质量智查'
              ? qsListDq
              : qsList"
            :key="index"
          >
            {{ index + 1 }}.
            <span style="margin-left: 0.05rem">{{ itme.label }}</span>
          </li>
        </ul>
      </div>
    </div>
    <div
      v-show="chatStore.showMentionBox == 'dataError'"
      style="height: 0.8rem"
    >
      <div class="smart-water-title" v-if="!chatStore.isCShMention">
        <div class="icon-title">
          <img src="@/assets/chat/tsxx.png" alt="" />
        </div>
        <div class="title">水环境智查提示信息</div>
      </div>
      <div style="margin-top: 0.1rem; margin-left: 0.3rem">
        数据查询错误，当前问题已记录，将尽快优化。
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from "vue";
import * as echarts from "echarts";
import { useChatStore } from "@/stores/chat";
onMounted(() => {
  renderZyml();
});
const chartRef = ref(null);
let chartInstance = null;
const chatStore = useChatStore();
const treeData = ref({
  name: "水环境",
  children: [
    {
      name: "地表水",
      children: [
        { name: "断面基本信息" },
        { name: "河流基本信息" },
        { name: "饮用水源地" },
        { name: "手工监测数据" },
        { name: "自动监测数据" },
        { name: "预测数据" },
      ],
    },
    {
      name: "涉水污染源",
      children: [
        { name: "污水处理厂" },
        { name: "工业园区" },
        { name: "入河排口" },
        { name: "畜禽养殖" },
        { name: "工业企业" },
      ],
    },
  ],
});
const gnList: any = ref([
  {
    label: "条件查询",
  },
  {
    label: "范围查询",
  },
  {
    label: "数量统计",
  },
  {
    label: "最值查询",
  },
  {
    label: "模糊查询",
  },
  {
    label: "超标分析",
  },
  {
    label: "碧水日历",
  },
]);
const qsList: any = ref([
  {
    label: "统计2025年3月自动监测中玉滩水库断面超标的天数?",
  },
  {
    label: "生成玉滩水库断面2024年5月的碧水日历图?",
  },
  {
    label: "2024年手工监测数据中总磷最大值是几月?",
  },
  {
    label: "2025年5月23日超标的国考断面有哪些?",
  },
]);
const treeDataDq: any = ref({
  name: "大气环境",
  children: [
    { name: "区县空气质量" },
    { name: "站点空气质量" },
    { name: "站点案例特征分析" },
    { name: "空气质量趋势分析" },
  ],
});
const qsListDq: any = ref([
  {
    label: "重庆市昨日空气质量怎么样?",
  },
  {
    label: "昨日PM2.5浓度最高的区县是哪个?",
  },
  {
    label: "昨日PM2.5浓度最高站点是哪个?",
  },
]);
const positionStyle = computed(() => {
  return chatStore.messages.length ? { bottom: ".85rem" } : { top: ".5rem" };
});
const renderZyml = () => {
  chartInstance = echarts.init(chartRef.value);
  const option = {
    tooltip: {
      trigger: "item",
      triggerOn: "mousemove",
    },
    series: [
      {
        type: "tree",
        data: [
          chatStore.selectedXl == "空气质量智查"
            ? treeDataDq.value
            : treeData.value,
        ],
        top: "5%",
        left: "20%",
        bottom: "5%",
        right: "20%",
        symbolSize: 14,
        label: {
          position: "left",
          verticalAlign: "middle",
          align: "right",
          fontSize: 14,
          fontFamily: "sans-serif",
          fontWeight: "normal",
          fontStyle: "normal",
          color: "#fff",
        },
        leaves: {
          label: {
            position: "right",
            verticalAlign: "middle",
            align: "left",
            fontSize: 14,
            fontFamily: "sans-serif",
            fontWeight: "normal",
            fontStyle: "normal",
            color: "#fff",
          },
        },
        expandAndCollapse: true,
        animationDuration: 500,
        animationDurationUpdate: 750,
      },
    ],
  };
  chartInstance.setOption(option);
};
const closePop = () => {
  chatStore.showMentionBox = "";
};
watch(
  () => chatStore.selectedXl,
  (newVal, oldVal) => {
    if (newVal == "空气质量智查") {
    }
  }
);
</script>
<style scoped lang="scss">
.input-pop {
  color: #fff;
  background: #0d4170;
  border: 0.01rem solid #338ff6;
  border-radius: 0.08rem;
  padding: 0.09rem 0.15rem;
  position: absolute;
  // top: .5rem;
  width: 100%;
  .pop-top {
    width: 100%;
    display: flex;
    justify-content: space-between;
    margin-top: 0.05rem;
    .top-title {
      display: flex;
      font-size: 0.16rem;
      padding-left: 0.3rem;
      align-items: center;
      .icon {
      }
      .title-text {
        margin-left: 0.04rem;
      }
    }
    .top-left {
      .top-left-echart {
        .gx-echart {
          width: 7rem;
          height: 2.8rem;
        }
      }
    }
    .top-right {
      display: flex;
      flex-direction: column;
      margin-left: 0.08rem;
      margin-right: 1rem;
      ul {
        margin-top: 0.1rem;
        li {
          padding: 0.09rem 0.18rem;
          display: flex;
          border-radius: 0.02rem;

          // 奇数行背景
          &:nth-child(odd) {
            background-color: rgba(40, 161, 254, 0.3);
          }

          // 偶数行背景
          &:nth-child(even) {
            background-color: rgba(40, 161, 254, 0.1);
          }

          .index {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 0.2rem;
            height: 0.2rem;
            border-radius: 50%;
            background-color: #22b2ff;
          }
          .gn-title {
            margin-left: 0.18rem;
          }
        }
      }
    }
  }
  .pop-bottom {
    background: #338ff6;
    margin-top: 0.02rem;
    padding: 0.08rem 0.15rem;

    ul {
      background: #004a80;
      margin-top: 0.08rem;
      max-height: 0.92rem;
      overflow-y: auto;
      li {
        padding: 0.03rem 0.08rem;
      }
    }
    .pop-bottom-top {
      display: flex;
      align-items: center;
    }
    .sl-icon {
      margin-left: 0.04rem;
    }
    .bottom-title {
      margin-left: 0.04rem;
    }
  }
  .smart-water-title {
    display: flex;
    align-items: center;
    font-size: 0.18rem;
    .icon-title {
      display: flex;
      align-items: center;
      margin-left: 0.04rem;
    }
    .title {
      margin-left: 0.04rem;
    }
  }
}
.ext-class {
  top: 0rem !important;
  bottom: 0.8rem !important;
}
.title-main {
  div {
    margin-left: 0.3rem;
    margin-top: 0.1rem;
  }
}
.close-button {
  position: absolute;
  right: 0.2rem;
  width: 0.24rem;
  height: 0.24rem;
  top: 0.12rem;
  cursor: pointer;
  background-image: url("@/assets/chat/gb-mr.png");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  &:hover {
    background-image: url("@/assets/chat/gb-xz.png");
  }
}
</style>
