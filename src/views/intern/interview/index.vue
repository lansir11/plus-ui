<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="投递记录" prop="applicationId">
              <el-select v-model="queryParams.applicationId" placeholder="请选择投递记录" clearable filterable style="width: 260px">
                <el-option v-for="application in applicationOptions" :key="application.id" :label="formatApplicationOption(application)" :value="application.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="面试类型" prop="interviewType">
              <el-select v-model="queryParams.interviewType" placeholder="请选择面试类型" clearable style="width: 130px">
                <el-option v-for="type in interviewTypeOptions" :key="type.value" :label="type.label" :value="type.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="面试结果" prop="result">
              <el-select v-model="queryParams.result" placeholder="请选择面试结果" clearable style="width: 130px">
                <el-option v-for="result in resultOptions" :key="result.value" :label="result.label" :value="result.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="面试时间">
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
            <el-button v-hasPermi="['intern:interview:add']" type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:interview:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">修改</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:interview:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">删除</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:interview:export']" type="warning" plain icon="Download" @click="handleExport">导出</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="interviewList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="公司" align="center" prop="companyName" min-width="150" show-overflow-tooltip />
        <el-table-column label="岗位" align="center" prop="jobName" min-width="160" show-overflow-tooltip />
        <el-table-column label="轮次" align="center" prop="roundNo" width="80" />
        <el-table-column label="面试类型" align="center" prop="interviewType" width="110">
          <template #default="scope">
            <el-tag type="primary">{{ getInterviewTypeLabel(scope.row.interviewType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="面试时间" align="center" prop="interviewTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.interviewTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="面试官" align="center" prop="interviewer" width="120" show-overflow-tooltip />
        <el-table-column label="地点/会议链接" align="center" prop="location" min-width="180" show-overflow-tooltip />
        <el-table-column label="结果" align="center" prop="result" width="100">
          <template #default="scope">
            <el-tag :type="getResultTagType(scope.row.result)">{{ getResultLabel(scope.row.result) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="下次跟进" align="center" prop="nextFollowTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.nextFollowTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="备注" align="center" prop="remark" min-width="160" show-overflow-tooltip />
        <el-table-column label="操作" align="center" fixed="right" width="130" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button v-hasPermi="['intern:interview:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button v-hasPermi="['intern:interview:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <el-dialog v-model="dialog.visible" :title="dialog.title" width="900px" append-to-body>
      <el-form ref="interviewFormRef" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="投递记录" prop="applicationId">
              <el-select v-model="form.applicationId" placeholder="请选择投递记录" clearable filterable style="width: 100%">
                <el-option v-for="application in applicationOptions" :key="application.id" :label="formatApplicationOption(application)" :value="application.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="面试轮次" prop="roundNo">
              <el-input-number v-model="form.roundNo" :min="1" :max="20" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="面试类型" prop="interviewType">
              <el-select v-model="form.interviewType" placeholder="请选择面试类型" clearable style="width: 100%">
                <el-option v-for="type in interviewTypeOptions" :key="type.value" :label="type.label" :value="type.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="面试结果" prop="result">
              <el-select v-model="form.result" placeholder="请选择面试结果" clearable style="width: 100%">
                <el-option v-for="result in resultOptions" :key="result.value" :label="result.label" :value="result.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="面试时间" prop="interviewTime">
              <el-date-picker v-model="form.interviewTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="请选择面试时间" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="下次跟进时间" prop="nextFollowTime">
              <el-date-picker v-model="form.nextFollowTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="请选择下次跟进时间" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="面试官" prop="interviewer">
              <el-input v-model="form.interviewer" placeholder="请输入面试官" maxlength="100" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="地点/会议链接" prop="location">
              <el-input v-model="form.location" placeholder="请输入地点或会议链接" maxlength="255" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="面试问题" prop="questionNote">
              <el-input v-model="form.questionNote" type="textarea" placeholder="记录被问到的问题、追问点和代码题" :rows="4" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="回答复盘" prop="reviewNote">
              <el-input v-model="form.reviewNote" type="textarea" placeholder="复盘回答质量、薄弱知识点和改进计划" :rows="4" />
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
  </div>
</template>

<script setup name="InternInterview" lang="ts">
import { listApplication } from '@/api/intern/application';
import { ApplicationVO } from '@/api/intern/application/types';
import { listInterview, getInterview, delInterview, addInterview, updateInterview } from '@/api/intern/interview';
import { InterviewVO, InterviewQuery, InterviewForm } from '@/api/intern/interview/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

type TagType = 'success' | 'warning' | 'info' | 'primary' | 'danger';

const interviewTypeOptions = [
  { label: '技术面', value: 'tech' },
  { label: 'HR面', value: 'hr' },
  { label: '笔试', value: 'written' },
  { label: '主管面', value: 'manager' },
  { label: '其他', value: 'other' }
];

const resultOptions: Array<{ label: string; value: string; tagType: TagType }> = [
  { label: '待定', value: 'pending', tagType: 'info' },
  { label: '通过', value: 'pass', tagType: 'success' },
  { label: '未通过', value: 'fail', tagType: 'danger' },
  { label: '取消', value: 'cancel', tagType: 'warning' }
];

const interviewList = ref<InterviewVO[]>([]);
const applicationOptions = ref<ApplicationVO[]>([]);
const dateRange = ref<[string, string] | []>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const interviewFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: InterviewForm = {
  id: undefined,
  applicationId: undefined,
  roundNo: 1,
  interviewType: undefined,
  interviewTime: undefined,
  interviewer: undefined,
  location: undefined,
  questionNote: undefined,
  reviewNote: undefined,
  result: 'pending',
  nextFollowTime: undefined,
  remark: undefined
};

const data = reactive<PageData<InterviewForm, InterviewQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    applicationId: undefined,
    roundNo: undefined,
    interviewType: undefined,
    interviewer: undefined,
    result: undefined
  },
  rules: {
    applicationId: [{ required: true, message: '投递记录不能为空', trigger: 'change' }],
    roundNo: [{ required: true, message: '面试轮次不能为空', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const buildQuery = () => {
  return proxy?.addDateRange({ ...queryParams.value }, dateRange.value, 'InterviewTime') as InterviewQuery;
};

/** 查询面试记录列表 */
const getList = async () => {
  loading.value = true;
  const res = await listInterview(buildQuery());
  interviewList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

const getOptions = async () => {
  const res = await listApplication({ pageNum: 1, pageSize: 1000 });
  applicationOptions.value = res.rows;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  interviewFormRef.value?.resetFields();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  dateRange.value = [];
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: InterviewVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加面试记录';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: InterviewVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getInterview(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改面试记录';
};

/** 提交按钮 */
const submitForm = () => {
  interviewFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateInterview(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addInterview(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess('操作成功');
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: InterviewVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除面试编号为"' + _ids + '"的数据项？').finally(() => (loading.value = false));
  await delInterview(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  await getList();
};

const handleExport = () => {
  proxy?.download(
    'intern/interview/export',
    {
      ...buildQuery()
    },
    `interview_${new Date().getTime()}.xlsx`
  );
};

const getInterviewTypeLabel = (value?: string) => {
  return interviewTypeOptions.find((item) => item.value === value)?.label || value || '-';
};

const getResultLabel = (value?: string) => {
  return resultOptions.find((item) => item.value === value)?.label || value || '-';
};

const getResultTagType = (value?: string) => {
  return resultOptions.find((item) => item.value === value)?.tagType || 'info';
};

const formatApplicationOption = (application: ApplicationVO) => {
  const companyName = application.companyName || '未命名公司';
  const jobName = application.jobName || '未命名岗位';
  return `${companyName} / ${jobName}`;
};

onMounted(async () => {
  await getOptions();
  await getList();
});
</script>
