import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { AttachmentVO, AttachmentForm, AttachmentQuery } from '@/api/intern/attachment/types';

/**
 * 查询附件列表
 */
export const listAttachment = (query?: AttachmentQuery): AxiosPromise<AttachmentVO[]> => {
  return request({
    url: '/intern/attachment/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询附件详细
 */
export const getAttachment = (id: string | number): AxiosPromise<AttachmentVO> => {
  return request({
    url: '/intern/attachment/' + id,
    method: 'get'
  });
};

/**
 * 新增附件
 */
export const addAttachment = (data: AttachmentForm) => {
  return request({
    url: '/intern/attachment',
    method: 'post',
    data
  });
};

/**
 * 修改附件
 */
export const updateAttachment = (data: AttachmentForm) => {
  return request({
    url: '/intern/attachment',
    method: 'put',
    data
  });
};

/**
 * 删除附件
 */
export const delAttachment = (id: string | number | Array<string | number>) => {
  return request({
    url: '/intern/attachment/' + id,
    method: 'delete'
  });
};
