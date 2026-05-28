<template>
  <div class="checkin-page">
    <div class="checkin-container">
      <div class="checkin-header">
        <div class="date-info">
          <h1>{{ currentDate }}</h1>
          <p>今日 {{ currentWeek }}</p>
        </div>
        <div class="clock-display">
          <span class="clock-time">{{ currentTime }}</span>
        </div>
      </div>
      
      <div class="checkin-status" v-if="todayRecord">
        <div class="status-card" :class="statusClass">
          <div class="status-icon">
            <component :is="statusIcon" />
          </div>
          <div class="status-info">
            <h2>{{ statusTitle }}</h2>
            <p>{{ statusDesc }}</p>
          </div>
        </div>
        
        <div class="record-detail">
          <div class="detail-item">
            <span class="detail-label">上班打卡</span>
            <span class="detail-value">{{ todayRecord.checkInTime || '--' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">下班打卡</span>
            <span class="detail-value">{{ todayRecord.checkOutTime || '--' }}</span>
          </div>
        </div>
      </div>
      
      <div class="checkin-actions" v-else>
        <div class="action-card">
          <div class="action-icon checkin">
            <component :is="Clock" />
          </div>
          <h3>上班打卡</h3>
          <p>打卡时间: 09:00</p>
          <el-button type="primary" size="large" class="action-btn" @click="handleCheckIn">
            <component :is="Clock" />
            立即打卡
          </el-button>
        </div>
      </div>
      
      <div class="checkin-actions" v-if="todayRecord && !todayRecord.checkOutTime">
        <div class="action-card">
          <div class="action-icon checkout">
            <component :is="ClockOut" />
          </div>
          <h3>下班打卡</h3>
          <p>打卡时间: 18:00</p>
          <el-button type="success" size="large" class="action-btn" @click="handleCheckOut">
            <component :is="ClockOut" />
            立即打卡
          </el-button>
        </div>
      </div>
      
      <div class="tips-card">
        <div class="tips-header">
          <component :is="Info" />
          <span>温馨提示</span>
        </div>
        <ul class="tips-list">
          <li>上班时间: 09:00 - 18:00</li>
          <li>迟到超过30分钟将记录为缺勤</li>
          <li>早退需提前申请</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ElButton, ElMessage } from 'element-plus'
import { Clock, LogOut, Info, CheckCircle, AlertCircle, XCircle } from 'lucide-vue-next'
import { useAttendanceStore } from '@/stores/attendance'

const attendanceStore = useAttendanceStore()

const currentTime = ref('')
const todayRecord = ref(null)
let timer = null

const currentDate = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`
})

const currentWeek = computed(() => {
  const weeks = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  return weeks[new Date().getDay()]
})

const statusClass = computed(() => {
  if (!todayRecord.value) return 'empty'
  return todayRecord.value.status
})

const statusIcon = computed(() => {
  const icons = {
    normal: CheckCircle,
    late: AlertCircle,
    early: AlertCircle,
    absent: XCircle
  }
  return icons[todayRecord.value?.status] || CheckCircle
})

const statusTitle = computed(() => {
  const titles = {
    normal: '今日打卡完成',
    late: '今日已打卡（迟到）',
    early: '今日已打卡（早退）',
    absent: '今日缺勤'
  }
  return titles[todayRecord.value?.status] || '未打卡'
})

const statusDesc = computed(() => {
  if (!todayRecord.value) return ''
  const desc = {
    normal: '工作愉快！',
    late: '下次请准时打卡哦',
    early: '已早退打卡',
    absent: '请及时补假或说明原因'
  }
  return desc[todayRecord.value.status]
})

onMounted(() => {
  updateTime()
  timer = setInterval(updateTime, 1000)
  loadTodayRecord()
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})

function updateTime() {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('zh-CN', { hour12: false })
}

async function loadTodayRecord() {
  const attendance = await attendanceStore.getMyAttendance({ size: 1 })
  if (attendance.list && attendance.list.length > 0) {
    const today = new Date().toISOString().split('T')[0]
    const record = attendance.list.find(r => r.date === today)
    if (record) {
      todayRecord.value = record
    }
  }
}

async function handleCheckIn() {
  const result = await attendanceStore.checkIn()
  if (result.success) {
    ElMessage.success(result.message)
    todayRecord.value = result.data
  } else {
    ElMessage.error(result.message)
  }
}

async function handleCheckOut() {
  const result = await attendanceStore.checkOut()
  if (result.success) {
    ElMessage.success(result.message)
    todayRecord.value = result.data
  } else {
    ElMessage.error(result.message)
  }
}
</script>

<style scoped>
.checkin-page {
  min-height: 100vh;
  padding: 20px;
}

.checkin-container {
  max-width: 480px;
  margin: 0 auto;
}

.checkin-header {
  text-align: center;
  margin-bottom: 30px;
}

.date-info h1 {
  font-size: 28px;
  color: #303133;
  margin: 0 0 8px 0;
}

.date-info p {
  color: #909399;
  font-size: 14px;
  margin: 0;
}

.clock-display {
  margin-top: 20px;
}

.clock-time {
  font-size: 48px;
  font-weight: 300;
  color: #409eff;
  font-family: 'Courier New', monospace;
}

.checkin-status {
  margin-bottom: 20px;
}

.status-card {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 25px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 15px;
}

.status-card.normal {
  border-left: 5px solid #67c23a;
}

.status-card.late,
.status-card.early {
  border-left: 5px solid #e6a23c;
}

.status-card.absent {
  border-left: 5px solid #f56c6c;
}

.status-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.status-card.normal .status-icon {
  background: rgba(103, 194, 58, 0.1);
}

.status-card.normal .status-icon svg {
  color: #67c23a;
}

.status-card.late .status-icon,
.status-card.early .status-icon {
  background: rgba(230, 162, 60, 0.1);
}

.status-card.late .status-icon svg,
.status-card.early .status-icon svg {
  color: #e6a23c;
}

.status-card.absent .status-icon {
  background: rgba(245, 108, 108, 0.1);
}

.status-card.absent .status-icon svg {
  color: #f56c6c;
}

.status-icon svg {
  width: 30px;
  height: 30px;
}

.status-info h2 {
  font-size: 18px;
  color: #303133;
  margin: 0 0 5px 0;
}

.status-info p {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.record-detail {
  display: flex;
  background: white;
  border-radius: 12px;
  overflow: hidden;
}

.detail-item {
  flex: 1;
  padding: 20px;
  text-align: center;
  border-right: 1px solid #eee;
}

.detail-item:last-child {
  border-right: none;
}

.detail-label {
  display: block;
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.detail-value {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  font-family: 'Courier New', monospace;
}

.checkin-actions {
  margin-bottom: 20px;
}

.action-card {
  background: white;
  border-radius: 16px;
  padding: 30px;
  text-align: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.action-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.action-icon.checkin {
  background: linear-gradient(135deg, #409eff 0%, #667eea 100%);
}

.action-icon.checkout {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.action-icon svg {
  width: 40px;
  height: 40px;
  color: white;
}

.action-card h3 {
  font-size: 20px;
  color: #303133;
  margin: 0 0 10px 0;
}

.action-card p {
  font-size: 14px;
  color: #909399;
  margin: 0 0 20px 0;
}

.action-btn {
  width: 100%;
  height: 50px;
  font-size: 16px;
  border-radius: 10px;
}

.tips-card {
  background: #f9fafc;
  border-radius: 12px;
  padding: 20px;
}

.tips-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 15px;
}

.tips-header svg {
  width: 18px;
  height: 18px;
  color: #409eff;
}

.tips-header span {
  font-size: 14px;
  font-weight: 500;
  color: #606266;
}

.tips-list {
  margin: 0;
  padding-left: 20px;
}

.tips-list li {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.tips-list li:last-child {
  margin-bottom: 0;
}

@media screen and (max-width: 480px) {
  .checkin-page {
    padding: 10px;
  }
  
  .clock-time {
    font-size: 36px;
  }
  
  .status-card {
    padding: 20px;
  }
  
  .action-card {
    padding: 25px 20px;
  }
  
  .action-icon {
    width: 60px;
    height: 60px;
  }
  
  .action-icon svg {
    width: 30px;
    height: 30px;
  }
}
</style>
