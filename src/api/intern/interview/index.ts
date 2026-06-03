import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { InterviewVO, InterviewForm, InterviewQuery } from '@/api/intern/interview/types';

/**
 * 查询面试记录列表
 * @param query 查询参数
 */
export const listInterview = (query?: InterviewQuery): AxiosPromise<InterviewVO[]> => {
  return request({
    url: '/intern/interview/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询面试记录详细
 * @param id 面试ID
 */
export const getInterview = (id: string | number): AxiosPromise<InterviewVO> => {
  return request({
    url: '/intern/interview/' + id,
    method: 'get'
  });
};

/**
 * 查询投递记录的面试历史
 * @param applicationId 投递ID
 */
export const listInterviewByApplication = (applicationId: string | number): AxiosPromise<InterviewVO[]> => {
  return request({
    url: '/intern/interview/application/' + applicationId,
    method: 'get'
  });
};

/**
 * 新增面试记录
 * @param data 面试记录表单
 */
export const addInterview = (data: InterviewForm) => {
  return request({
    url: '/intern/interview',
    method: 'post',
    data
  });
};

/**
 * 修改面试记录
 * @param data 面试记录表单
 */
export const updateInterview = (data: InterviewForm) => {
  return request({
    url: '/intern/interview',
    method: 'put',
    data
  });
};

/**
 * 删除面试记录
 * @param id 面试ID
 */
export const delInterview = (id: string | number | Array<string | number>) => {
  return request({
    url: '/intern/interview/' + id,
    method: 'delete'
  });
};
