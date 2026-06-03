<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="简历名称" prop="resumeName">
              <el-input v-model="queryParams.resumeName" placeholder="请输入简历名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="岗位方向" prop="targetDirection">
              <el-input v-model="queryParams.targetDirection" placeholder="请输入岗位方向" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="是否默认" prop="isDefault">
              <el-select v-model="queryParams.isDefault" placeholder="请选择" clearable style="width: 120px">
                <el-option label="默认" value="Y" />
                <el-option label="非默认" value="N" />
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
            <el-button v-hasPermi="['intern:resume:add']" type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:resume:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">修改</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:resume:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">
              删除
            </el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:resume:export']" type="warning" plain icon="Download" @click="handleExport">导出</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="resumeList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="简历名称" align="center" prop="resumeName" min-width="160" show-overflow-tooltip />
        <el-table-column label="岗位方向" align="center" prop="targetDirection" min-width="140" show-overflow-tooltip />
        <el-table-column label="版本号" align="center" prop="versionNo" width="100" />
        <el-table-column label="默认" align="center" prop="isDefault" width="90">
          <template #default="scope">
            <el-tag v-if="scope.row.isDefault === 'Y'" type="success">默认</el-tag>
            <el-tag v-else type="info">否</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="文件" align="center" min-width="120">
          <template #default="scope">
            <el-link v-if="scope.row.fileAddress" :href="scope.row.fileAddress" target="_blank" type="primary" :underline="false">查看</el-link>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="附件ID" align="center" prop="attachmentId" width="110" />
        <el-table-column label="创建时间" align="center" prop="createTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" fixed="right" width="180" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="设置默认" placement="top">
              <el-button
                v-hasPermi="['intern:resume:setDefault']"
                link
                type="primary"
                icon="Finished"
                :disabled="scope.row.isDefault === 'Y'"
                @click="handleSetDefault(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="修改" placement="top">
              <el-button v-hasPermi="['intern:resume:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button v-hasPermi="['intern:resume:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <el-dialog v-model="dialog.visible" :title="dialog.title" width="760px" append-to-body>
      <el-form ref="resumeFormRef" :model="form" :rules="rules" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="简历名称" prop="resumeName">
              <el-input v-model="form.resumeName" placeholder="请输入简历名称" maxlength="100" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="岗位方向" prop="targetDirection">
              <el-input v-model="form.targetDirection" placeholder="例如 Java 后端" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="版本号" prop="versionNo">
              <el-input v-model="form.versionNo" placeholder="例如 v1.0" maxlength="30" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否默认" prop="isDefault">
              <el-switch v-model="form.isDefault" active-value="Y" inactive-value="N" active-text="默认" inactive-text="非默认" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="上传简历" prop="ossId">
              <file-upload v-model="form.ossId" :limit="1" :file-size="10" :file-type="['pdf', 'doc', 'docx']" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="附件记录ID" prop="attachmentId">
              <el-input v-model="form.attachmentId" placeholder="可绑定 intern_attachment 附件ID" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="文件地址" prop="fileAddress">
              <el-input v-model="form.fileAddress" placeholder="可直接填写文件URL" maxlength="500" />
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

<script setup name="InternResume" lang="ts">
import { listResume, getResume, delResume, addResume, updateResume, setDefaultResume } from '@/api/intern/resume';
import { ResumeVO, ResumeQuery, ResumeForm } from '@/api/intern/resume/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const resumeList = ref<ResumeVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const resumeFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: ResumeForm = {
  id: undefined,
  resumeName: undefined,
  targetDirection: undefined,
  fileAddress: undefined,
  versionNo: undefined,
  ossId: undefined,
  attachmentId: undefined,
  isDefault: 'N',
  remark: undefined
};

const data = reactive<PageData<ResumeForm, ResumeQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    resumeName: undefined,
    targetDirection: undefined,
    versionNo: undefined,
    isDefault: undefined
  },
  rules: {
    resumeName: [{ required: true, message: '简历名称不能为空', trigger: 'blur' }],
    targetDirection: [{ required: true, message: '目标岗位方向不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询简历版本列表 */
const getList = async () => {
  loading.value = true;
  const res = await listResume(queryParams.value);
  resumeList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  resumeFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: ResumeVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加简历版本';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: ResumeVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getResume(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改简历版本';
};

/** 提交按钮 */
const submitForm = () => {
  resumeFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateResume(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addResume(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess('操作成功');
      dialog.visible = false;
      await getList();
    }
  });
};

/** 设置默认简历 */
const handleSetDefault = async (row: ResumeVO) => {
  await proxy?.$modal.confirm('是否确认将"' + row.resumeName + '"设为默认简历？');
  await setDefaultResume(row.id);
  proxy?.$modal.msgSuccess('设置成功');
  await getList();
};

/** 删除按钮操作 */
const handleDelete = async (row?: ResumeVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除简历编号为"' + _ids + '"的数据项？').finally(() => (loading.value = false));
  await delResume(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  await getList();
};

const handleExport = () => {
  proxy?.download(
    'intern/resume/export',
    {
      ...queryParams.value
    },
    `resume_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
