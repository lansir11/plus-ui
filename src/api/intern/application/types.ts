export interface ApplicationVO {
  /**
   * 投递ID
   */
  id: string | number;

  /**
   * 公司ID
   */
  companyId: string | number;

  /**
   * 公司名称
   */
  companyName?: string;

  /**
   * 岗位ID
   */
  jobId: string | number;

  /**
   * 岗位名称
   */
  jobName?: string;

  /**
   * 简历版本ID
   */
  resumeId?: string | number;

  /**
   * 简历名称
   */
  resumeName?: string;

  /**
   * 投递渠道
   */
  applyChannel?: string;

  /**
   * 投递时间
   */
  applyTime?: string;

  /**
   * 当前状态
   */
  currentStatus: string;

  /**
   * 优先级
   */
  priority?: string;

  /**
   * 期望薪资
   */
  expectedSalary?: string;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 创建时间
   */
  createTime?: string;
}

export interface ApplicationForm extends BaseEntity {
  id?: string | number;
  companyId?: string | number;
  jobId?: string | number;
  resumeId?: string | number;
  applyChannel?: string;
  applyTime?: string;
  currentStatus?: string;
  priority?: string;
  expectedSalary?: string;
  remark?: string;
}

export interface ApplicationQuery extends PageQuery {
  companyId?: string | number;
  jobId?: string | number;
  resumeId?: string | number;
  applyChannel?: string;
  currentStatus?: string;
  priority?: string;
}

export interface ApplicationStatusForm {
  id: string | number;
  toStatus: string;
  changeReason?: string;
  note?: string;
}

export interface ApplicationStatusLogVO {
  id: string | number;
  applicationId: string | number;
  fromStatus?: string;
  toStatus: string;
  changeTime?: string;
  operatorId?: string | number;
  operatorName?: string;
  changeReason?: string;
  note?: string;
}
