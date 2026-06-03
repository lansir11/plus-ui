<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="公司" prop="companyId">
              <el-select v-model="queryParams.companyId" placeholder="请选择公司" clearable filterable style="width: 220px">
                <el-option v-for="company in companyOptions" :key="company.id" :label="company.companyName" :value="company.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="城市" prop="city">
              <el-input v-model="queryParams.city" placeholder="请输入城市" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="岗位状态" prop="jobStatus">
              <el-select v-model="queryParams.jobStatus" placeholder="请选择岗位状态" clearable style="width: 140px">
                <el-option v-for="item in jobStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="技术栈" prop="techStack">
              <el-input v-model="queryParams.techStack" placeholder="请输入技术栈" clearable @keyup.enter="handleQuery" />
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
            <el-button v-hasPermi="['intern:job:add']" type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:job:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">修改</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:job:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">
              删除
            </el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:job:export']" type="warning" plain icon="Download" @click="handleExport">导出</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:job:import']" type="info" plain icon="Upload" @click="handleImport">导入</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:job:import']" type="info" plain icon="Document" @click="importTemplate">模板</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="jobList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="岗位名称" align="center" prop="jobName" min-width="160" show-overflow-tooltip />
        <el-table-column label="公司" align="center" prop="companyName" min-width="150" show-overflow-tooltip />
        <el-table-column label="岗位类型" align="center" prop="jobType" width="120" />
        <el-table-column label="城市" align="center" prop="city" width="100" />
        <el-table-column label="薪资" align="center" width="130">
          <template #default="scope">
            <span>{{ formatSalary(scope.row) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="学历" align="center" prop="educationRequired" width="100" />
        <el-table-column label="经验" align="center" prop="experienceRequired" width="110" />
        <el-table-column label="技术栈" align="center" prop="techStack" min-width="180" show-overflow-tooltip />
        <el-table-column label="标签" align="center" min-width="170">
          <template #default="scope">
            <div class="tag-list">
              <el-tag v-for="tag in scope.row.tags" :key="tag.id" size="small" :style="getTagStyle(tag.color)">
                {{ tag.tagName }}
              </el-tag>
              <span v-if="!scope.row.tags?.length">-</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="岗位状态" align="center" prop="jobStatus" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.jobStatus)">{{ getStatusLabel(scope.row.jobStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="截止时间" align="center" prop="deadlineTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.deadlineTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="JD链接" align="center" prop="jdUrl" min-width="140" show-overflow-tooltip>
          <template #default="scope">
            <el-link v-if="scope.row.jdUrl" :href="scope.row.jdUrl" target="_blank" type="primary" :underline="false">查看</el-link>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" fixed="right" width="110" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button v-hasPermi="['intern:job:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button v-hasPermi="['intern:job:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <el-dialog v-model="dialog.visible" :title="dialog.title" width="820px" append-to-body>
      <el-form ref="jobFormRef" :model="form" :rules="rules" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="岗位名称" prop="jobName">
              <el-input v-model="form.jobName" placeholder="请输入岗位名称" maxlength="100" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="公司" prop="companyId">
              <el-select v-model="form.companyId" placeholder="请选择公司" clearable filterable style="width: 100%">
                <el-option v-for="company in companyOptions" :key="company.id" :label="company.companyName" :value="company.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="岗位类型" prop="jobType">
              <el-input v-model="form.jobType" placeholder="例如 Java 后端实习" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="城市" prop="city">
              <el-input v-model="form.city" placeholder="请输入城市" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="薪资下限" prop="salaryMin">
              <el-input-number v-model="form.salaryMin" :min="0" :precision="2" :step="500" controls-position="right" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="薪资上限" prop="salaryMax">
              <el-input-number v-model="form.salaryMax" :min="0" :precision="2" :step="500" controls-position="right" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="学历要求" prop="educationRequired">
              <el-input v-model="form.educationRequired" placeholder="例如 本科及以上" maxlength="30" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="经验要求" prop="experienceRequired">
              <el-input v-model="form.experienceRequired" placeholder="例如 不限/有项目经验优先" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="截止时间" prop="deadlineTime">
              <el-date-picker
                v-model="form.deadlineTime"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
                placeholder="请选择投递截止时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="岗位状态" prop="jobStatus">
              <el-select v-model="form.jobStatus" placeholder="请选择岗位状态" style="width: 100%">
                <el-option v-for="item in jobStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="技术栈" prop="techStack">
              <el-input v-model="form.techStack" placeholder="例如 Java, Spring Boot, MySQL, Redis" maxlength="500" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="标签" prop="tagIds">
              <el-select v-model="form.tagIds" placeholder="请选择标签" multiple clearable filterable style="width: 100%">
                <el-option v-for="tag in tagOptions" :key="tag.id" :label="tag.tagName" :value="tag.id">
                  <span class="tag-option-dot" :style="{ backgroundColor: tag.color || '#909399' }"></span>
                  <span>{{ tag.tagName }}</span>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="JD链接" prop="jdUrl">
              <el-input v-model="form.jdUrl" placeholder="请输入JD链接" maxlength="500" />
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

    <el-dialog v-model="upload.open" :title="upload.title" width="400px" append-to-body>
      <el-upload
        ref="uploadRef"
        :limit="1"
        accept=".xlsx, .xls"
        :headers="upload.headers"
        :action="upload.url"
        :disabled="upload.isUploading"
        :on-progress="handleFileUploadProgress"
        :on-success="handleFileSuccess"
        :auto-upload="false"
        drag
      >
        <el-icon class="el-icon--upload">
          <i-ep-upload-filled />
        </el-icon>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <template #tip>
          <div class="text-center el-upload__tip">
            <span>仅允许导入xls、xlsx格式文件。</span>
            <el-link type="primary" :underline="false" style="font-size: 12px; vertical-align: baseline" @click="importTemplate">下载模板</el-link>
          </div>
        </template>
      </el-upload>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitFileForm">确 定</el-button>
          <el-button @click="upload.open = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="InternJob" lang="ts">
import { listCompany } from '@/api/intern/company';
import { CompanyVO } from '@/api/intern/company/types';
import { listJob, getJob, delJob, addJob, updateJob } from '@/api/intern/job';
import { JobVO, JobQuery, JobForm } from '@/api/intern/job/types';
import { listTag } from '@/api/intern/tag';
import { TagVO } from '@/api/intern/tag/types';
import { globalHeaders } from '@/utils/request';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const jobList = ref<JobVO[]>([]);
const companyOptions = ref<CompanyVO[]>([]);
const tagOptions = ref<TagVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const jobFormRef = ref<ElFormInstance>();
const uploadRef = ref<ElUploadInstance>();

type TagType = 'success' | 'warning' | 'info' | 'primary' | 'danger';

const jobStatusOptions: Array<{ label: string; value: string; tagType: TagType }> = [
  { label: '开放', value: 'open', tagType: 'success' },
  { label: '暂停', value: 'paused', tagType: 'warning' },
  { label: '关闭', value: 'closed', tagType: 'info' }
];

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const upload = reactive<ImportOption>({
  open: false,
  title: '',
  isUploading: false,
  updateSupport: 0,
  headers: globalHeaders(),
  url: import.meta.env.VITE_APP_BASE_API + '/intern/job/importData'
});

const initFormData: JobForm = {
  id: undefined,
  jobName: undefined,
  companyId: undefined,
  jobType: undefined,
  city: undefined,
  salaryMin: undefined,
  salaryMax: undefined,
  educationRequired: undefined,
  experienceRequired: undefined,
  techStack: undefined,
  jdUrl: undefined,
  deadlineTime: undefined,
  jobStatus: 'open',
  tagIds: [],
  remark: undefined
};

const data = reactive<PageData<JobForm, JobQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    jobName: undefined,
    companyId: undefined,
    jobType: undefined,
    city: undefined,
    techStack: undefined,
    jobStatus: undefined
  },
  rules: {
    jobName: [{ required: true, message: '岗位名称不能为空', trigger: 'blur' }],
    companyId: [{ required: true, message: '公司不能为空', trigger: 'change' }],
    jobStatus: [{ required: true, message: '岗位状态不能为空', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询岗位列表 */
const getList = async () => {
  loading.value = true;
  const res = await listJob(queryParams.value);
  jobList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 查询公司下拉选项 */
const getCompanyOptions = async () => {
  const res = await listCompany({ pageNum: 1, pageSize: 200 });
  companyOptions.value = res.rows;
};

/** 查询岗位标签选项 */
const getTagOptions = async () => {
  const res = await listTag({ pageNum: 1, pageSize: 500, tagType: 'job', status: '0' });
  tagOptions.value = res.rows;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  jobFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: JobVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = async () => {
  reset();
  await getCompanyOptions();
  await getTagOptions();
  dialog.visible = true;
  dialog.title = '添加岗位';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: JobVO) => {
  reset();
  await getCompanyOptions();
  await getTagOptions();
  const _id = row?.id || ids.value[0];
  const res = await getJob(_id);
  Object.assign(form.value, res.data);
  form.value.tagIds = res.data.tags?.map((tag) => tag.id) || [];
  dialog.visible = true;
  dialog.title = '修改岗位';
};

/** 提交按钮 */
const submitForm = () => {
  jobFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      if (form.value.salaryMin !== undefined && form.value.salaryMax !== undefined && form.value.salaryMin > form.value.salaryMax) {
        proxy?.$modal.msgError('薪资下限不能大于薪资上限');
        return;
      }
      buttonLoading.value = true;
      if (form.value.id) {
        await updateJob(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addJob(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess('操作成功');
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: JobVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除岗位编号为"' + _ids + '"的数据项？').finally(() => (loading.value = false));
  await delJob(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'intern/job/export',
    {
      ...queryParams.value
    },
    `job_${new Date().getTime()}.xlsx`
  );
};

const handleImport = () => {
  upload.title = '岗位导入';
  upload.open = true;
};

const importTemplate = () => {
  proxy?.download('intern/job/importTemplate', {}, `job_template_${new Date().getTime()}.xlsx`);
};

const handleFileUploadProgress = () => {
  upload.isUploading = true;
};

const handleFileSuccess = (response: any, file: UploadFile) => {
  upload.open = false;
  upload.isUploading = false;
  uploadRef.value?.handleRemove(file);
  ElMessageBox.alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + '</div>', '导入结果', {
    dangerouslyUseHTMLString: true
  });
  getList();
};

const submitFileForm = () => {
  uploadRef.value?.submit();
};

const getStatusLabel = (value?: string) => {
  return jobStatusOptions.find((item) => item.value === value)?.label || value || '-';
};

const getStatusTagType = (value?: string) => {
  return jobStatusOptions.find((item) => item.value === value)?.tagType || 'info';
};

const formatSalary = (row: JobVO) => {
  if (row.salaryMin === undefined && row.salaryMax === undefined) {
    return '-';
  }
  if (row.salaryMin !== undefined && row.salaryMax !== undefined) {
    return `${row.salaryMin}-${row.salaryMax}`;
  }
  return row.salaryMin !== undefined ? `${row.salaryMin}+` : `≤${row.salaryMax}`;
};

const getTagStyle = (color?: string) => {
  if (!color) {
    return {};
  }
  return {
    color,
    borderColor: color,
    backgroundColor: `${color}18`
  };
};

onMounted(async () => {
  await getCompanyOptions();
  await getTagOptions();
  await getList();
});
</script>

<style scoped>
.tag-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.tag-option-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 6px;
  border-radius: 50%;
}
</style>
