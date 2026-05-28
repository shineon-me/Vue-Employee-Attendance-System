<template>
  <div class="dashboard">
    <div class="page-header">
      <div class="page-title">
        <h2>考勤概览</h2>
        <p>{{ currentDate }}</p>
        <p class="current-time">{{ currentTime }}</p>
      </div>
      
      <div class="today-status-card" v-if="todayRecord">
        <div class="status-header">
          <span class="status-label">今日打卡状态</span>
          <el-tag :type="getTodayStatusType()" size="large">
            {{ getTodayStatusText() }}
          </el-tag>
        </div>
        <div class="status-details">
          <div class="detail-item" v-if="todayRecord.checkInTime">
            <span class="detail-label">上班打卡</span>
            <span class="detail-value">{{ todayRecord.checkInTime }}</span>
            <el-tag v-if="isLate(todayRecord.checkInTime)" type="warning" size="small">迟到</el-tag>
          </div>
          <div class="detail-item" v-if="todayRecord.checkOutTime">
            <span class="detail-label">下班打卡</span>
            <span class="detail-value">{{ todayRecord.checkOutTime }}</span>
            <el-tag v-if="isEarly(todayRecord.checkOutTime)" type="warning" size="small">早退</el-tag>
          </div>
        </div>
        <div class="checkin-action" v-if="!todayRecord.checkOutTime">
          <el-button 
            type="primary" 
            size="large" 
            :disabled="checkInDisabled"
            @click="handleCheckIn"
          >
            {{ checkInButtonText }}
          </el-button>
        </div>
      </div>
    </div>
    
    <div class="stats-grid">
      <el-card class="stat-card">
        <div class="stat-icon present">
          <component :is="CheckCircle" />
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ monthlyStats.normal + monthlyStats.late }}</div>
          <div class="stat-label">本月出勤</div>
        </div>
      </el-card>
      
      <el-card class="stat-card">
        <div class="stat-icon normal">
          <component :is="Clock" />
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ monthlyStats.normal }}</div>
          <div class="stat-label">正常出勤</div>
        </div>
      </el-card>
      
      <el-card class="stat-card">
        <div class="stat-icon late">
          <component :is="AlertTriangle" />
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ monthlyStats.late }}</div>
          <div class="stat-label">迟到次数</div>
        </div>
      </el-card>
      
      <el-card class="stat-card">
        <div class="stat-icon absent">
          <component :is="XCircle" />
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ monthlyStats.absent }}</div>
          <div class="stat-label">缺勤天数</div>
        </div>
      </el-card>
    </div>
    
    <div class="section-grid">
      <el-card class="section-card">
        <div class="card-header">
          <h3>本月考勤趋势</h3>
        </div>
        <div ref="trendChart" class="chart-container"></div>
      </el-card>
      
      <el-card class="section-card">
        <div class="card-header">
          <h3>最近打卡记录</h3>
        </div>
        <div class="record-list">
          <div 
            v-for="record in recentRecords" 
            :key="record.id" 
            class="record-item"
          >
            <div class="record-date">
              <span class="date-day">{{ formatDay(record.date) }}</span>
              <span class="date-week">{{ formatWeek(record.date) }}</span>
            </div>
            <div class="record-info">
              <div class="record-times">
                <span>上班: {{ record.checkInTime || '--' }}</span>
                <span>下班: {{ record.checkOutTime || '--' }}</span>
              </div>
              <el-tag :type="getStatusType(record.status)" size="small">
                {{ getStatusText(record.status) }}
              </el-tag>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { ElCard, ElTag, ElButton, ElMessage } from 'element-plus'
import { CheckCircle, Clock, AlertTriangle, XCircle } from 'lucide-vue-next'
import * as echarts from 'echarts'
import { useAttendanceStore } from '@/stores/attendance'

const attendanceStore = useAttendanceStore()
const trendChart = ref(null)
let timer = null

const currentDate = computed(() => {
  const now = new Date()
  return now.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
})

const currentTime = ref('')

const todayStatus = ref('absent')
const monthlyStats = ref({
  normal: 0,
  late: 0,
  early: 0,
  absent: 0
})

const recentRecords = ref([])
const todayRecord = ref(null)

const checkInDisabled = computed(() => {
  if (!todayRecord.value) return false
  return todayRecord.value.checkInTime && todayRecord.value.checkOutTime
})

const checkInButtonText = computed(() => {
  if (!todayRecord.value || !todayRecord.value.checkInTime) return '上班打卡'
  if (!todayRecord.value.checkOutTime) return '下班打卡'
  return '已完成今日打卡'
})

function updateTime() {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

onMounted(async () => {
  updateTime()
  timer = setInterval(updateTime, 1000)
  await loadData()
  initChart()
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})

async function loadData() {
  const stats = await attendanceStore.getStatistics()
  if (stats.monthlyStats) {
    monthlyStats.value = stats.monthlyStats
  }
  
  const attendance = await attendanceStore.getMyAttendance({ size: 5 })
  if (attendance.list) {
    recentRecords.value = attendance.list
  }
  
  const today = new Date().toISOString().split('T')[0]
  todayRecord.value = recentRecords.value.find(r => r.date === today)
  if (todayRecord.value && todayRecord.value.checkInTime) {
    todayStatus.value = 'present'
  }
}

async function handleCheckIn() {
  if (!todayRecord.value || !todayRecord.value.checkInTime) {
    await attendanceStore.checkIn()
    ElMessage.success('上班打卡成功')
  } else if (!todayRecord.value.checkOutTime) {
    await attendanceStore.checkOut()
    ElMessage.success('下班打卡成功')
  }
  await loadData()
}

function isLate(time) {
  return time && time > '09:00'
}

function isEarly(time) {
  return time && time < '18:00'
}

function getTodayStatusType() {
  if (!todayRecord.value || !todayRecord.value.checkInTime) return 'danger'
  if (!todayRecord.value.checkOutTime) return 'warning'
  if (isLate(todayRecord.value.checkInTime) || isEarly(todayRecord.value.checkOutTime)) return 'warning'
  return 'success'
}

function getTodayStatusText() {
  if (!todayRecord.value || !todayRecord.value.checkInTime) return '未打卡'
  if (!todayRecord.value.checkOutTime) return '已上班'
  return '已完成'
}

function initChart() {
  if (trendChart.value) {
    const chart = echarts.init(trendChart.value)
    const option = {
      tooltip: {
        trigger: 'axis'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '10%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: ['1月', '2月', '3月', '4月', '5月', '6月']
      },
      yAxis: {
        type: 'value',
        max: 100
      },
      series: [{
        name: '出勤率',
        type: 'line',
        smooth: true,
        data: [92, 88, 95, 90, 93, 89],
        lineStyle: {
          color: '#409eff',
          width: 3
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        },
        itemStyle: {
          color: '#409eff'
        }
      }]
    }
    chart.setOption(option)
    
    window.addEventListener('resize', () => {
      chart.resize()
    })
  }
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
.dashboard {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.page-title {
  flex: 1;
}

.page-title h2 {
  font-size: 24px;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-title p {
  color: #909399;
  margin: 0;
}

.current-time {
  font-size: 32px;
  font-weight: 600;
  color: #303133 !important;
  margin-top: 8px !important;
}

.today-status-card {
  background: linear-gradient(135deg, #409eff 0%, #667eea 100%);
  border-radius: 12px;
  padding: 20px;
  color: white;
  min-width: 300px;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.status-label {
  font-size: 14px;
  opacity: 0.8;
}

.status-details {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.detail-label {
  font-size: 14px;
  opacity: 0.8;
  min-width: 80px;
}

.detail-value {
  font-size: 18px;
  font-weight: 600;
}

.checkin-action {
  margin-top: 20px;
}

.checkin-action .el-button {
  width: 100%;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.stat-icon svg {
  width: 24px;
  height: 24px;
}

.stat-icon.present {
  background: rgba(103, 194, 58, 0.1);
  color: #67c23a;
}

.stat-icon.normal {
  background: rgba(64, 158, 255, 0.1);
  color: #409eff;
}

.stat-icon.late {
  background: rgba(230, 162, 60, 0.1);
  color: #e6a23c;
}

.stat-icon.absent {
  background: rgba(245, 108, 108, 0.1);
  color: #f56c6c;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.section-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.section-card {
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

.chart-container {
  height: 250px;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.record-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 12px;
  background: #f9fafc;
  border-radius: 8px;
}

.record-date {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 50px;
}

.date-day {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.date-week {
  font-size: 12px;
  color: #909399;
}

.record-info {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.record-times {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.record-times span {
  font-size: 13px;
  color: #606266;
}

@media screen and (max-width: 768px) {
  .dashboard {
    padding: 10px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  
  .stat-card {
    padding: 15px;
  }
  
  .stat-icon {
    width: 40px;
    height: 40px;
  }
  
  .stat-value {
    font-size: 20px;
  }
  
  .section-grid {
    grid-template-columns: 1fr;
  }
  
  .chart-container {
    height: 200px;
  }
}
</style>
