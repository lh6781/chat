<template>
  <div class="notice">
    <div class="zxyh" v-if="userList.length">
      <div class="yuan"></div>
      <div class="yh">在线用户数</div>
      <div class="sl">{{ userList.length }}</div>
    </div>

    <div class="gg" @click="drawer = true">
      <div class="laba"></div>
      <div style="color: #f1f6ff; font-size: 0.12rem; margin-left: 6px">
        <span>公告</span>
      </div>
    </div>

    <div class="help" @click="helpDrawer = true">
      <div class="hlep-icon">
        <img src="@/assets/chat/help.png" alt="" />
      </div>
      <div class="help-text"><span>帮助</span></div>
    </div>
    <el-drawer
      v-model="drawer"
      title="I am the title"
      :with-header="false"
      class="markdown"
    >
      <div v-html="content" class="markdown-body"></div>
    </el-drawer>
    <el-drawer
      v-model="helpDrawer"
      title="I am the title"
      :with-header="false"
      class="markdown"
      size="800px"
    >
      <el-table
        :data="tableData"
        border
        style="width: 100%"
        :span-method="arraySpanMethod"
      >
        <el-table-column prop="category" label="问题分类举例" />
        <el-table-column prop="type" label="类型分类" />
        <el-table-column prop="subType" label="子类型分类" />
        <el-table-column prop="detail" label="明细项" width="400"/>
      </el-table>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import marked from "@/utils/marked";
import api from "@/utils/api/api";

onMounted(() => {
  getList();
});
const drawer: any = ref(false);
const content: any = ref(`
## ⚠️ 重要提示
<div class="notice-box" style="color: #d32f2f; background-color: #ffebee; padding: 12px; border-radius: 4px; border-left: 4px solid #d32f2f; margin: 16px 0;">
 目前暂只支持水环境查询
</div>

# 2025-5-19~2025-5-24优化内容
1. 智答：新增DeepSeek问答、公文写作（模拟附件）、流程图生成、文档上传问答、图片上传问答。
1. 智查：水环境智查（输入@可查看数据覆盖范围及数据分析方法）、断面污染成因分析【未覆盖数据自动记录、错误回答可反馈】；新增意图识别和问题分类优化；新增河流、流域区县的面源分析；新增湖库断面水质数据查询。
1. 智成：水环境日报月报生成。
1. 界面适配不同屏幕分辨率。
1. admin用户统计当前在线用户数。
1.  在博沃门户上的单点登录应用集成。

# 2025-5-12~2025-5-17优化内容
## 优化内容 
1. 界面与交互优化  
1. 图表展示优化  

## 更新内容 
1. 新增问题反馈功能  
1. 新增 机器人可拖动  
1. 新增公式展示渲染  
1. 新增智能体内部进度状态展示
`);

content.value = marked.parse(content.value);

content.value = marked.parse(content.value);
const userList: any = ref("");
const getList = () => {
  api("chat.list", {}).then((res) => {
    userList.value = res.rows || [];
  });
};
const helpDrawer: any = ref(false);

const tableData = reactive([
  {
    category: "问题分类举例",
    type: "地表水",
    subType: "断面基本信息",
    detail: "条件查询 - 如：玉滩水库断面属于哪个区县",
  },
  {
    category: "问题分类举例",
    type: "地表水",
    subType: "断面基本信息",
    detail: "范围查询-如：查询六剑滩5公里内的所有断面名称",
  },
  {
    category: "问题分类举例",
    type: "地表水",
    subType: "断面基本信息",
    detail: "数量统计-如：查询万州区有多少国考断面",
  },
  {
    category: "问题分类举例",
    type: "地表水",
    subType: "河流基本信息",
    detail: "数量统计-如：查询綦江区有多少河流",
  },

  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "饮用水源地",
    detail: "最值查询-如：查询服务人口最大的饮用水源地",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "饮用水源地",
    detail: "范围查询-如：查找日供水量超过10000吨/天的饮用水源地",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "饮用水源地",
    detail: "数量统计-如：查询东温泉镇有多少个水源地",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "饮用水源地",
    detail: "范围查询-如：查询石桥沟水库水源地5公里内有多少水源地",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "饮用水源地",
    detail: "条件查询-如：查询团结水库大兴水厂水源地属于那条河是什么类型",
  },

  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "手工监测数据",
    detail: "条件查询-如：2025年1月手工监测当月和累积水质等级是多少",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "手工监测数据",
    detail: "条件查询-如：2025年1月手工监测当月和累积水质等级是多少",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "手工监测数据",
    detail: "模糊查询-如：2025年1月手工监测中总磷的值包含5的断面有哪些",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "手工监测数据",
    detail: "数量统计-如：2024年手工监测数据中总磷超标的多少",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "手工监测数据",
    detail: "超标分析-如：2025年1月手工监测超标的断面分析",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "手工监测数据",
    detail: "均值分析-如：2024年手工监测数据中总磷的均值是多少",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "手工监测数据",
    detail: "最值查询-如：2024年手工监测数据中总磷最大值是几月",
  },

  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "自动监测数据",
    detail: "条件查询-如：查询2025年1月1日玉滩水库断面的pH值、溶解氧监测值",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "自动监测数据",
    detail: "均值分析-如：分析2025年1月自动监测玉滩水库断面总磷的平均值",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "自动监测数据",
    detail: "数量统计-如：统计2025年1月玉滩水库断面超过考核目标的天数",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "自动监测数据",
    detail: "最值查询-如：2025年1月玉滩水库自动监测水质等级最高是多少",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "自动监测数据",
    detail: "数量统计-如：2025年1月玉滩水库自动监测水质等级为IV类有多少天",
  },

  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "预测数据",
    detail:
      "条件查询-如：查询2025年1月1日玉滩水库断面的高锰酸盐指数、氨氮预测值",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "预测数据",
    detail: "均值分析-如：分析2025年1月玉滩水库断面总磷的平均预测值",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "预测数据",
    detail: "数量统计-如：统计2025年1月玉滩水库断面预测水质等级超过III类的天数",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "预测数据",
    detail: "最值查询-如：2025年1月玉滩水库断面预测水质等级的最低值",
  },

  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "污水处理厂",
    detail: "数量统计-如：按区县统计污水处理厂数量",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "污水处理厂",
    detail: "最值查询-如：查询服务人口最大的污水处理厂",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "污水处理厂",
    detail: "对比查询-如：查询实际处理能力最接近设计处理能力的污水处理厂",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "污水处理厂",
    detail: "条件查询-如：按村（社区）查询污水处理厂信息",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "污水处理厂",
    detail: "范围查询-如：查询九龙坡西彭污水处理厂5公里内的所有污水处理厂",
  },

  {
    category: "数量查询-如：查询主导产业类型最多的工业园区",
    type: "涉水污染源",
    subType: "工业园区",
    detail: "最值查询-如：查询服务人口最大的污水处理厂",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "工业园区",
    detail: "条件查询-如：北碚区的所有工业园区有多少",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "工业园区",
    detail: "统计查询-如：统计每个区县中工业园区的数量",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "工业园区",
    detail: "范围查询-如：查询重庆涪陵工业园区1000公里内有的所有工业园区",
  },

  {
    category: "数量查询-如：查询主导产业类型最多的工业园区",
    type: "涉水污染源",
    subType: "入河排口",
    detail: "数量查询-如：查询太原镇的入河排口有多少个",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "入河排口",
    detail: "条件查询-如：查询彭水县的入河排口有哪些",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "入河排口",
    detail: "统计查询-如：统计每个区县的排口数量",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "入河排口",
    detail:
      "范围查询-如：查询潼南区米心镇污水处理厂入河排污口1000公里内所有工业园区",
  },

  {
    category: "数量查询-如：查询主导产业类型最多的工业园区",
    type: "涉水污染源",
    subType: "畜禽养殖",
    detail: "数量查询-如：查询黔江区的养殖场有多少个",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "畜禽养殖",
    detail: "条件查询-如：查询洞塘柏桥养鸡场的畜禽种类有哪些",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "畜禽养殖",
    detail: "模糊查询-如：查询包含公司名称的养殖场有哪些",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "畜禽养殖",
    detail: "范围查询-如：查询洞塘柏桥养鸡场1000公里内所有养殖场",
  },

  {
    category: "数量查询-如：查询主导产业类型最多的工业园区",
    type: "涉水污染源",
    subType: "工业企业",
    detail: "数量统计-如：统计企业总数",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "工业企业",
    detail: "对比查询-如：查询注册地址与经营地址不同的企业",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "工业企业",
    detail: "条件查询-如：查询重庆铭庭包装印刷有限公司的详细地址是什么",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "工业企业",
    detail: "模糊查询-如：查询名称包含工厂的工业企业有哪些",
  },
  {
    category: "问题分类举例",
    type: "涉水污染源",
    subType: "工业企业",
    detail: "范围查询-如：查询重庆明冠鞋业有限公司1000公里内所有公司",
  },
]);
function arraySpanMethod({ row, rowIndex, columnIndex }) {
  // 合并“问题分类举例”列（所有行合并）
  if (columnIndex === 0) {
    return rowIndex === 0
      ? { rowspan: tableData.length, colspan: 1 }
      : { rowspan: 0, colspan: 0 };
  }

  // 动态合并“类型分类”列
  if (columnIndex === 1) {
    // 检查是否是该类型的首行
    if (rowIndex > 0 && tableData[rowIndex - 1].type === row.type) {
      return { rowspan: 0, colspan: 0 };
    }
    // 计算连续相同类型的行数
    let span = 1;
    for (let i = rowIndex + 1; i < tableData.length; i++) {
      if (tableData[i].type === row.type) span++;
      else break;
    }
    return { rowspan: span, colspan: 1 };
  }

  // 动态合并“子类型分类”列
  if (columnIndex === 2) {
    // 检查是否是该子类型的首行
    if (rowIndex > 0 && tableData[rowIndex - 1].subType === row.subType) {
      return { rowspan: 0, colspan: 0 };
    }
    // 计算连续相同子类型的行数
    let span = 1;
    for (let i = rowIndex + 1; i < tableData.length; i++) {
      if (tableData[i].subType === row.subType) span++;
      else break;
    }
    return { rowspan: span, colspan: 1 };
  }

  // 其他列不合并
  return { rowspan: 1, colspan: 1 };
}
</script>
<style scoped lang="scss">
.notice {
  position: absolute;
  right: 0.3rem;
  z-index: 10000;
  display: flex;
}
.zxyh {
  color: #f1f6ff;
  font-size: 0.12rem;
  margin-right: 0.1rem;
  display: flex;
  align-items: center;
  .yuan {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: #25f1ab;
  }
  .yh {
    margin-left: 6px;
  }
  .sl {
    color: #25f1ab;
    margin-left: 6px;
  }
}
.gg {
  display: flex;
  cursor: pointer;
  .laba {
    cursor: pointer;
    width: 0.15rem;
    aspect-ratio: 215 / 200;
    background: url("@/assets/chat/laba2.png") no-repeat center;
    background-size: contain;
    top: 0.2rem;
  }
}
.help {
  display: flex;
  margin-left: 6px;
  align-items: center;
  cursor: pointer;
  .hlep-icon {
    img {
      width: 0.14rem;
      height: 0.14rem;
    }
  }
  .help-text {
    font-size: 0.12rem;
    color: #f1f6ff;
    margin-left: 6px;
  }
}

:deep(.markdown-body) {
  font-size: 0.14rem;
  line-height: 1.6;
  color: #333;

  h1,
  h2,
  h3 {
    margin: 0.16rem 0 0.08rem;
    font-weight: bold;
  }

  h1 {
    font-size: 0.2rem;
  }

  h2 {
    font-size: 0.18rem;
  }

  p {
    margin: 0.08rem 0;
  }

  ol {
    list-style: decimal;
    margin: 0.08rem 0 0.08rem 0.2rem;
    padding-left: 0;
  }

  ul {
    list-style: disc;
    margin: 0.08rem 0 0.08rem 0.2rem;
    padding-left: 0;
  }

  li {
    margin-bottom: 0.04rem;
  }
  ul,
  li {
    list-style-type: auto !important;
    padding: 0;
    margin: 0;
  }
}
</style>
