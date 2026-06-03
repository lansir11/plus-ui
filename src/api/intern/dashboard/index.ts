import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { DashboardQuery, DashboardVO } from '@/api/intern/dashboard/types';

/**
 * 查询求职统计看板
 */
export const getInternDashboard = (query?: DashboardQuery): AxiosPromise<DashboardVO> => {
  return request({
    url: '/intern/dashboard',
    method: 'get',
    params: query
  });
};
