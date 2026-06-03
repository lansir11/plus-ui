import { TagVO } from '@/api/intern/tag/types';

export interface CompanyVO {
  /**
   * 公司ID
   */
  id: string | number;

  /**
   * 公司名称
   */
  companyName: string;

  /**
   * 公司简称
   */
  shortName?: string;

  /**
   * 公司类型
   */
  companyType?: string;

  /**
   * 所属行业
   */
  industry?: string;

  /**
   * 官网地址
   */
  website?: string;

  /**
   * 所在城市
   */
  city?: string;

  /**
   * 公司规模
   */
  companySize?: string;

  /**
   * 融资阶段
   */
  financingStage?: string;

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

export interface CompanyForm extends BaseEntity {
  /**
   * 公司ID
   */
  id?: string | number;

  /**
   * 公司名称
   */
  companyName?: string;

  /**
   * 公司简称
   */
  shortName?: string;

  /**
   * 公司类型
   */
  companyType?: string;

  /**
   * 所属行业
   */
  industry?: string;

  /**
   * 官网地址
   */
  website?: string;

  /**
   * 所在城市
   */
  city?: string;

  /**
   * 公司规模
   */
  companySize?: string;

  /**
   * 融资阶段
   */
  financingStage?: string;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 标签ID集合
   */
  tagIds?: Array<string | number>;
}

export interface CompanyQuery extends PageQuery {
  /**
   * 公司名称
   */
  companyName?: string;

  /**
   * 公司简称
   */
  shortName?: string;

  /**
   * 公司类型
   */
  companyType?: string;

  /**
   * 所属行业
   */
  industry?: string;

  /**
   * 所在城市
   */
  city?: string;

  /**
   * 公司规模
   */
  companySize?: string;

  /**
   * 融资阶段
   */
  financingStage?: string;
}
