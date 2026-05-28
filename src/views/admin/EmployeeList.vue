<template>
  <div class="employee-list">
    <div class="page-header">
      <h2>员工管理</h2>
      <el-button type="primary" @click="openAddModal">
        <Plus />
        添加员工
      </el-button>
    </div>
    
    <el-card class="list-card">
      <div class="search-bar">
        <el-select v-model="selectedDepartment" placeholder="选择部门" class="dept-select" @change="handleDepartmentChange">
          <el-option label="全部" value="" />
          <el-option label="技术部" value="技术部" />
          <el-option label="市场部" value="市场部" />
          <el-option label="财务部" value="财务部" />
          <el-option label="人事部" value="人事部" />
        </el-select>
        <el-input 
          v-model="searchKeyword" 
          placeholder="搜索员工姓名或用户名"
          :prefix-icon="ElSearch"
          class="search-input"
          @keyup.enter="handleSearch"
        />
        <el-button type="primary" @click="handleSearch" class="search-btn">
          查询
        </el-button>
      </div>
      
      <el-table :data="employeeList" border class="employee-table">
        <el-table-column prop="name" label="姓名" width="90" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="department" label="部门" width="90" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="email" label="邮箱" min-width="150" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'" size="small">
              {{ scope.row.status === 'active' ? '在职' : '离职' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220">
          <template #default="scope">
            <div class="action-buttons">
              <el-button size="small" type="primary" @click="openEditModal(scope.row)">
                <ElEdit style="margin-right: 4px;" />
                编辑
              </el-button>
              <el-button size="small" type="warning" @click="openResetPasswordModal(scope.row)">
                重置密码
              </el-button>
              <el-button size="small" type="danger" @click="handleDelete(scope.row)">
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
      
      <el-pagination
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        @current-change="handlePageChange"
        layout="prev, pager, next"
        class="pagination"
      />
    </el-card>
    
    <el-dialog :title="isEdit ? '编辑员工' : '添加员工'" v-model="showModal" width="480px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="isEdit" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="部门" prop="department">
          <el-select v-model="form.department" placeholder="请选择部门">
            <el-option label="技术部" value="技术部" />
            <el-option label="市场部" value="市场部" />
            <el-option label="财务部" value="财务部" />
            <el-option label="人事部" value="人事部" />
          </el-select>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status">
            <el-option label="在职" value="active" />
            <el-option label="离职" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item label="年假余额">
          <el-input-number v-model="form.annualLeaveBalance" :min="0" :max="30" />
          <span style="margin-left: 10px;">天</span>
        </el-form-item>
        <el-form-item v-if="!isEdit" label="初始密码">
          <el-input v-model="form.password" type="password" placeholder="默认为123456" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
    
    <el-dialog title="重置密码" v-model="showResetModal" width="400px">
      <div class="reset-tip">
        <el-alert
          title="提示"
          type="info"
          :closable="false"
          show-icon
        >
          若不输入新密码，将重置为默认密码：<strong>123456</strong>
        </el-alert>
      </div>
      <el-form :model="resetPasswordForm" label-width="100px">
        <el-form-item label="员工">
          <el-input :value="resetPasswordForm.employeeName" disabled />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="resetPasswordForm.newPassword" type="password" placeholder="留空则使用默认密码 123456" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleCancelReset">取消</el-button>
        <el-button type="primary" @click="handleResetPassword">确认重置</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { 
  ElCard, ElTable, ElTableColumn, ElPagination, 
  ElButton, ElInput, ElSelect, ElOption, ElTag, 
  ElDialog, ElForm, ElFormItem, ElMessage, ElMessageBox
} from 'element-plus'
import { Trash2 } from 'lucide-vue-next'
import { Plus, Search as ElSearch, Edit as ElEdit } from '@element-plus/icons-vue'
import { getEmployeeListApi, addEmployeeApi, updateEmployeeApi, deleteEmployeeApi, resetPasswordApi } from '@/api/user'

const employeeList = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchKeyword = ref('')
const selectedDepartment = ref('')

const showModal = ref(false)
const showResetModal = ref(false)
const resetPasswordForm = reactive({
  employeeId: null,
  employeeName: '',
  newPassword: ''
})
const isEdit = ref(false)
const form = reactive({
  id: null,
  username: '',
  name: '',
  department: '',
  phone: '',
  email: '',
  password: '',
  status: 'active',
  annualLeaveBalance: 15
})

onMounted(() => {
  loadEmployees()
})

async function loadEmployees() {
  const params = {}
  
  if (selectedDepartment.value) {
    params.department = selectedDepartment.value
  }
  
  const result = await getEmployeeListApi(params)
  if (result.success) {
    let list = result.data.list
    if (searchKeyword.value) {
      list = list.filter(item => 
        item.name.includes(searchKeyword.value) || 
        item.username.includes(searchKeyword.value)
      )
    }
    employeeList.value = list.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value)
    total.value = list.length
  }
}

function handleSearch() {
  currentPage.value = 1
  loadEmployees()
}

function handleDepartmentChange() {
  currentPage.value = 1
  loadEmployees()
}

function openResetPasswordModal(row) {
  resetPasswordForm.employeeId = row.id
  resetPasswordForm.employeeName = row.name
  resetPasswordForm.newPassword = ''
  showResetModal.value = true
}

async function handleResetPassword() {
  const password = resetPasswordForm.newPassword || '123456'
  
  const result = await resetPasswordApi(resetPasswordForm.employeeId, {
    password: password
  })
  
  if (result.success) {
    ElMessage.success(`密码已重置为：${password}`)
    showResetModal.value = false
  } else {
    ElMessage.error(result.message)
  }
}

function handlePageChange(page) {
  currentPage.value = page
  loadEmployees()
}

function handleCancel() {
  showModal.value = false
}

function handleCancelReset() {
  showResetModal.value = false
}

function openAddModal() {
  console.log('openAddModal clicked')
  isEdit.value = false
  form.id = null
  form.username = ''
  form.name = ''
  form.department = ''
  form.phone = ''
  form.email = ''
  form.password = ''
  form.status = 'active'
  form.annualLeaveBalance = 15
  showModal.value = true
  console.log('showModal set to:', showModal.value)
}

function openEditModal(row) {
  isEdit.value = true
  form.id = row.id
  form.username = row.username
  form.name = row.name
  form.department = row.department
  form.phone = row.phone
  form.email = row.email
  form.status = row.status || 'active'
  form.annualLeaveBalance = row.annualLeaveBalance || 15
  showModal.value = true
}

async function handleSave() {
  if (!form.username || !form.name || !form.department) {
    ElMessage.error('请填写必填字段')
    return
  }
  
  const usersResult = await getEmployeeListApi()
  if (!usersResult.success) {
    ElMessage.error('获取员工列表失败')
    return
  }
  
  const allUsers = usersResult.data.list
  
  if (!isEdit.value) {
    const phoneExists = allUsers.some(u => u.phone === form.phone && form.phone)
    if (phoneExists) {
      ElMessage.error('该手机号已被使用')
      return
    }
    
    const emailExists = allUsers.some(u => u.email === form.email && form.email)
    if (emailExists) {
      ElMessage.error('该邮箱已被使用')
      return
    }
    
    const usernameExists = allUsers.some(u => u.username === form.username)
    if (usernameExists) {
      ElMessage.error('该用户名已被使用')
      return
    }
  } else {
    const phoneExists = allUsers.some(u => u.phone === form.phone && form.phone && u.id !== form.id)
    if (phoneExists) {
      ElMessage.error('该手机号已被其他员工使用')
      return
    }
    
    const emailExists = allUsers.some(u => u.email === form.email && form.email && u.id !== form.id)
    if (emailExists) {
      ElMessage.error('该邮箱已被其他员工使用')
      return
    }
  }
  
  let result
  if (isEdit.value) {
    result = await updateEmployeeApi(form.id, {
      name: form.name,
      department: form.department,
      phone: form.phone,
      email: form.email,
      status: form.status,
      annualLeaveBalance: form.annualLeaveBalance
    })
  } else {
    result = await addEmployeeApi({
      username: form.username,
      name: form.name,
      department: form.department,
      phone: form.phone,
      email: form.email,
      password: form.password,
      status: form.status,
      annualLeaveBalance: form.annualLeaveBalance
    })
  }
  
  if (result.success) {
    ElMessage.success(result.message)
    showModal.value = false
    loadEmployees()
  } else {
    ElMessage.error(result.message)
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(
      `确定要删除员工 ${row.name} 吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    const result = await deleteEmployeeApi(row.id)
    if (result.success) {
      ElMessage.success(result.message)
      loadEmployees()
    } else {
      ElMessage.error(result.message)
    }
  } catch (e) {
    ElMessage.info('已取消删除')
  }
}
</script>

<style scoped>
.employee-list {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 24px;
  color: #303133;
  margin: 0;
}

.list-card {
  padding: 20px;
}

.search-bar {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.dept-select {
  width: 150px;
}

.search-input {
  flex: 1;
  min-width: 200px;
}

.search-btn {
  width: 80px;
}

.employee-table {
  margin-bottom: 20px;
}

.pagination {
  text-align: center;
}

.action-buttons {
  display: flex;
  flex-wrap: nowrap;
  gap: 6px;
  justify-content: center;
  align-items: center;
}

.action-buttons .el-button {
  flex-shrink: 0;
  white-space: nowrap;
}

.reset-tip {
  margin-bottom: 15px;
}

@media screen and (max-width: 768px) {
  .employee-list {
    padding: 10px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .search-input {
    width: 100%;
  }
  
  .employee-table :deep(.el-table__header) {
    font-size: 12px;
  }
  
  .employee-table :deep(.el-table__row) {
    font-size: 12px;
  }
}
</style>
