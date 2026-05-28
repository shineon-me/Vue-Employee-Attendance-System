<template>
  <div class="leave-page">
    <div class="page-header">
      <h2>请假申请</h2>
      <el-button type="text" @click="forceRefresh" class="refresh-btn">
        <component :is="RefreshCw" />
        刷新
      </el-button>
    </div>
    
    <el-card class="apply-card">
      <div class="vacation-balance" v-if="vacationBalance">
        <div class="balance-item">
          <span class="balance-label">年假剩余</span>
          <span class="balance-value">{{ vacationBalance.annual }} 天</span>
        </div>
      </div>
      
      <el-form ref="leaveForm" :model="form" label-width="80px" class="leave-form">
        <el-form-item label="请假类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择请假类型" @change="handleTypeChange">
            <el-option label="年假" value="annual" />
            <el-option label="病假" value="sick" />
            <el-option label="事假" value="personal" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="请假时间" prop="dateRange">
          <el-date-picker
            v-model="form.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleDateChange"
          />
        </el-form-item>
        
        <el-form-item label="请假时长" prop="duration">
          <div class="duration-info">
            <el-tag type="primary" size="large">{{ leaveDuration }} 天</el-tag>
            <span class="duration-tip">（自动计算）</span>
          </div>
        </el-form-item>
        
        <el-form-item label="请假原因" prop="reason">
          <el-input 
            v-model="form.reason" 
            type="textarea"
            placeholder="请输入请假原因"
            :rows="4"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" class="submit-btn" @click="handleSubmit">
            <component :is="Send" />
            提交申请
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-card class="history-card">
      <div class="card-header">
        <h3>申请记录</h3>
      </div>
      
      <div v-if="leaveList.length === 0" class="empty-state">
        <component :is="FileText" />
        <p>暂无申请记录</p>
      </div>
      
      <div v-else class="leave-list">
        <div 
          v-for="leave in leaveList" 
          :key="leave.id" 
          class="leave-item"
          @click="showDetail(leave)"
        >
          <div class="leave-info">
            <div class="leave-header">
              <el-tag :type="getTypeTag(leave.type)">{{ getTypeText(leave.type) }}</el-tag>
              <el-tag :type="getStatusTag(leave.status)">{{ getStatusText(leave.status) }}</el-tag>
            </div>
            <div class="leave-date">{{ leave.startDate }} 至 {{ leave.endDate }}</div>
            <div class="leave-reason">{{ leave.reason }}</div>
          </div>
          <div class="leave-time">{{ leave.createdAt }}</div>
          <div class="leave-arrow">查看详情</div>
        </div>
      </div>
    </el-card>
    
    <el-dialog
      v-model="showDetailModal"
      title="请假详情"
      width="90%"
      max-width="400px"
    >
      <div class="detail-content" v-if="selectedLeave">
        <div class="detail-row">
          <span class="detail-label">请假类型</span>
          <el-tag :type="getTypeTag(selectedLeave.type)">{{ getTypeText(selectedLeave.type) }}</el-tag>
        </div>
        <div class="detail-row">
          <span class="detail-label">请假时间</span>
          <span class="detail-value">{{ selectedLeave.startDate }} 至 {{ selectedLeave.endDate }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">请假时长</span>
          <span class="detail-value">{{ getLeaveDays(selectedLeave) }} 天</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">审批状态</span>
          <el-tag :type="getStatusTag(selectedLeave.status)">{{ getStatusText(selectedLeave.status) }}</el-tag>
        </div>
        <div class="detail-row">
          <span class="detail-label">请假原因</span>
          <span class="detail-value">{{ selectedLeave.reason }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">提交时间</span>
          <span class="detail-value">{{ selectedLeave.createdAt }}</span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onActivated, computed } from 'vue'
import { ElCard, ElForm, ElFormItem, ElSelect, ElOption, ElDatePicker, ElInput, ElButton, ElTag, ElMessage, ElDialog } from 'element-plus'
import { Send, FileText, RefreshCw } from 'lucide-vue-next'
import { applyLeaveApi, getMyLeaveApi } from '@/api/leave'
import { getUserInfoApi } from '@/api/user'

const form = reactive({
  type: '',
  dateRange: null,
  reason: ''
})

const leaveList = ref([])
const vacationBalance = ref({
  annual: 15
})
const showDetailModal = ref(false)
const selectedLeave = ref(null)

const leaveDuration = computed(() => {
  if (!form.dateRange || form.dateRange.length !== 2) {
    return 0
  }
  
  const start = new Date(form.dateRange[0])
  const end = new Date(form.dateRange[1])
  const diffTime = Math.abs(end - start)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
  
  return diffDays
})

onMounted(() => {
  loadLeaveList()
})

onActivated(() => {
  loadLeaveList()
})

function forceRefresh() {
  loadLeaveList()
  ElMessage.success('刷新成功')
}

async function loadLeaveList() {
  const [leaveResult, userResult] = await Promise.all([
    getMyLeaveApi(),
    getUserInfoApi()
  ])
  
  if (leaveResult.success) {
    leaveList.value = leaveResult.data
  }
  
  if (userResult.success) {
    vacationBalance.value = {
      annual: userResult.data.annualLeaveBalance || 15
    }
  }
}

function handleTypeChange() {
}

function handleDateChange() {
}

async function handleSubmit() {
  if (!form.type) {
    ElMessage.error('请选择请假类型')
    return
  }
  
  if (!form.dateRange || form.dateRange.length !== 2) {
    ElMessage.error('请选择请假时间')
    return
  }
  
  if (form.type === 'annual' && leaveDuration.value > vacationBalance.value.annual) {
    ElMessage.error(`年假余额不足，剩余 ${vacationBalance.value.annual} 天`)
    return
  }
  
  if (!form.reason.trim()) {
    ElMessage.error('请输入请假原因')
    return
  }
  
  const data = {
    type: form.type,
    startDate: formatDate(form.dateRange[0]),
    endDate: formatDate(form.dateRange[1]),
    reason: form.reason
  }
  
  const result = await applyLeaveApi(data)
  if (result.success) {
    ElMessage.success(result.message)
    form.type = ''
    form.dateRange = null
    form.reason = ''
    await loadLeaveList()
  } else {
    ElMessage.error(result.message)
  }
}

function formatDate(date) {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function getTypeTag(type) {
  const tags = {
    annual: 'primary',
    sick: 'success',
    personal: 'info'
  }
  return tags[type] || 'info'
}

function getTypeText(type) {
  const texts = {
    annual: '年假',
    sick: '病假',
    personal: '事假'
  }
  return texts[type] || type
}

function getStatusTag(status) {
  const tags = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return tags[status] || 'info'
}

function getStatusText(status) {
  const texts = {
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

function showDetail(leave) {
  selectedLeave.value = leave
  showDetailModal.value = true
}

function getLeaveDays(leave) {
  const start = new Date(leave.startDate)
  const end = new Date(leave.endDate)
  const diffTime = Math.abs(end - start)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
  return diffDays
}
</script>

<style scoped>
.leave-page {
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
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

.refresh-btn {
  color: #409eff;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.refresh-btn svg {
  width: 16px;
  height: 16px;
}

.apply-card {
  margin-bottom: 20px;
  padding: 25px;
}

.vacation-balance {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  color: white;
}

.balance-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.balance-label {
  font-size: 14px;
  opacity: 0.9;
}

.balance-value {
  font-size: 24px;
  font-weight: 600;
}

.duration-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.duration-tip {
  font-size: 13px;
  color: #909399;
}

.leave-form {
  max-width: 100%;
}

.submit-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
}

.history-card {
  padding: 20px;
}

.card-header {
  margin-bottom: 20px;
}

.card-header h3 {
  font-size: 16px;
  color: #303133;
  margin: 0;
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

.leave-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.leave-item {
  display: flex;
  justify-content: space-between;
  padding: 20px;
  background: #f9fafc;
  border-radius: 12px;
}

.leave-info {
  flex: 1;
}

.leave-header {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.leave-date {
  font-size: 14px;
  color: #606266;
  margin-bottom: 5px;
}

.leave-reason {
  font-size: 13px;
  color: #909399;
}

.leave-time {
  font-size: 12px;
  color: #c0c4cc;
  white-space: nowrap;
}

.leave-arrow {
  font-size: 12px;
  color: #409eff;
  white-space: nowrap;
}

.detail-content {
  padding: 10px 0;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f2f6fc;
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-label {
  font-size: 14px;
  color: #909399;
}

.detail-value {
  font-size: 14px;
  color: #303133;
  text-align: right;
  flex: 1;
  margin-left: 20px;
}

@media screen and (max-width: 480px) {
  .leave-page {
    padding: 10px;
  }
  
  .apply-card {
    padding: 15px;
  }
  
  .leave-item {
    flex-direction: column;
    gap: 10px;
  }
  
  .leave-time {
    text-align: left;
  }
}
</style>
