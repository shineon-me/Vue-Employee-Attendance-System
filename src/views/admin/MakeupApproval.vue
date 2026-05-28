<template>
  <div class="makeup-approval">
    <div class="page-header">
      <h2>补卡审批</h2>
    </div>

    <el-card class="list-card">
      <div class="filter-bar">
        <el-select v-model="selectedDepartment" placeholder="选择部门" class="dept-select" clearable @change="loadMakeupCards">
          <el-option label="全部" value="" />
          <el-option label="技术部" value="技术部" />
          <el-option label="市场部" value="市场部" />
          <el-option label="财务部" value="财务部" />
          <el-option label="人事部" value="人事部" />
        </el-select>
        <el-select v-model="statusFilter" placeholder="全部状态" class="status-select" clearable @change="loadMakeupCards">
          <el-option label="待审批" value="pending" />
          <el-option label="已通过" value="approved" />
          <el-option label="已拒绝" value="rejected" />
        </el-select>
      </div>

      <el-table :data="makeupCardList" border class="makeup-table" :max-height="500">
        <el-table-column prop="userName" label="姓名" width="80" />
        <el-table-column prop="department" label="部门" width="90" />
        <el-table-column prop="date" label="日期" width="100" />
        <el-table-column prop="type" label="类型" width="80">
          <template #default="scope">
            {{ scope.row.type === 'checkin' ? '上班' : '下班' }}
          </template>
        </el-table-column>
        <el-table-column prop="actualTime" label="时间" width="100" />
        <el-table-column prop="reason" label="原因" min-width="150" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="申请时间" width="160" />
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <div class="action-buttons">
              <el-button
                size="small"
                type="primary"
                @click="viewDetail(scope.row)"
              >
                查看
              </el-button>
              <el-button
                v-if="scope.row.status === 'pending'"
                size="small"
                type="success"
                @click="approveCard(scope.row)"
              >
                通过
              </el-button>
              <el-button
                v-if="scope.row.status === 'pending'"
                size="small"
                type="danger"
                @click="rejectCard(scope.row)"
              >
                拒绝
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        @current-change="loadMakeupCards"
        layout="prev, pager, next"
        class="pagination"
      />
    </el-card>

    <el-dialog title="补卡详情" v-model="showDetailModal" width="500px">
      <el-form :model="currentCard" label-width="100px">
        <el-form-item label="员工姓名">
          <span>{{ currentCard?.userName }}</span>
        </el-form-item>
        <el-form-item label="部门">
          <span>{{ currentCard?.department }}</span>
        </el-form-item>
        <el-form-item label="日期">
          <span>{{ currentCard?.date }}</span>
        </el-form-item>
        <el-form-item label="补卡类型">
          <span>{{ currentCard?.type === 'checkin' ? '上班' : '下班' }}</span>
        </el-form-item>
        <el-form-item label="实际时间">
          <span>{{ currentCard?.actualTime }}</span>
        </el-form-item>
        <el-form-item label="补卡原因">
          <span>{{ currentCard?.reason }}</span>
        </el-form-item>
        <el-form-item label="审批状态">
          <el-tag :type="getStatusType(currentCard?.status)">
            {{ getStatusText(currentCard?.status) }}
          </el-tag>
        </el-form-item>
        <el-form-item v-if="currentCard?.approvedBy" label="审批人">
          <span>{{ currentCard.approvedBy }}</span>
        </el-form-item>
        <el-form-item v-if="currentCard?.approvedAt" label="审批时间">
          <span>{{ currentCard.approvedAt }}</span>
        </el-form-item>
        <el-form-item v-if="currentCard?.rejectReason" label="拒绝原因">
          <span>{{ currentCard.rejectReason }}</span>
        </el-form-item>
        <el-form-item label="申请时间">
          <span>{{ currentCard?.createdAt }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDetailModal = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog title="拒绝补卡" v-model="showRejectModal" width="500px">
      <el-form :model="rejectForm" label-width="100px">
        <el-form-item label="拒绝原因" prop="reason">
          <el-input
            v-model="rejectForm.reason"
            type="textarea"
            :rows="4"
            placeholder="请输入拒绝原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRejectModal = false">取消</el-button>
        <el-button type="danger" @click="confirmReject">确认拒绝</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAllMakeupCards, approveMakeupCard } from '@/api/makeup'

const makeupCardList = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const statusFilter = ref('')
const selectedDepartment = ref('')
const showDetailModal = ref(false)
const showRejectModal = ref(false)
const currentCard = ref(null)
const selectedCardId = ref(null)

const rejectForm = reactive({
  reason: ''
})

onMounted(() => {
  loadMakeupCards()
})

async function loadMakeupCards() {
  const params = {
    page: currentPage.value,
    size: pageSize.value
  }
  if (statusFilter.value) {
    params.status = statusFilter.value
  }
  if (selectedDepartment.value) {
    params.department = selectedDepartment.value
  }

  const result = await getAllMakeupCards(params)
  if (result.success) {
    makeupCardList.value = result.data.list
    total.value = result.data.total
  }
}

function viewDetail(row) {
  currentCard.value = row
  showDetailModal.value = true
}

async function approveCard(row) {
  try {
    await ElMessageBox.confirm(
      `确定要通过 ${row.userName} 的补卡申请吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const result = await approveMakeupCard(row.id, { approved: true })
    if (result.success) {
      ElMessage.success(result.message)
      loadMakeupCards()
    } else {
      ElMessage.error(result.message)
    }
  } catch {
  }
}

function rejectCard(row) {
  selectedCardId.value = row.id
  rejectForm.reason = ''
  showRejectModal.value = true
}

async function confirmReject() {
  if (!rejectForm.reason.trim()) {
    ElMessage.error('请输入拒绝原因')
    return
  }

  try {
    const result = await approveMakeupCard(selectedCardId.value, {
      approved: false,
      reason: rejectForm.reason
    })
    if (result.success) {
      ElMessage.success(result.message)
      showRejectModal.value = false
      loadMakeupCards()
    } else {
      ElMessage.error(result.message)
    }
  } catch {
  }
}

function getStatusType(status) {
  const typeMap = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return typeMap[status] || 'info'
}

function getStatusText(status) {
  const textMap = {
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return textMap[status] || status
}
</script>

<style scoped>
.makeup-approval {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header h2 {
  font-size: 24px;
  color: #303133;
  margin: 0;
  margin-bottom: 20px;
}

.list-card {
  padding: 20px;
  min-width: auto;
}

.filter-bar {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.dept-select,
.status-select {
  width: 150px;
}

.makeup-table {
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

@media screen and (min-width: 769px) {
  .list-card {
    overflow-x: auto;
  }
  
  .makeup-table :deep(.el-table__body-wrapper) {
    overflow-x: auto;
  }
}

@media screen and (max-width: 768px) {
  .makeup-approval {
    padding: 10px;
  }

  .filter-bar {
    flex-direction: column;
  }

  .dept-select,
  .status-select {
    width: 100%;
  }
}
</style>
