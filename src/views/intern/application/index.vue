<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="公司" prop="companyId">
              <el-select v-model="queryParams.companyId" placeholder="请选择公司" clearable filterable style="width: 210px" @change="handleQueryCompanyChange">
                <el-option v-for="company in companyOptions" :key="company.id" :label="company.companyName" :value="company.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="岗位" prop="jobId">
              <el-select v-model="queryParams.jobId" placeholder="请选择岗位" clearable filterable style="width: 220px">
                <el-option v-for="job in queryJobOptions" :key="job.id" :label="job.jobName" :value="job.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态" prop="currentStatus">
              <el-select v-model="queryParams.currentStatus" placeholder="请选择状态" clearable style="width: 130px">
                <el-option v-for="status in statusOptions" :key="status.value" :label="status.label" :value="status.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="投递时间">
              <el-date-picker
                v-model="dateRange"
                value-format="YYYY-MM-DD HH:mm:ss"
                type="datetimerange"
                range-separator="-"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                style="width: 360px"
              />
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
            <el-button v-hasPermi="['intern:application:add']" type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:application:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">修改</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:application:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">
              删除
            </el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:application:export']" type="warning" plain icon="Download" @click="handleExport">导出</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:application:import']" type="info" plain icon="Upload" @click="handleImport">导入</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:application:import']" type="info" plain icon="Document" @click="importTemplate">模板</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="refreshCurrentView"></right-toolbar>
        </el-row>
      </template>

      <el-tabs v-model="activeView" @tab-change="handleViewChange">
        <el-tab-pane label="列表" name="list">
          <el-table v-loading="loading" border :data="applicationList" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column label="公司" align="center" prop="companyName" min-width="150" show-overflow-tooltip />
            <el-table-column label="岗位" align="center" prop="jobName" min-width="160" show-overflow-tooltip />
            <el-table-column label="简历" align="center" prop="resumeName" min-width="130" show-overflow-tooltip />
            <el-table-column label="渠道" align="center" prop="applyChannel" width="100" />
            <el-table-column label="投递时间" align="center" prop="applyTime" width="180">
              <template #default="scope">
                <span>{{ parseTime(scope.row.applyTime) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" align="center" prop="currentStatus" width="100">
              <template #default="scope">
                <el-tag :type="getStatusTagType(scope.row.currentStatus)">{{ getStatusLabel(scope.row.currentStatus) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="优先级" align="center" prop="priority" width="90">
              <template #default="scope">
                <el-tag :type="getPriorityTagType(scope.row.priority)">{{ getPriorityLabel(scope.row.priority) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="期望薪资" align="center" prop="expectedSalary" width="120" />
            <el-table-column label="备注" align="center" prop="remark" min-width="160" show-overflow-tooltip />
            <el-table-column label="操作" align="center" fixed="right" width="190" class-name="small-padding fixed-width">
              <template #default="scope">
                <el-tooltip content="详情" placement="top">
                  <el-button v-hasPermi="['intern:application:query']" link type="primary" icon="View" @click="handleDetail(scope.row)"></el-button>
                </el-tooltip>
                <el-dropdown v-hasPermi="['intern:application:changeStatus']" trigger="click" @command="(status: string) => handleChangeStatus(scope.row, status)">
                  <el-button link type="primary" icon="Switch"></el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item v-for="status in statusOptions" :key="status.value" :command="status.value" :disabled="status.value === scope.row.currentStatus">
                        {{ status.label }}
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
                <el-tooltip content="修改" placement="top">
                  <el-button v-hasPermi="['intern:application:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
                </el-tooltip>
                <el-tooltip content="删除" placement="top">
                  <el-button v-hasPermi="['intern:application:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>

          <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
        </el-tab-pane>

        <el-tab-pane label="看板" name="kanban">
          <div v-loading="kanbanLoading" class="kanban-board">
            <section v-for="status in statusOptions" :key="status.value" class="kanban-column">
              <header class="kanban-column__header">
                <span>{{ status.label }}</span>
                <el-tag size="small" :type="status.tagType">{{ groupedApplications[status.value]?.length || 0 }}</el-tag>
              </header>
              <div class="kanban-column__body">
                <article v-for="item in groupedApplications[status.value]" :key="item.id" class="kanban-card">
                  <div class="kanban-card__title">{{ item.jobName || '-' }}</div>
                  <div class="kanban-card__meta">{{ item.companyName || '-' }}</div>
                  <div class="kanban-card__row">
                    <el-tag size="small" :type="getPriorityTagType(item.priority)">{{ getPriorityLabel(item.priority) }}</el-tag>
                    <span>{{ parseTime(item.applyTime, '{m}-{d} {h}:{i}') || '-' }}</span>
                  </div>
                  <div class="kanban-card__footer">
                    <span>{{ item.applyChannel || '未填渠道' }}</span>
                    <div>
                      <el-tooltip content="详情" placement="top">
                        <el-button v-hasPermi="['intern:application:query']" link type="primary" icon="View" @click="handleDetail(item)"></el-button>
                      </el-tooltip>
                      <el-dropdown v-hasPermi="['intern:application:changeStatus']" trigger="click" @command="(nextStatus: string) => handleChangeStatus(item, nextStatus)">
                        <el-button link type="primary" icon="Switch"></el-button>
                        <template #dropdown>
                          <el-dropdown-menu>
                            <el-dropdown-item v-for="nextStatus in statusOptions" :key="nextStatus.value" :command="nextStatus.value" :disabled="nextStatus.value === item.currentStatus">
                              {{ nextStatus.label }}
                            </el-dropdown-item>
                          </el-dropdown-menu>
                        </template>
                      </el-dropdown>
                    </div>
                  </div>
                </article>
                <el-empty v-if="!groupedApplications[status.value]?.length" :image-size="64" />
              </div>
            </section>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="dialog.visible" :title="dialog.title" width="820px" append-to-body>
      <el-form ref="applicationFormRef" :model="form" :rules="rules" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="公司" prop="companyId">
              <el-select v-model="form.companyId" placeholder="请选择公司" clearable filterable style="width: 100%" @change="handleFormCompanyChange">
                <el-option v-for="company in companyOptions" :key="company.id" :label="company.companyName" :value="company.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="岗位" prop="jobId">
              <el-select v-model="form.jobId" placeholder="请选择岗位" clearable filterable style="width: 100%" @change="handleFormJobChange">
                <el-option v-for="job in formJobOptions" :key="job.id" :label="job.jobName" :value="job.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="简历版本" prop="resumeId">
              <el-select v-model="form.resumeId" placeholder="请选择简历版本" clearable filterable style="width: 100%">
                <el-option v-for="resume in resumeOptions" :key="resume.id" :label="formatResumeOption(resume)" :value="resume.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="投递渠道" prop="applyChannel">
              <el-input v-model="form.applyChannel" placeholder="例如 Boss直聘/官网/内推" maxlength="30" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="投递时间" prop="applyTime">
              <el-date-picker v-model="form.applyTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="请选择投递时间" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="当前状态" prop="currentStatus">
              <el-select v-model="form.currentStatus" placeholder="请选择状态" style="width: 100%">
                <el-option v-for="status in statusOptions" :key="status.value" :label="status.label" :value="status.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="form.priority" placeholder="请选择优先级" style="width: 100%">
                <el-option label="高" value="high" />
                <el-option label="中" value="medium" />
                <el-option label="低" value="low" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="期望薪资" prop="expectedSalary">
              <el-input v-model="form.expectedSalary" placeholder="例如 200-300/天" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" :rows="3" maxlength="1000" show-word-limit />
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

    <el-drawer v-model="detailDrawer.visible" :title="detailDrawer.title" size="720px" append-to-body>
      <div v-loading="detailLoading" class="detail-drawer">
        <el-descriptions v-if="detailData" :column="2" border>
          <el-descriptions-item label="公司">{{ detailData.companyName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="岗位">{{ detailData.jobName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="简历">{{ detailData.resumeName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="渠道">{{ detailData.applyChannel || '-' }}</el-descriptions-item>
          <el-descriptions-item label="投递时间">{{ parseTime(detailData.applyTime) || '-' }}</el-descriptions-item>
          <el-descriptions-item label="当前状态">
            <el-tag :type="getStatusTagType(detailData.currentStatus)">{{ getStatusLabel(detailData.currentStatus) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="优先级">
            <el-tag :type="getPriorityTagType(detailData.priority)">{{ getPriorityLabel(detailData.priority) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="期望薪资">{{ detailData.expectedSalary || '-' }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ detailData.remark || '-' }}</el-descriptions-item>
        </el-descriptions>

        <section class="interview-section">
          <div class="section-title">面试时间线</div>
          <el-timeline v-if="interviewTimeline.length">
            <el-timeline-item
              v-for="interview in interviewTimeline"
              :key="interview.id"
              :timestamp="parseTime(interview.interviewTime) || '未设置面试时间'"
              placement="top"
            >
              <div class="interview-timeline-item">
                <div class="interview-timeline-item__header">
                  <span>第 {{ interview.roundNo }} 轮 · {{ getInterviewTypeLabel(interview.interviewType) }}</span>
                  <el-tag :type="getInterviewResultTagType(interview.result)" size="small">{{ getInterviewResultLabel(interview.result) }}</el-tag>
                </div>
                <div class="interview-timeline-item__meta">
                  <span>{{ interview.interviewer || '未填面试官' }}</span>
                  <span>{{ interview.location || '未填地点/会议链接' }}</span>
                </div>
                <div v-if="interview.questionNote" class="interview-timeline-item__block">
                  <strong>问题：</strong>{{ interview.questionNote }}
                </div>
                <div v-if="interview.reviewNote" class="interview-timeline-item__block">
                  <strong>复盘：</strong>{{ interview.reviewNote }}
                </div>
                <div v-if="interview.nextFollowTime" class="interview-timeline-item__follow">
                  下次跟进：{{ parseTime(interview.nextFollowTime) }}
                </div>
              </div>
            </el-timeline-item>
          </el-timeline>
          <el-empty v-else description="暂无面试记录" />
        </section>
      </div>
    </el-drawer>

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

<script setup name="InternApplication" lang="ts">
import { listCompany } from '@/api/intern/company';
import { CompanyVO } from '@/api/intern/company/types';
import { listJob } from '@/api/intern/job';
import { JobVO } from '@/api/intern/job/types';
import { listResume } from '@/api/intern/resume';
import { ResumeVO } from '@/api/intern/resume/types';
import { listApplication, getApplication, delApplication, addApplication, updateApplication, changeApplicationStatus } from '@/api/intern/application';
import { ApplicationVO, ApplicationQuery, ApplicationForm } from '@/api/intern/application/types';
import { listInterviewByApplication } from '@/api/intern/interview';
import { InterviewVO } from '@/api/intern/interview/types';
import { globalHeaders } from '@/utils/request';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

type TagType = 'success' | 'warning' | 'info' | 'primary' | 'danger';

const statusOptions: Array<{ label: string; value: string; tagType: TagType }> = [
  { label: '待投递', value: 'pending', tagType: 'info' },
  { label: '已投递', value: 'applied', tagType: 'primary' },
  { label: '笔试', value: 'written', tagType: 'warning' },
  { label: '面试', value: 'interview', tagType: 'warning' },
  { label: 'Offer', value: 'offer', tagType: 'success' },
  { label: '已拒绝', value: 'rejected', tagType: 'danger' },
  { label: '已放弃', value: 'abandoned', tagType: 'info' }
];

const applicationList = ref<ApplicationVO[]>([]);
const kanbanList = ref<ApplicationVO[]>([]);
const companyOptions = ref<CompanyVO[]>([]);
const jobOptions = ref<JobVO[]>([]);
const resumeOptions = ref<ResumeVO[]>([]);
const dateRange = ref<[string, string] | []>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const kanbanLoading = ref(false);
const detailLoading = ref(false);
const showSearch = ref(true);
const activeView = ref('list');
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const applicationFormRef = ref<ElFormInstance>();
const uploadRef = ref<ElUploadInstance>();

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
  url: import.meta.env.VITE_APP_BASE_API + '/intern/application/importData'
});

const detailDrawer = reactive<DialogOption>({
  visible: false,
  title: ''
});

const detailData = ref<ApplicationVO>();
const interviewTimeline = ref<InterviewVO[]>([]);

const initFormData: ApplicationForm = {
  id: undefined,
  companyId: undefined,
  jobId: undefined,
  resumeId: undefined,
  applyChannel: undefined,
  applyTime: undefined,
  currentStatus: 'pending',
  priority: 'medium',
  expectedSalary: undefined,
  remark: undefined
};

const data = reactive<PageData<ApplicationForm, ApplicationQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    companyId: undefined,
    jobId: undefined,
    resumeId: undefined,
    applyChannel: undefined,
    currentStatus: undefined,
    priority: undefined
  },
  rules: {
    companyId: [{ required: true, message: '公司不能为空', trigger: 'change' }],
    jobId: [{ required: true, message: '岗位不能为空', trigger: 'change' }],
    currentStatus: [{ required: true, message: '当前状态不能为空', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const queryJobOptions = computed(() => {
  if (!queryParams.value.companyId) {
    return jobOptions.value;
  }
  return jobOptions.value.filter((job) => job.companyId === queryParams.value.companyId);
});

const formJobOptions = computed(() => {
  if (!form.value.companyId) {
    return jobOptions.value;
  }
  return jobOptions.value.filter((job) => job.companyId === form.value.companyId);
});

const groupedApplications = computed<Record<string, ApplicationVO[]>>(() => {
  return statusOptions.reduce(
    (groups, status) => {
      groups[status.value] = kanbanList.value.filter((item) => item.currentStatus === status.value);
      return groups;
    },
    {} as Record<string, ApplicationVO[]>
  );
});

const buildQuery = (extra?: Partial<ApplicationQuery>) => {
  return proxy?.addDateRange({ ...queryParams.value, ...extra }, dateRange.value, 'ApplyTime') as ApplicationQuery;
};

/** 查询投递记录列表 */
const getList = async () => {
  loading.value = true;
  const res = await listApplication(buildQuery());
  applicationList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 查询投递看板数据 */
const getKanbanList = async () => {
  kanbanLoading.value = true;
  const res = await listApplication(buildQuery({ pageNum: 1, pageSize: 1000 }));
  kanbanList.value = res.rows;
  kanbanLoading.value = false;
};

const refreshCurrentView = () => {
  if (activeView.value === 'kanban') {
    getKanbanList();
  } else {
    getList();
  }
};

const getOptions = async () => {
  const [companyRes, jobRes, resumeRes] = await Promise.all([
    listCompany({ pageNum: 1, pageSize: 500 }),
    listJob({ pageNum: 1, pageSize: 500 }),
    listResume({ pageNum: 1, pageSize: 500 })
  ]);
  companyOptions.value = companyRes.rows;
  jobOptions.value = jobRes.rows;
  resumeOptions.value = resumeRes.rows;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  applicationFormRef.value?.resetFields();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  refreshCurrentView();
};

/** 重置按钮操作 */
const resetQuery = () => {
  dateRange.value = [];
  queryFormRef.value?.resetFields();
  handleQuery();
};

const handleViewChange = () => {
  refreshCurrentView();
};

const handleQueryCompanyChange = () => {
  queryParams.value.jobId = undefined;
};

const handleFormCompanyChange = () => {
  form.value.jobId = undefined;
};

const handleFormJobChange = (jobId?: string | number) => {
  const job = jobOptions.value.find((item) => item.id === jobId);
  if (job) {
    form.value.companyId = job.companyId;
  }
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: ApplicationVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加投递记录';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: ApplicationVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getApplication(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改投递记录';
};

/** 详情按钮操作 */
const handleDetail = async (row: ApplicationVO) => {
  detailDrawer.visible = true;
  detailDrawer.title = '投递详情';
  detailLoading.value = true;
  try {
    const [applicationRes, interviewRes] = await Promise.all([getApplication(row.id), listInterviewByApplication(row.id)]);
    detailData.value = applicationRes.data;
    interviewTimeline.value = interviewRes.data || [];
  } finally {
    detailLoading.value = false;
  }
};

/** 提交按钮 */
const submitForm = () => {
  applicationFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateApplication(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addApplication(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess('操作成功');
      dialog.visible = false;
      await refreshCurrentView();
    }
  });
};

/** 状态流转 */
const handleChangeStatus = async (row: ApplicationVO, toStatus: string) => {
  if (row.currentStatus === toStatus) {
    return;
  }
  await proxy?.$modal.confirm('是否将该投递状态流转为"' + getStatusLabel(toStatus) + '"？');
  await changeApplicationStatus({
    id: row.id,
    toStatus,
    changeReason: '前端手动流转'
  });
  proxy?.$modal.msgSuccess('状态已更新');
  await refreshCurrentView();
};

/** 删除按钮操作 */
const handleDelete = async (row?: ApplicationVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除投递编号为"' + _ids + '"的数据项？').finally(() => (loading.value = false));
  await delApplication(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  await refreshCurrentView();
};

const handleExport = () => {
  proxy?.download(
    'intern/application/export',
    {
      ...buildQuery()
    },
    `application_${new Date().getTime()}.xlsx`
  );
};

const handleImport = () => {
  upload.title = '投递记录导入';
  upload.open = true;
};

const importTemplate = () => {
  proxy?.download('intern/application/importTemplate', {}, `application_template_${new Date().getTime()}.xlsx`);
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
  refreshCurrentView();
};

const submitFileForm = () => {
  uploadRef.value?.submit();
};

const getStatusLabel = (value?: string) => {
  return statusOptions.find((item) => item.value === value)?.label || value || '-';
};

const getStatusTagType = (value?: string) => {
  return statusOptions.find((item) => item.value === value)?.tagType || 'info';
};

const getPriorityLabel = (value?: string) => {
  const map: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低'
  };
  return value ? map[value] || value : '-';
};

const getPriorityTagType = (value?: string) => {
  const map: Record<string, TagType> = {
    high: 'danger',
    medium: 'warning',
    low: 'info'
  };
  return value ? map[value] || 'info' : 'info';
};

const formatResumeOption = (resume: ResumeVO) => {
  return `${resume.resumeName}${resume.versionNo ? ' / ' + resume.versionNo : ''}`;
};

const getInterviewTypeLabel = (value?: string) => {
  const map: Record<string, string> = {
    tech: '技术面',
    hr: 'HR面',
    written: '笔试',
    manager: '主管面',
    other: '其他'
  };
  return value ? map[value] || value : '-';
};

const getInterviewResultLabel = (value?: string) => {
  const map: Record<string, string> = {
    pending: '待定',
    pass: '通过',
    fail: '未通过',
    cancel: '取消'
  };
  return value ? map[value] || value : '-';
};

const getInterviewResultTagType = (value?: string) => {
  const map: Record<string, TagType> = {
    pending: 'info',
    pass: 'success',
    fail: 'danger',
    cancel: 'warning'
  };
  return value ? map[value] || 'info' : 'info';
};

onMounted(async () => {
  await getOptions();
  await getList();
});
</script>

<style scoped>
.kanban-board {
  display: grid;
  grid-template-columns: repeat(7, minmax(220px, 1fr));
  gap: 12px;
  min-height: 420px;
  overflow-x: auto;
}

.kanban-column {
  min-width: 220px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: #f8fafc;
}

.kanban-column__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 42px;
  padding: 0 10px;
  border-bottom: 1px solid #e5e7eb;
  font-weight: 600;
}

.kanban-column__body {
  display: grid;
  gap: 10px;
  padding: 10px;
}

.kanban-card {
  display: grid;
  gap: 8px;
  padding: 10px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: #fff;
}

.kanban-card__title {
  font-weight: 600;
  color: #111827;
}

.kanban-card__meta {
  color: #64748b;
}

.kanban-card__row,
.kanban-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #64748b;
}

.detail-drawer {
  display: grid;
  gap: 18px;
}

.interview-section {
  display: grid;
  gap: 12px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
}

.interview-timeline-item {
  display: grid;
  gap: 8px;
}

.interview-timeline-item__header,
.interview-timeline-item__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.interview-timeline-item__header {
  font-weight: 600;
}

.interview-timeline-item__meta,
.interview-timeline-item__follow {
  color: #64748b;
}

.interview-timeline-item__block {
  line-height: 1.7;
  color: #334155;
  word-break: break-word;
}
</style>
