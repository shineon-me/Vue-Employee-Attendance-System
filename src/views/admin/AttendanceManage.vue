<template>
  <div class="attendance-manage">
    <div class="page-header">
      <h2>考勤管理</h2>
      <el-button type="success" @click="handleExport">
        <component :is="Download" />
        导出报表
      </el-button>
    </div>
    
    <div class="filter-bar">
      <el-select v-model="departmentFilter" placeholder="选择部门">
        <el-option label="全部" value="" />
        <el-option label="技术部" value="技术部" />
        <el-option label="市场部" value="市场部" />
        <el-option label="财务部" value="财务部" />
        <el-option label="人事部" value="人事部" />
      </el-select>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
      />
      <el-select v-model="statusFilter" placeholder="选择状态">
        <el-option label="全部" value="" />
        <el-option label="正常" value="normal" />
        <el-option label="迟到" value="late" />
        <el-option label="早退" value="early" />
        <el-option label="缺勤" value="absent" />
      </el-select>
      <el-button type="primary" @click="handleFilter" class="search-btn">
        查询
      </el-button>
    </div>
    
    <el-card class="list-card">
      <el-table :data="attendanceList" border class="attendance-table">
        <el-table-column prop="date" label="日期" />
        <el-table-column prop="userName" label="员工姓名" />
        <el-table-column prop="department" label="部门" />
        <el-table-column prop="checkInTime" label="上班时间" />
        <el-table-column prop="checkOutTime" label="下班时间" />
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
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
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { 
  ElCard, ElTable, ElTableColumn, ElPagination,
  ElDatePicker, ElSelect, ElOption, ElTag, ElButton, ElMessage 
} from 'element-plus'
import { Download } from 'lucide-vue-next'
import { useAttendanceStore } from '@/stores/attendance'

const attendanceStore = useAttendanceStore()

const attendanceList = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dateRange = ref(null)
const statusFilter = ref('')
const departmentFilter = ref('')

onMounted(() => {
  loadAttendance()
})

async function loadAttendance() {
  const params = {
    page: currentPage.value,
    size: pageSize.value
  }
  
  if (departmentFilter.value) {
    params.department = departmentFilter.value
  }
  
  if (dateRange.value && dateRange.value.length === 2) {
    params.startDate = formatDate(dateRange.value[0])
    params.endDate = formatDate(dateRange.value[1])
  }
  
  if (statusFilter.value) {
    params.status = statusFilter.value
  }
  
  const result = await attendanceStore.getAllAttendance(params)
  if (result.list) {
    attendanceList.value = result.list
    total.value = result.total
  }
}

async function handleExport() {
  const params = {}
  
  if (departmentFilter.value) {
    params.department = departmentFilter.value
  }
  
  if (dateRange.value && dateRange.value.length === 2) {
    params.startDate = formatDate(dateRange.value[0])
    params.endDate = formatDate(dateRange.value[1])
  }
  
  if (statusFilter.value) {
    params.status = statusFilter.value
  }
  
  const result = await attendanceStore.exportAttendance(params)
  if (result.success) {
    ElMessage.success('报表导出成功')
    downloadFile(result.data, '考勤报表.xlsx')
  } else {
    ElMessage.error('导出失败')
  }
}

function downloadFile(content, filename) {
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.replace('.xlsx', '.csv')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function handleFilter() {
  currentPage.value = 1
  loadAttendance()
}

function handlePageChange(page) {
  currentPage.value = page
  loadAttendance()
}

function formatDate(date) {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function getStatusType(status) {
  const types = {
    normal: 'success',
    late: 'warning',
    early: 'warning',
    absent: 'danger'
  }
  return types[status] || 'info'
}

function getStatusText(status) {
  const texts = {
    normal: '正常',
    late: '迟到',
    early: '早退',
    absent: '缺勤'
  }
  return texts[status] || status
}
</script>

<style scoped>
.attendance-manage {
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

.filter-bar {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  align-items: center;
}

.search-btn {
  width: 80px;
}

.list-card {
  padding: 20px;
}

.attendance-table {
  margin-bottom: 20px;
}

.pagination {
  text-align: center;
}

@media screen and (max-width: 768px) {
  .attendance-manage {
    padding: 10px;
  }
  
  .filter-bar {
    flex-direction: column;
  }
  
  .attendance-table :deep(.el-table__header) {
    font-size: 12px;
  }
  
  .attendance-table :deep(.el-table__row) {
    font-size: 12px;
  }
}
</style>
