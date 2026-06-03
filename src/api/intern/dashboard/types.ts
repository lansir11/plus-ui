export interface DashboardChartItem {
  name: string;
  value: number;
}

export interface DashboardTrendItem {
  weekLabel: string;
  count: number;
}

export interface DashboardVO {
  totalApplications: number;
  appliedCount: number;
  interviewCount: number;
  offerCount: number;
  rejectedCount: number;
  replyRate: number;
  interviewRate: number;
  offerConversionRate: number;
  cityJobCounts: DashboardChartItem[];
  techStackJobCounts: DashboardChartItem[];
  weeklyApplicationTrend: DashboardTrendItem[];
  companyTypeApplicationDistribution: DashboardChartItem[];
}

export interface DashboardQuery {
  beginTime?: string;
  endTime?: string;
}
