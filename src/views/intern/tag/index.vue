<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="标签名称" prop="tagName">
              <el-input v-model="queryParams.tagName" placeholder="请输入标签名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="标签类型" prop="tagType">
              <el-select v-model="queryParams.tagType" placeholder="请选择标签类型" clearable style="width: 140px">
                <el-option v-for="type in tagTypeOptions" :key="type.value" :label="type.label" :value="type.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 110px">
                <el-option label="正常" value="0" />
                <el-option label="停用" value="1" />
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
            <el-button v-hasPermi="['intern:tag:add']" type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:tag:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">修改</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:tag:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">删除</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['intern:tag:export']" type="warning" plain icon="Download" @click="handleExport">导出</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="tagList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="标签名称" align="center" prop="tagName" min-width="140">
          <template #default="scope">
            <el-tag :style="getTagStyle(scope.row.color)">{{ scope.row.tagName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="标签类型" align="center" prop="tagType" width="120">
          <template #default="scope">
            <span>{{ getTagTypeLabel(scope.row.tagType) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="颜色" align="center" prop="color" width="120">
          <template #default="scope">
            <span class="color-swatch" :style="{ backgroundColor: scope.row.color || '#909399' }"></span>
            <span>{{ scope.row.color || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="排序" align="center" prop="sort" width="80" />
        <el-table-column label="状态" align="center" prop="status" width="90">
          <template #default="scope">
            <el-tag :type="scope.row.status === '0' ? 'success' : 'info'">{{ scope.row.status === '0' ? '正常' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="备注" align="center" prop="remark" min-width="180" show-overflow-tooltip />
        <el-table-column label="创建时间" align="center" prop="createTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" fixed="right" width="110" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button v-hasPermi="['intern:tag:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button v-hasPermi="['intern:tag:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <el-dialog v-model="dialog.visible" :title="dialog.title" width="560px" append-to-body>
      <el-form ref="tagFormRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="标签名称" prop="tagName">
          <el-input v-model="form.tagName" placeholder="请输入标签名称" maxlength="50" />
        </el-form-item>
        <el-form-item label="标签类型" prop="tagType">
          <el-select v-model="form.tagType" placeholder="请选择标签类型" style="width: 100%">
            <el-option v-for="type in tagTypeOptions" :key="type.value" :label="type.label" :value="type.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="标签颜色" prop="color">
          <el-color-picker v-model="form.color" />
          <el-input v-model="form.color" placeholder="#409EFF" maxlength="30" class="color-input" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" :max="9999" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" :rows="3" maxlength="500" show-word-limit />
        </el-form-item>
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

<script setup name="InternTag" lang="ts">
import { listTag, getTag, delTag, addTag, updateTag } from '@/api/intern/tag';
import { TagVO, TagQuery, TagForm } from '@/api/intern/tag/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const tagTypeOptions = [
  { label: '公司标签', value: 'company' },
  { label: '岗位标签', value: 'job' },
  { label: '投递标签', value: 'application' }
];

const tagList = ref<TagVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const tagFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: TagForm = {
  id: undefined,
  tagName: undefined,
  tagType: 'company',
  color: '#409EFF',
  sort: 0,
  status: '0',
  remark: undefined
};

const data = reactive<PageData<TagForm, TagQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    tagName: undefined,
    tagType: undefined,
    status: undefined
  },
  rules: {
    tagName: [{ required: true, message: '标签名称不能为空', trigger: 'blur' }],
    tagType: [{ required: true, message: '标签类型不能为空', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询标签列表 */
const getList = async () => {
  loading.value = true;
  const res = await listTag(queryParams.value);
  tagList.value = res.rows;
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
  tagFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: TagVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加标签';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: TagVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getTag(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改标签';
};

/** 提交按钮 */
const submitForm = () => {
  tagFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateTag(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addTag(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess('操作成功');
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: TagVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除标签编号为"' + _ids + '"的数据项？').finally(() => (loading.value = false));
  await delTag(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  await getList();
};

const handleExport = () => {
  proxy?.download(
    'intern/tag/export',
    {
      ...queryParams.value
    },
    `tag_${new Date().getTime()}.xlsx`
  );
};

const getTagTypeLabel = (value?: string) => {
  return tagTypeOptions.find((item) => item.value === value)?.label || value || '-';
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

onMounted(() => {
  getList();
});
</script>

<style scoped>
.color-swatch {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 6px;
  border-radius: 50%;
}

.color-input {
  width: 180px;
  margin-left: 10px;
}
</style>
