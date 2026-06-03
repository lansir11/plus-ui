import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { ResumeVO, ResumeForm, ResumeQuery } from '@/api/intern/resume/types';

/**
 * 查询简历版本列表
 * @param query 查询参数
 */
export const listResume = (query?: ResumeQuery): AxiosPromise<ResumeVO[]> => {
  return request({
    url: '/intern/resume/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询简历版本详细
 * @param id 简历ID
 */
export const getResume = (id: string | number): AxiosPromise<ResumeVO> => {
  return request({
    url: '/intern/resume/' + id,
    method: 'get'
  });
};

/**
 * 新增简历版本
 * @param data 简历版本表单
 */
export const addResume = (data: ResumeForm) => {
  return request({
    url: '/intern/resume',
    method: 'post',
    data
  });
};

/**
 * 修改简历版本
 * @param data 简历版本表单
 */
export const updateResume = (data: ResumeForm) => {
  return request({
    url: '/intern/resume',
    method: 'put',
    data
  });
};

/**
 * 设置默认简历
 * @param id 简历ID
 */
export const setDefaultResume = (id: string | number) => {
  return request({
    url: '/intern/resume/setDefault/' + id,
    method: 'put'
  });
};

/**
 * 删除简历版本
 * @param id 简历ID
 */
export const delResume = (id: string | number | Array<string | number>) => {
  return request({
    url: '/intern/resume/' + id,
    method: 'delete'
  });
};
