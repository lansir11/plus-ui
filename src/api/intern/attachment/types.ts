export interface AttachmentVO {
  id: string | number;
  bizType: string;
  bizId: string | number;
  attachmentType?: string;
  ossId?: string | number;
  attachmentName: string;
  originalName?: string;
  fileSuffix?: string;
  fileSize?: number;
  fileUrl?: string;
  sort?: number;
  remark?: string;
  createTime?: string;
}

export interface AttachmentForm extends BaseEntity {
  id?: string | number;
  bizType?: string;
  bizId?: string | number;
  attachmentType?: string;
  ossId?: string;
  attachmentName?: string;
  originalName?: string;
  fileSuffix?: string;
  fileSize?: number;
  fileUrl?: string;
  sort?: number;
  remark?: string;
}

export interface AttachmentQuery extends PageQuery {
  bizType?: string;
  bizId?: string | number;
  attachmentType?: string;
  attachmentName?: string;
}
