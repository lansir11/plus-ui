export interface TagVO {
  /**
   * 标签ID
   */
  id: string | number;

  /**
   * 标签名称
   */
  tagName: string;

  /**
   * 标签类型
   */
  tagType: string;

  /**
   * 标签颜色
   */
  color?: string;

  /**
   * 排序
   */
  sort?: number;

  /**
   * 状态
   */
  status?: string;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 创建时间
   */
  createTime?: string;
}

export interface TagForm extends BaseEntity {
  id?: string | number;
  tagName?: string;
  tagType?: string;
  color?: string;
  sort?: number;
  status?: string;
  remark?: string;
}

export interface TagQuery extends PageQuery {
  tagName?: string;
  tagType?: string;
  status?: string;
}

export interface BizTagBindForm {
  bizType: string;
  bizId: string | number;
  tagIds?: Array<string | number>;
}
