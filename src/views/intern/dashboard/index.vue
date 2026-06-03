<template>
  <div class="dashboard-page">
    <el-card shadow="hover" class="filter-card">
      <el-form :inline="true">
        <el-form-item label="统计时间">
          <el-date-picker
            v-model="dateRange"
            value-format="YYYY-MM-DD HH:mm:ss"
            type="datetimerange"
            range-separator="-"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            style="width: 360px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="getDashboard">查询</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <section class="metric-grid">
      <el-card v-for="metric in metrics" :key="metric.key" shadow="hover" class="metric-card">
        <div class="metric-card__label">{{ metric.label }}</div>
        <div class="metric-card__value">{{ metric.value }}</div>
        <div class="metric-card__note">{{ metric.note }}</div>
      </el-card>
    </section>

    <section class="chart-grid">
      <el-card shadow="hover" class="chart-card chart-card--wide">
        <template #header>
          <span>每周投递趋势</span>
        </template>
        <div ref="weeklyTrendChartRef" class="chart-box"></div>
      </el-card>

      <el-card shadow="hover" class="chart-card">
        <template #header>
          <span>城市岗位数量</span>
        </template>
        <div ref="cityChartRef" class="chart-box"></div>
      </el-card>

      <el-card shadow="hover" class="chart-card">
        <template #header>
          <span>技术栈岗位数量</span>
        </template>
        <div ref="techChartRef" class="chart-box"></div>
      </el-card>

      <el-card shadow="hover" class="chart-card chart-card--wide">
        <template #header>
          <span>公司类型投递分布</span>
        </template>
        <div ref="companyTypeChartRef" class="chart-box"></div>
      </el-card>
    </section>
  </div>
</template>

<script setup name="InternDashboard" lang="ts">
import * as echarts from 'echarts';
import { getInternDashboard } from '@/api/intern/dashboard';
import { DashboardChartItem, DashboardQuery, DashboardVO } from '@/api/intern/dashboard/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const dateRange = ref<[string, string] | []>([]);
const dashboard = ref<DashboardVO>({
  totalApplications: 0,
  appliedCount: 0,
  interviewCount: 0,
  offerCount: 0,
  rejectedCount: 0,
  replyRate: 0,
  interviewRate: 0,
  offerConversionRate: 0,
  cityJobCounts: [],
  techStackJobCounts: [],
  weeklyApplicationTrend: [],
  companyTypeApplicationDistribution: []
});

const weeklyTrendChartRef = ref<HTMLDivElement>();
const cityChartRef = ref<HTMLDivElement>();
const techChartRef = ref<HTMLDivElement>();
const companyTypeChartRef = ref<HTMLDivElement>();

let weeklyTrendChart: echarts.ECharts | undefined;
let cityChart: echarts.ECharts | undefined;
let techChart: echarts.ECharts | undefined;
let companyTypeChart: echarts.ECharts | undefined;

const metrics = computed(() => [
  { key: 'total', label: '总投递数', value: dashboard.value.totalApplications, note: '已创建投递记录' },
  { key: 'applied', label: '已投递', value: dashboard.value.appliedCount, note: '当前状态为已投递' },
  { key: 'interview', label: '面试机会', value: dashboard.value.interviewCount, note: '面试中或已拿 Offer' },
  { key: 'offer', label: 'Offer', value: dashboard.value.offerCount, note: '当前状态为 Offer' },
  { key: 'rejected', label: '已拒绝', value: dashboard.value.rejectedCount, note: '明确拒绝反馈' },
  { key: 'replyRate', label: '回复率', value: formatRate(dashboard.value.replyRate), note: '笔试/面试/Offer/拒绝' },
  { key: 'interviewRate', label: '面试率', value: formatRate(dashboard.value.interviewRate), note: '面试机会 / 总投递' },
  { key: 'offerRate', label: 'Offer转化率', value: formatRate(dashboard.value.offerConversionRate), note: 'Offer / 面试机会' }
]);

const buildQuery = (): DashboardQuery => {
  if (dateRange.value.length !== 2) {
    return {};
  }
  return {
    beginTime: dateRange.value[0],
    endTime: dateRange.value[1]
  };
};

const getDashboard = async () => {
  proxy?.$modal.loading('正在加载求职统计数据，请稍候！');
  try {
    const res = await getInternDashboard(buildQuery());
    dashboard.value = res.data;
    await nextTick();
    renderCharts();
  } finally {
    proxy?.$modal.closeLoading();
  }
};

const resetQuery = () => {
  dateRange.value = [];
  getDashboard();
};

const renderCharts = () => {
  renderWeeklyTrendChart();
  renderBarChart(cityChartRef.value, 'city', dashboard.value.cityJobCounts, '岗位数量');
  renderBarChart(techChartRef.value, 'tech', dashboard.value.techStackJobCounts, '岗位数量');
  renderCompanyTypeChart();
};

const renderWeeklyTrendChart = () => {
  if (!weeklyTrendChartRef.value) {
    return;
  }
  weeklyTrendChart = getOrCreateChart(weeklyTrendChart, weeklyTrendChartRef.value);
  const labels = dashboard.value.weeklyApplicationTrend.map((item) => item.weekLabel);
  const values = dashboard.value.weeklyApplicationTrend.map((item) => item.count);
  weeklyTrendChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { top: 32, right: 24, bottom: 40, left: 48 },
    xAxis: { type: 'category', boundaryGap: false, data: labels },
    yAxis: { type: 'value', minInterval: 1 },
    series: [
      {
        name: '投递数',
        type: 'line',
        smooth: true,
        symbolSize: 8,
        areaStyle: {},
        data: values
      }
    ]
  });
};

const renderBarChart = (el: HTMLDivElement | undefined, key: 'city' | 'tech', data: DashboardChartItem[], seriesName: string) => {
  if (!el) {
    return;
  }
  const chart = getOrCreateChart(key === 'city' ? cityChart : techChart, el);
  if (key === 'city') {
    cityChart = chart;
  } else {
    techChart = chart;
  }
  chart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { top: 32, right: 20, bottom: 64, left: 48 },
    xAxis: {
      type: 'category',
      data: data.map((item) => item.name),
      axisLabel: { interval: 0, rotate: data.length > 6 ? 30 : 0 }
    },
    yAxis: { type: 'value', minInterval: 1 },
    series: [
      {
        name: seriesName,
        type: 'bar',
        barMaxWidth: 36,
        data: data.map((item) => item.value)
      }
    ]
  });
};

const renderCompanyTypeChart = () => {
  if (!companyTypeChartRef.value) {
    return;
  }
  companyTypeChart = getOrCreateChart(companyTypeChart, companyTypeChartRef.value);
  companyTypeChart.setOption({
    tooltip: {
      trigger: 'item',
      formatter: '{b}<br />投递数：{c} ({d}%)'
    },
    legend: { bottom: 0 },
    series: [
      {
        name: '公司类型',
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['50%', '45%'],
        data: dashboard.value.companyTypeApplicationDistribution,
        label: { formatter: '{b}: {c}' }
      }
    ]
  });
};

const getOrCreateChart = (chart: echarts.ECharts | undefined, el: HTMLDivElement) => {
  if (chart) {
    return chart;
  }
  return echarts.init(el, 'macarons');
};

const resizeCharts = () => {
  weeklyTrendChart?.resize();
  cityChart?.resize();
  techChart?.resize();
  companyTypeChart?.resize();
};

const formatRate = (value?: number) => {
  return `${Number(value || 0).toFixed(2)}%`;
};

onMounted(() => {
  getDashboard();
  window.addEventListener('resize', resizeCharts);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeCharts);
  weeklyTrendChart?.dispose();
  cityChart?.dispose();
  techChart?.dispose();
  companyTypeChart?.dispose();
});
</script>

<style scoped>
.dashboard-page {
  display: grid;
  gap: 12px;
  padding: 8px;
}

.filter-card :deep(.el-card__body) {
  padding-bottom: 2px;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(180px, 1fr));
  gap: 12px;
}

.metric-card {
  min-height: 112px;
}

.metric-card__label {
  color: #64748b;
  font-size: 13px;
}

.metric-card__value {
  margin-top: 10px;
  color: #111827;
  font-size: 30px;
  font-weight: 700;
  line-height: 1.1;
}

.metric-card__note {
  margin-top: 10px;
  color: #94a3b8;
  font-size: 12px;
}

.chart-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(320px, 1fr));
  gap: 12px;
}

.chart-card--wide {
  grid-column: span 2;
}

.chart-card :deep(.el-card__header) {
  font-weight: 600;
}

.chart-box {
  height: 360px;
}

@media (max-width: 1200px) {
  .metric-grid {
    grid-template-columns: repeat(2, minmax(180px, 1fr));
  }
}

@media (max-width: 768px) {
  .metric-grid,
  .chart-grid {
    grid-template-columns: 1fr;
  }

  .chart-card--wide {
    grid-column: span 1;
  }

  .chart-box {
    height: 320px;
  }
}
</style>
