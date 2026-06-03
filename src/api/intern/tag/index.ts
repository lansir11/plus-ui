import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { TagVO, TagForm, TagQuery, BizTagBindForm } from '@/api/intern/tag/types';

/**
 * 查询标签列表
 */
export const listTag = (query?: TagQuery): AxiosPromise<TagVO[]> => {
  return request({
    url: '/intern/tag/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询标签详细
 */
export const getTag = (id: string | number): AxiosPromise<TagVO> => {
  return request({
    url: '/intern/tag/' + id,
    method: 'get'
  });
};

/**
 * 查询业务对象标签
 */
export const listTagsByBiz = (bizType: string, bizId: string | number): AxiosPromise<TagVO[]> => {
  return request({
    url: `/intern/tag/biz/${bizType}/${bizId}`,
    method: 'get'
  });
};

/**
 * 绑定业务对象标签
 */
export const bindBizTags = (data: BizTagBindForm) => {
  return request({
    url: '/intern/tag/bind',
    method: 'put',
    data
  });
};

/**
 * 新增标签
 */
export const addTag = (data: TagForm) => {
  return request({
    url: '/intern/tag',
    method: 'post',
    data
  });
};

/**
 * 修改标签
 */
export const updateTag = (data: TagForm) => {
  return request({
    url: '/intern/tag',
    method: 'put',
    data
  });
};

/**
 * 删除标签
 */
export const delTag = (id: string | number | Array<string | number>) => {
  return request({
    url: '/intern/tag/' + id,
    method: 'delete'
  });
};
