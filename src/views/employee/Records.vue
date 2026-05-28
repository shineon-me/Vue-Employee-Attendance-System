<template>
  <div class="records-page">
    <div class="page-header">
      <h2>考勤记录</h2>
      <div class="filter-bar">
        <el-select v-model="selectedMonth" placeholder="选择月份" @change="handleMonthChange">
          <el-option v-for="month in monthOptions" :key="month.value" :label="month.label" :value="month.value" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleDateChange"
        />
      </div>
    </div>
    
    <el-card class="records-card">
      <div class="stats-row">
        <div class="stat-item">
          <span class="stat-num">{{ stats.total }}</span>
          <span class="stat-label">总记录</span>
        </div>
        <div class="stat-item">
          <span class="stat-num success">{{ stats.normal }}</span>
          <span class="stat-label">正常</span>
        </div>
        <div class="stat-item">
          <span class="stat-num warning">{{ stats.late }}</span>
          <span class="stat-label">迟到</span>
        </div>
        <div class="stat-item">
          <span class="stat-num danger">{{ stats.absent }}</span>
          <span class="stat-label">缺勤</span>
        </div>
      </div>
      
      <div class="record-table">
        <div class="table-header">
          <span>日期</span>
          <span>上班时间</span>
          <span>下班时间</span>
          <span>状态</span>
        </div>
        <div 
          v-for="record in records" 
          :key="record.id" 
          class="table-row"
        >
          <span class="row-date">
            <span class="date-day">{{ formatDay(record.date) }}</span>
            <span class="date-week">{{ formatWeek(record.date) }}</span>
          </span>
          <span>{{ record.checkInTime || '--' }}</span>
          <span>{{ record.checkOutTime || '--' }}</span>
          <span>
            <el-tag :type="getStatusType(record.status)" size="small">
              {{ getStatusText(record.status) }}
            </el-tag>
          </span>
        </div>
        <div v-if="records.length === 0" class="empty-state">
          <component :is="CalendarX" />
          <p>暂无考勤记录</p>
        </div>
      </div>
      
      <el-pagination
        v-if="total > pageSize"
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
import { ref, reactive, onMounted, computed } from 'vue'
import { ElDatePicker, ElCard, ElTag, ElPagination, ElSelect, ElOption } from 'element-plus'
import { CalendarX } from 'lucide-vue-next'
import { useAttendanceStore } from '@/stores/attendance'

const attendanceStore = useAttendanceStore()

const dateRange = ref(null)
const selectedMonth = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const records = ref([])

const stats = reactive({
  total: 0,
  normal: 0,
  late: 0,
  early: 0,
  absent: 0
})

const monthOptions = computed(() => {
  const options = []
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    options.push({
      value: `${year}-${month}`,
      label: `${year}年${parseInt(month)}月`
    })
  }
  return options
})

onMounted(() => {
  loadRecords()
})

async function loadRecords() {
  const params = {
    page: currentPage.value,
    size: pageSize.value
  }
  
  if (selectedMonth.value) {
    const [year, month] = selectedMonth.value.split('-')
    params.startDate = `${year}-${month}-01`
    params.endDate = `${year}-${month}-${getDaysInMonth(parseInt(year), parseInt(month))}`
  } else if (dateRange.value && dateRange.value.length === 2) {
    params.startDate = formatDate(dateRange.value[0])
    params.endDate = formatDate(dateRange.value[1])
  }
  
  const result = await attendanceStore.getMyAttendance(params)
  if (result.list) {
    records.value = result.list
    total.value = result.total
    calculateStats()
  }
}

function calculateStats() {
  stats.total = total.value
  stats.normal = records.value.filter(r => r.status === 'normal').length
  stats.late = records.value.filter(r => r.status === 'late').length
  stats.early = records.value.filter(r => r.status === 'early').length
  stats.absent = records.value.filter(r => r.status === 'absent').length
}

function handleDateChange() {
  selectedMonth.value = ''
  currentPage.value = 1
  loadRecords()
}

function handleMonthChange() {
  dateRange.value = null
  currentPage.value = 1
  loadRecords()
}

function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate()
}

function handlePageChange(page) {
  currentPage.value = page
  loadRecords()
}

function formatDate(date) {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function formatDay(date) {
  return new Date(date).getDate()
}

function formatWeek(date) {
  const weeks = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return weeks[new Date(date).getDay()]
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
.records-page {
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
  gap: 10px;
}

.records-card {
  padding: 20px;
}

.stats-row {
  display: flex;
  justify-content: space-around;
  padding: 20px;
  background: #f9fafc;
  border-radius: 12px;
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
}

.stat-num {
  display: block;
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}

.stat-num.success {
  color: #67c23a;
}

.stat-num.warning {
  color: #e6a23c;
}

.stat-num.danger {
  color: #f56c6c;
}

.stat-label {
  display: block;
  font-size: 13px;
  color: #909399;
  margin-top: 5px;
}

.record-table {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #ebeef5;
}

.table-header {
  display: flex;
  background: #f5f7fa;
  padding: 15px 20px;
  font-weight: 500;
  color: #606266;
  font-size: 14px;
}

.table-header span {
  flex: 1;
  text-align: center;
}

.table-row {
  display: flex;
  padding: 15px 20px;
  border-bottom: 1px solid #ebeef5;
  align-items: center;
}

.table-row:last-child {
  border-bottom: none;
}

.table-row span {
  flex: 1;
  text-align: center;
  font-size: 14px;
  color: #606266;
}

.row-date {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.date-day {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.date-week {
  font-size: 12px;
  color: #909399;
}

.empty-state {
  padding: 60px 20px;
  text-align: center;
  color: #909399;
}

.empty-state svg {
  width: 48px;
  height: 48px;
  margin-bottom: 15px;
  color: #dcdfe6;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

.pagination {
  margin-top: 20px;
  text-align: center;
}

@media screen and (max-width: 768px) {
  .records-page {
    padding: 10px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .stats-row {
    flex-wrap: wrap;
    gap: 15px;
  }
  
  .stat-item {
    flex: 1;
    min-width: 80px;
  }
  
  .table-header,
  .table-row {
    padding: 12px 10px;
  }
  
  .table-header span,
  .table-row span {
    font-size: 12px;
  }
  
  .date-day {
    font-size: 16px;
  }
}
</style>
