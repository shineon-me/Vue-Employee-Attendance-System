<template>
  <div class="makeup-card">
    <div class="page-header">
      <h2>补卡申请</h2>
      <el-button type="primary" @click="openApplyModal">
        <el-icon><Plus /></el-icon>
        申请补卡
      </el-button>
    </div>

    <el-card class="list-card">
      <div class="filter-bar">
        <el-select v-model="statusFilter" placeholder="全部状态" clearable @change="loadMakeupCards">
          <el-option label="待审批" value="pending" />
          <el-option label="已通过" value="approved" />
          <el-option label="已拒绝" value="rejected" />
        </el-select>
      </div>

      <el-table :data="makeupCardList" border class="makeup-table" :max-height="600">
        <el-table-column prop="date" label="日期" width="100" />
        <el-table-column prop="type" label="类型" width="80">
          <template #default="scope">
            {{ scope.row.type === 'checkin' ? '上班' : '下班' }}
          </template>
        </el-table-column>
        <el-table-column prop="actualTime" label="时间" width="100" />
        <el-table-column prop="reason" label="原因" min-width="120" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="申请时间" width="160" />
        <el-table-column label="操作" width="80">
          <template #default="scope">
            <div class="action-buttons">
              <el-button size="small" type="primary" @click="viewDetail(scope.row)">
                查看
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

    <el-dialog
      :title="viewMode ? '申请详情' : '申请补卡'"
      v-model="showModal"
      width="500px"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="日期" prop="date">
          <el-date-picker
            v-model="form.date"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            :disabled="viewMode"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="补卡类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择" :disabled="viewMode">
            <el-option label="上班打卡" value="checkin" />
            <el-option label="下班打卡" value="checkout" />
          </el-select>
        </el-form-item>
        <el-form-item label="实际时间" prop="actualTime">
          <el-time-picker
            v-model="form.actualTime"
            format="HH:mm:ss"
            value-format="HH:mm:ss"
            placeholder="选择时间"
            :disabled="viewMode"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="补卡原因" prop="reason">
          <el-input
            v-model="form.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入补卡原因"
            :disabled="viewMode"
          />
        </el-form-item>
        <el-form-item v-if="viewMode" label="审批状态">
          <el-tag :type="getStatusType(currentCard?.status)">
            {{ getStatusText(currentCard?.status) }}
          </el-tag>
        </el-form-item>
        <el-form-item v-if="viewMode && currentCard?.approvedBy" label="审批人">
          <span>{{ currentCard.approvedBy }}</span>
        </el-form-item>
        <el-form-item v-if="viewMode && currentCard?.approvedAt" label="审批时间">
          <span>{{ currentCard.approvedAt }}</span>
        </el-form-item>
        <el-form-item v-if="viewMode && currentCard?.rejectReason" label="拒绝原因">
          <span>{{ currentCard.rejectReason }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button v-if="!viewMode" @click="showModal = false">取消</el-button>
        <el-button v-if="!viewMode" type="primary" @click="submitApply">
          提交申请
        </el-button>
        <el-button v-if="viewMode" @click="showModal = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getMyMakeupCards, applyMakeupCard } from '@/api/makeup'

const makeupCardList = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const statusFilter = ref('')
const showModal = ref(false)
const viewMode = ref(false)
const currentCard = ref(null)
const formRef = ref(null)

const form = reactive({
  date: '',
  type: '',
  actualTime: '',
  reason: ''
})

const rules = {
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  type: [{ required: true, message: '请选择补卡类型', trigger: 'change' }],
  actualTime: [{ required: true, message: '请选择实际时间', trigger: 'change' }],
  reason: [{ required: true, message: '请输入补卡原因', trigger: 'blur' }]
}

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

  const result = await getMyMakeupCards(params)
  if (result.success) {
    makeupCardList.value = result.data.list
    total.value = result.data.total
  }
}

function openApplyModal() {
  viewMode.value = false
  currentCard.value = null
  Object.assign(form, {
    date: '',
    type: '',
    actualTime: '',
    reason: ''
  })
  showModal.value = true
}

function viewDetail(row) {
  viewMode.value = true
  currentCard.value = row
  Object.assign(form, {
    date: row.date,
    type: row.type,
    actualTime: row.actualTime,
    reason: row.reason
  })
  showModal.value = true
}

async function submitApply() {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      const result = await applyMakeupCard(form)
      if (result.success) {
        ElMessage.success(result.message)
        showModal.value = false
        loadMakeupCards()
      } else {
        ElMessage.error(result.message)
      }
    }
  })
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
.makeup-card {
  padding: 20px;
  max-width: 1200px;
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

.list-card {
  padding: 20px;
  min-width: auto;
}

.filter-bar {
  margin-bottom: 20px;
}

.makeup-table {
  margin-bottom: 20px;
}

.pagination {
  text-align: center;
}

.action-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
}

@media screen and (max-width: 768px) {
  .makeup-card {
    padding: 10px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
}

@media screen and (min-width: 769px) {
  .list-card {
    overflow-x: auto;
  }
  
  .makeup-table :deep(.el-table__body-wrapper) {
    overflow-x: auto;
  }
}
</style>
