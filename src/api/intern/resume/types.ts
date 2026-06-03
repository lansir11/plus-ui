export interface ResumeVO {
  /**
   * 简历ID
   */
  id: string | number;

  /**
   * 简历名称
   */
  resumeName: string;

  /**
   * 目标岗位方向
   */
  targetDirection: string;

  /**
   * 文件地址
   */
  fileAddress?: string;

  /**
   * 版本号
   */
  versionNo?: string;

  /**
   * OSS文件ID
   */
  ossId?: string;

  /**
   * 附件ID
   */
  attachmentId?: string | number;

  /**
   * 是否默认（Y是 N否）
   */
  isDefault?: string;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 创建时间
   */
  createTime?: string;
}

export interface ResumeForm extends BaseEntity {
  /**
   * 简历ID
   */
  id?: string | number;

  /**
   * 简历名称
   */
  resumeName?: string;

  /**
   * 目标岗位方向
   */
  targetDirection?: string;

  /**
   * 文件地址
   */
  fileAddress?: string;

  /**
   * 版本号
   */
  versionNo?: string;

  /**
   * OSS文件ID
   */
  ossId?: string;

  /**
   * 附件ID
   */
  attachmentId?: string | number;

  /**
   * 是否默认（Y是 N否）
   */
  isDefault?: string;

  /**
   * 备注
   */
  remark?: string;
}

export interface ResumeQuery extends PageQuery {
  /**
   * 简历名称
   */
  resumeName?: string;

  /**
   * 目标岗位方向
   */
  targetDirection?: string;

  /**
   * 版本号
   */
  versionNo?: string;

  /**
   * 是否默认（Y是 N否）
   */
  isDefault?: string;
}
