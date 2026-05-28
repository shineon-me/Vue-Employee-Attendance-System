<template>
  <div class="leave-approval">
    <div class="page-header">
      <h2>请假审批</h2>
    </div>
    
    <div class="tabs">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="待审批" name="pending" :badge="pendingCount" />
        <el-tab-pane label="已通过" name="approved" />
        <el-tab-pane label="已拒绝" name="rejected" />
      </el-tabs>
    </div>
    
    <el-card class="list-card">
      <div v-if="leaveList.length === 0" class="empty-state">
        <component :is="ClipboardList" />
        <p>暂无{{ activeTab === 'pending' ? '待审批' : (activeTab === 'approved' ? '已通过' : '已拒绝') }}的申请</p>
      </div>
      
      <div v-else class="leave-list">
        <div 
          v-for="leave in leaveList" 
          :key="leave.id" 
          class="leave-item"
        >
          <div class="leave-info">
            <div class="leave-header">
              <el-tag :type="getTypeTag(leave.type)">{{ getTypeText(leave.type) }}</el-tag>
              <el-tag :type="getStatusTag(leave.status)">{{ getStatusText(leave.status) }}</el-tag>
            </div>
            <div class="leave-user">{{ leave.userName }}</div>
            <div class="leave-date">{{ leave.startDate }} 至 {{ leave.endDate }}</div>
            <div class="leave-reason">{{ leave.reason }}</div>
          </div>
          <div class="leave-actions">
            <div class="leave-time">{{ leave.createdAt }}</div>
            <div class="action-buttons" v-if="leave.status === 'pending'">
              <el-button size="small" type="success" @click="handleApprove(leave.id)">
                <component :is="Check" />
                通过
              </el-button>
              <el-button size="small" type="danger" @click="handleReject(leave.id)">
                <component :is="X" />
                拒绝
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { 
  ElCard, ElTabs, ElTabPane, ElTag, ElButton, ElMessage 
} from 'element-plus'
import { ClipboardList, Check, X } from 'lucide-vue-next'
import { getPendingLeaveApi, approveLeaveApi, getAllLeaveApi } from '@/api/leave'

const activeTab = ref('pending')
const leaveList = ref([])
const pendingCount = ref(0)

onMounted(() => {
  loadLeaveList()
})

async function loadLeaveList() {
  if (activeTab.value === 'pending') {
    const result = await getPendingLeaveApi()
    if (result.success) {
      leaveList.value = result.data
      pendingCount.value = result.data.length
    }
  } else {
    const result = await getAllLeaveApi({ status: activeTab.value })
    if (result.success) {
      leaveList.value = result.data
    }
  }
}

function handleTabChange() {
  loadLeaveList()
}

async function handleApprove(id) {
  const result = await approveLeaveApi(id, 'approve')
  if (result.success) {
    ElMessage.success(result.message)
    loadLeaveList()
  } else {
    ElMessage.error(result.message)
  }
}

async function handleReject(id) {
  const result = await approveLeaveApi(id, 'reject')
  if (result.success) {
    ElMessage.success(result.message)
    loadLeaveList()
  } else {
    ElMessage.error(result.message)
  }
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
</script>

<style scoped>
.leave-approval {
  padding: 20px;
  max-width: 800px;
}

.page-header h2 {
  font-size: 24px;
  color: #303133;
  margin: 0 0 20px 0;
}

.tabs {
  margin-bottom: 20px;
}

.list-card {
  padding: 20px;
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

.leave-user {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 5px;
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

.leave-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 15px;
}

.leave-time {
  font-size: 12px;
  color: #c0c4cc;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

@media screen and (max-width: 768px) {
  .leave-approval {
    padding: 10px;
  }
  
  .leave-item {
    flex-direction: column;
    gap: 15px;
  }
  
  .leave-actions {
    align-items: flex-start;
  }
  
  .action-buttons {
    width: 100%;
  }
  
  .action-buttons .el-button {
    flex: 1;
  }
}
</style>
