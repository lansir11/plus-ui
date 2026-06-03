export interface InterviewVO {
  /**
   * 面试ID
   */
  id: string | number;

  /**
   * 投递ID
   */
  applicationId: string | number;

  /**
   * 公司名称
   */
  companyName?: string;

  /**
   * 岗位名称
   */
  jobName?: string;

  /**
   * 面试轮次
   */
  roundNo: number;

  /**
   * 面试类型
   */
  interviewType?: string;

  /**
   * 面试时间
   */
  interviewTime?: string;

  /**
   * 面试官
   */
  interviewer?: string;

  /**
   * 面试地点或会议链接
   */
  location?: string;

  /**
   * 面试问题
   */
  questionNote?: string;

  /**
   * 回答复盘
   */
  reviewNote?: string;

  /**
   * 面试结果
   */
  result?: string;

  /**
   * 下次跟进时间
   */
  nextFollowTime?: string;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 创建时间
   */
  createTime?: string;
}

export interface InterviewForm extends BaseEntity {
  id?: string | number;
  applicationId?: string | number;
  roundNo?: number;
  interviewType?: string;
  interviewTime?: string;
  interviewer?: string;
  location?: string;
  questionNote?: string;
  reviewNote?: string;
  result?: string;
  nextFollowTime?: string;
  remark?: string;
}

export interface InterviewQuery extends PageQuery {
  applicationId?: string | number;
  roundNo?: number;
  interviewType?: string;
  interviewer?: string;
  result?: string;
}
