import { TagVO } from '@/api/intern/tag/types';

export interface JobVO {
  /**
   * 岗位ID
   */
  id: string | number;

  /**
   * 岗位名称
   */
  jobName: string;

  /**
   * 公司ID
   */
  companyId: string | number;

  /**
   * 公司名称
   */
  companyName?: string;

  /**
   * 岗位类型
   */
  jobType?: string;

  /**
   * 工作城市
   */
  city?: string;

  /**
   * 薪资下限
   */
  salaryMin?: number;

  /**
   * 薪资上限
   */
  salaryMax?: number;

  /**
   * 学历要求
   */
  educationRequired?: string;

  /**
   * 经验要求
   */
  experienceRequired?: string;

  /**
   * 技术栈
   */
  techStack?: string;

  /**
   * JD链接
   */
  jdUrl?: string;

  /**
   * 投递截止时间
   */
  deadlineTime?: string;

  /**
   * 岗位状态
   */
  jobStatus?: string;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 标签列表
   */
  tags?: TagVO[];

  /**
   * 创建时间
   */
  createTime?: string;
}

export interface JobForm extends BaseEntity {
  /**
   * 岗位ID
   */
  id?: string | number;

  /**
   * 岗位名称
   */
  jobName?: string;

  /**
   * 公司ID
   */
  companyId?: string | number;

  /**
   * 岗位类型
   */
  jobType?: string;

  /**
   * 工作城市
   */
  city?: string;

  /**
   * 薪资下限
   */
  salaryMin?: number;

  /**
   * 薪资上限
   */
  salaryMax?: number;

  /**
   * 学历要求
   */
  educationRequired?: string;

  /**
   * 经验要求
   */
  experienceRequired?: string;

  /**
   * 技术栈
   */
  techStack?: string;

  /**
   * JD链接
   */
  jdUrl?: string;

  /**
   * 投递截止时间
   */
  deadlineTime?: string;

  /**
   * 岗位状态
   */
  jobStatus?: string;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 标签ID集合
   */
  tagIds?: Array<string | number>;
}

export interface JobQuery extends PageQuery {
  /**
   * 岗位名称
   */
  jobName?: string;

  /**
   * 公司ID
   */
  companyId?: string | number;

  /**
   * 岗位类型
   */
  jobType?: string;

  /**
   * 工作城市
   */
  city?: string;

  /**
   * 技术栈
   */
  techStack?: string;

  /**
   * 岗位状态
   */
  jobStatus?: string;
}
