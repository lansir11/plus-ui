import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { CompanyVO, CompanyForm, CompanyQuery } from '@/api/intern/company/types';

/**
 * 查询公司列表
 * @param query 查询参数
 */
export const listCompany = (query?: CompanyQuery): AxiosPromise<CompanyVO[]> => {
  return request({
    url: '/intern/company/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询公司详细
 * @param id 公司ID
 */
export const getCompany = (id: string | number): AxiosPromise<CompanyVO> => {
  return request({
    url: '/intern/company/' + id,
    method: 'get'
  });
};

/**
 * 新增公司
 * @param data 公司表单
 */
export const addCompany = (data: CompanyForm) => {
  return request({
    url: '/intern/company',
    method: 'post',
    data
  });
};

/**
 * 修改公司
 * @param data 公司表单
 */
export const updateCompany = (data: CompanyForm) => {
  return request({
    url: '/intern/company',
    method: 'put',
    data
  });
};

/**
 * 删除公司
 * @param id 公司ID
 */
export const delCompany = (id: string | number | Array<string | number>) => {
  return request({
    url: '/intern/company/' + id,
    method: 'delete'
  });
};
