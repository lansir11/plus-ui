import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { ApplicationVO, ApplicationForm, ApplicationQuery, ApplicationStatusForm, ApplicationStatusLogVO } from '@/api/intern/application/types';

/**
 * 查询投递记录列表
 * @param query 查询参数
 */
export const listApplication = (query?: ApplicationQuery): AxiosPromise<ApplicationVO[]> => {
  return request({
    url: '/intern/application/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询投递记录详细
 * @param id 投递ID
 */
export const getApplication = (id: string | number): AxiosPromise<ApplicationVO> => {
  return request({
    url: '/intern/application/' + id,
    method: 'get'
  });
};

/**
 * 查询投递状态日志
 * @param id 投递ID
 */
export const listApplicationStatusLogs = (id: string | number): AxiosPromise<ApplicationStatusLogVO[]> => {
  return request({
    url: '/intern/application/' + id + '/statusLogs',
    method: 'get'
  });
};

/**
 * 新增投递记录
 * @param data 投递记录表单
 */
export const addApplication = (data: ApplicationForm) => {
  return request({
    url: '/intern/application',
    method: 'post',
    data
  });
};

/**
 * 修改投递记录
 * @param data 投递记录表单
 */
export const updateApplication = (data: ApplicationForm) => {
  return request({
    url: '/intern/application',
    method: 'put',
    data
  });
};

/**
 * 状态流转
 * @param data 状态流转表单
 */
export const changeApplicationStatus = (data: ApplicationStatusForm) => {
  return request({
    url: '/intern/application/changeStatus',
    method: 'put',
    data
  });
};

/**
 * 删除投递记录
 * @param id 投递ID
 */
export const delApplication = (id: string | number | Array<string | number>) => {
  return request({
    url: '/intern/application/' + id,
    method: 'delete'
  });
};
