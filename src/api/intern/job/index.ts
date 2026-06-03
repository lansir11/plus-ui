import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { JobVO, JobForm, JobQuery } from '@/api/intern/job/types';

/**
 * 查询岗位列表
 * @param query 查询参数
 */
export const listJob = (query?: JobQuery): AxiosPromise<JobVO[]> => {
  return request({
    url: '/intern/job/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询岗位详细
 * @param id 岗位ID
 */
export const getJob = (id: string | number): AxiosPromise<JobVO> => {
  return request({
    url: '/intern/job/' + id,
    method: 'get'
  });
};

/**
 * 新增岗位
 * @param data 岗位表单
 */
export const addJob = (data: JobForm) => {
  return request({
    url: '/intern/job',
    method: 'post',
    data
  });
};

/**
 * 修改岗位
 * @param data 岗位表单
 */
export const updateJob = (data: JobForm) => {
  return request({
    url: '/intern/job',
    method: 'put',
    data
  });
};

/**
 * 删除岗位
 * @param id 岗位ID
 */
export const delJob = (id: string | number | Array<string | number>) => {
  return request({
    url: '/intern/job/' + id,
    method: 'delete'
  });
};
