<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="附件名称" prop="attachmentName">
              <el-input v-model="queryParams.attachmentName" placeholder="请输入附件名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="业务类型" prop="bizType">
              <el-select v-model="queryParams.bizType" placeholder="请选择业务类型" clearable style="width: 130px">
                <el-option v-for="type in bizTypeOptions" :key="type.value" :label="type.label" :value="type.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="业务ID" prop="bizId">
              <el-input v-model="queryParams.bizId" placeholder="请输入业务ID" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="附件类型" prop="attachmentType">
              <el-select v-model="queryParams.attachmentType" placeholder="请选择附件类型" clearable style="width: 130px">
                <el-option v-for="type in attachmentTypeOptions" :key="type.value" :label="type.label" :value="type.value" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:attachment:add']" type="primary" plain icon="Upload" @click="handleAdd">上传附件</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:attachment:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">修改</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:attachment:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">删除</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:attachment:export']" type="warning" plain icon="Download" @click="handleExport">导出</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="attachmentList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="附件名称" align="center" prop="attachmentName" min-width="180" show-overflow-tooltip />
        <el-table-column label="附件类型" align="center" prop="attachmentType" width="110">
          <template #default="scope">
            <el-tag type="primary">{{ getAttachmentTypeLabel(scope.row.attachmentType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="业务类型" align="center" prop="bizType" width="110">
          <template #default="scope">
            <span>{{ getBizTypeLabel(scope.row.bizType) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="业务ID" align="center" prop="bizId" width="110" />
        <el-table-column label="OSS ID" align="center" prop="ossId" width="110" />
        <el-table-column label="文件大小" align="center" prop="fileSize" width="110">
          <template #default="scope">
            <span>{{ formatFileSize(scope.row.fileSize) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="文件地址" align="center" prop="fileUrl" min-width="180" show-overflow-tooltip>
          <template #default="scope">
            <el-link v-if="scope.row.fileUrl" :href="scope.row.fileUrl" target="_blank" type="primary" :underline="false">查看</el-link>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="center" prop="createTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" fixed="right" width="150" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="下载" placement="top">
              <el-button v-hasPermi="['intern:attachment:download']" link type="primary" icon="Download" @click="handleDownload(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip content="修改" placement="top">
              <el-button v-hasPermi="['intern:attachment:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button v-hasPermi="['intern:attachment:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <el-dialog v-model="dialog.visible" :title="dialog.title" width="760px" append-to-body>
      <el-form ref="attachmentFormRef" :model="form" :rules="rules" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="业务类型" prop="bizType">
              <el-select v-model="form.bizType" placeholder="请选择业务类型" style="width: 100%" @change="handleFormBizTypeChange">
                <el-option v-for="type in bizTypeOptions" :key="type.value" :label="type.label" :value="type.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="关联对象" prop="bizId">
              <el-select v-model="form.bizId" placeholder="请选择关联对象" clearable filterable style="width: 100%">
                <el-option v-for="item in currentBizOptions" :key="item.id" :label="item.label" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="附件类型" prop="attachmentType">
              <el-select v-model="form.attachmentType" placeholder="请选择附件类型" style="width: 100%">
                <el-option v-for="type in attachmentTypeOptions" :key="type.value" :label="type.label" :value="type.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="附件名称" prop="attachmentName">
              <el-input v-model="form.attachmentName" placeholder="请输入附件名称" maxlength="255" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="上传文件" prop="ossId">
              <file-upload v-model="form.ossId" :limit="1" :file-size="30" :file-type="[]" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="OSS ID" prop="ossId">
              <el-input v-model="form.ossId" placeholder="可绑定已有OSS文件ID" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="文件大小" prop="fileSize">
              <el-input-number v-model="form.fileSize" :min="0" :precision="0" controls-position="right" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="文件地址" prop="fileUrl">
              <el-input v-model="form.fileUrl" placeholder="可直接填写文件访问地址" maxlength="500" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="原始文件名" prop="originalName">
              <el-input v-model="form.originalName" placeholder="上传后自动回填" maxlength="255" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="文件后缀" prop="fileSuffix">
              <el-input v-model="form.fileSuffix" placeholder="上传后自动回填" maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序" prop="sort">
              <el-input-number v-model="form.sort" :min="0" :max="9999" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" :rows="3" maxlength="500" show-word-limit />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="InternAttachment" lang="ts">
import { listByIds } from '@/api/system/oss';
import { listCompany } from '@/api/intern/company';
import { listJob } from '@/api/intern/job';
import { listResume } from '@/api/intern/resume';
import { listApplication } from '@/api/intern/application';
import { listInterview } from '@/api/intern/interview';
import { listAttachment, getAttachment, delAttachment, addAttachment, updateAttachment } from '@/api/intern/attachment';
import { AttachmentVO, AttachmentQuery, AttachmentForm } from '@/api/intern/attachment/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

type BizOption = { id: string | number; label: string };

const bizTypeOptions = [
  { label: '公司', value: 'company' },
  { label: '岗位', value: 'job' },
  { label: '投递记录', value: 'application' },
  { label: '面试记录', value: 'interview' },
  { label: '简历版本', value: 'resume' }
];

const attachmentTypeOptions = [
  { label: '简历', value: 'resume' },
  { label: 'JD', value: 'jd' },
  { label: '面试', value: 'interview' },
  { label: '复盘', value: 'review' },
  { label: '其他', value: 'other' }
];

const attachmentList = ref<AttachmentVO[]>([]);
const bizOptions = reactive<Record<string, BizOption[]>>({
  company: [],
  job: [],
  application: [],
  interview: [],
  resume: []
});
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const attachmentFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: AttachmentForm = {
  id: undefined,
  bizType: 'application',
  bizId: undefined,
  attachmentType: 'other',
  ossId: undefined,
  attachmentName: undefined,
  originalName: undefined,
  fileSuffix: undefined,
  fileSize: undefined,
  fileUrl: undefined,
  sort: 0,
  remark: undefined
};

const data = reactive<PageData<AttachmentForm, AttachmentQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    bizType: undefined,
    bizId: undefined,
    attachmentType: undefined,
    attachmentName: undefined
  },
  rules: {
    bizType: [{ required: true, message: '业务类型不能为空', trigger: 'change' }],
    bizId: [{ required: true, message: '关联对象不能为空', trigger: 'change' }],
    attachmentName: [{ required: true, message: '附件名称不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const currentBizOptions = computed(() => {
  return bizOptions[form.value.bizType || 'application'] || [];
});

watch(
  () => form.value.ossId,
  async (ossId) => {
    if (!ossId) {
      return;
    }
    const firstOssId = String(ossId).split(',')[0];
    if (!firstOssId) {
      return;
    }
    const res = await listByIds(firstOssId);
    const oss = res.data?.[0];
    if (!oss) {
      return;
    }
    form.value.originalName = form.value.originalName || oss.originalName;
    form.value.fileSuffix = form.value.fileSuffix || oss.fileSuffix;
    form.value.fileUrl = form.value.fileUrl || oss.url;
    form.value.attachmentName = form.value.attachmentName || oss.originalName || oss.fileName;
  }
);

/** 查询附件列表 */
const getList = async () => {
  loading.value = true;
  const res = await listAttachment(queryParams.value);
  attachmentList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

const getBizOptions = async () => {
  const [companyRes, jobRes, resumeRes, applicationRes, interviewRes] = await Promise.all([
    listCompany({ pageNum: 1, pageSize: 500 }),
    listJob({ pageNum: 1, pageSize: 500 }),
    listResume({ pageNum: 1, pageSize: 500 }),
    listApplication({ pageNum: 1, pageSize: 500 }),
    listInterview({ pageNum: 1, pageSize: 500 })
  ]);
  bizOptions.company = companyRes.rows.map((item) => ({ id: item.id, label: item.companyName }));
  bizOptions.job = jobRes.rows.map((item) => ({ id: item.id, label: `${item.companyName || '-'} / ${item.jobName}` }));
  bizOptions.resume = resumeRes.rows.map((item) => ({ id: item.id, label: `${item.resumeName}${item.versionNo ? ' / ' + item.versionNo : ''}` }));
  bizOptions.application = applicationRes.rows.map((item) => ({ id: item.id, label: `${item.companyName || '-'} / ${item.jobName || '-'}` }));
  bizOptions.interview = interviewRes.rows.map((item) => ({ id: item.id, label: `${item.companyName || '-'} / ${item.jobName || '-'} / 第${item.roundNo}轮` }));
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  attachmentFormRef.value?.resetFields();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: AttachmentVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = async () => {
  reset();
  await getBizOptions();
  dialog.visible = true;
  dialog.title = '上传附件';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: AttachmentVO) => {
  reset();
  await getBizOptions();
  const _id = row?.id || ids.value[0];
  const res = await getAttachment(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改附件';
};

/** 提交按钮 */
const submitForm = () => {
  attachmentFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateAttachment(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addAttachment(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess('操作成功');
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: AttachmentVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除附件编号为"' + _ids + '"的数据项？').finally(() => (loading.value = false));
  await delAttachment(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  await getList();
};

const handleDownload = (row: AttachmentVO) => {
  if (row.ossId) {
    proxy?.$download.oss(row.ossId);
    return;
  }
  if (row.fileUrl) {
    window.open(row.fileUrl, '_blank');
  }
};

const handleFormBizTypeChange = () => {
  form.value.bizId = undefined;
};

const getBizTypeLabel = (value?: string) => {
  return bizTypeOptions.find((item) => item.value === value)?.label || value || '-';
};

const handleExport = () => {
  proxy?.download(
    'intern/attachment/export',
    {
      ...queryParams.value
    },
    `attachment_${new Date().getTime()}.xlsx`
  );
};

const getAttachmentTypeLabel = (value?: string) => {
  return attachmentTypeOptions.find((item) => item.value === value)?.label || value || '-';
};

const formatFileSize = (size?: number) => {
  if (size === undefined || size === null) {
    return '-';
  }
  if (size < 1024) {
    return `${size} B`;
  }
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
};

onMounted(async () => {
  await getBizOptions();
  await getList();
});
</script>
