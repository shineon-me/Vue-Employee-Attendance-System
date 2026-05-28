<template>
  <div class="dashboard">
    <div class="page-title">
      <h2>数据概览</h2>
      <p>{{ currentDate }}</p>
    </div>
    
    <div class="stats-grid">
      <el-card class="stat-card">
        <div class="stat-icon employees">
          <component :is="Users" />
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ statistics.totalEmployees }}</div>
          <div class="stat-label">员工总数</div>
        </div>
      </el-card>
      
      <el-card class="stat-card">
        <div class="stat-icon present">
          <component :is="CheckCircle" />
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ statistics.todayPresent }}</div>
          <div class="stat-label">今日出勤</div>
        </div>
      </el-card>
      
      <el-card class="stat-card">
        <div class="stat-icon absent">
          <component :is="XCircle" />
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ statistics.todayAbsent }}</div>
          <div class="stat-label">今日缺勤</div>
        </div>
      </el-card>
      
      <el-card class="stat-card">
        <div class="stat-icon late">
          <component :is="AlertTriangle" />
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ statistics.todayLate }}</div>
          <div class="stat-label">今日迟到</div>
        </div>
      </el-card>
    </div>
    
    <div class="chart-grid">
      <el-card class="chart-card">
        <div class="card-header">
          <h3>本月考勤统计</h3>
        </div>
        <div ref="pieChart" class="chart-container"></div>
      </el-card>
      
      <el-card class="chart-card">
        <div class="card-header">
          <h3>本周出勤情况</h3>
        </div>
        <div ref="barChart" class="chart-container"></div>
      </el-card>
      
      <el-card class="chart-card full-width">
        <div class="card-header">
          <h3>部门考勤对比</h3>
        </div>
        <div ref="barChart2" class="chart-container"></div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElCard } from 'element-plus'
import { Users, CheckCircle, XCircle, AlertTriangle } from 'lucide-vue-next'
import * as echarts from 'echarts'
import { useAttendanceStore } from '@/stores/attendance'

const attendanceStore = useAttendanceStore()
const pieChart = ref(null)
const barChart = ref(null)
const barChart2 = ref(null)

const statistics = ref({
  totalEmployees: 0,
  todayPresent: 0,
  todayAbsent: 0,
  todayLate: 0,
  monthlyStats: { normal: 0, late: 0, early: 0, absent: 0 },
  weeklyStats: [],
  departmentStats: []
})

const currentDate = computed(() => {
  const now = new Date()
  return now.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
})

onMounted(async () => {
  await loadStatistics()
  initCharts()
})

async function loadStatistics() {
  const stats = await attendanceStore.getStatistics()
  if (stats) {
    statistics.value = stats
  }
}

function initCharts() {
  if (pieChart.value) {
    const chart = echarts.init(pieChart.value)
    const data = [
      { value: statistics.value.monthlyStats.normal, name: '正常', itemStyle: { color: '#67c23a' } },
      { value: statistics.value.monthlyStats.late, name: '迟到', itemStyle: { color: '#e6a23c' } },
      { value: statistics.value.monthlyStats.early, name: '早退', itemStyle: { color: '#f56c6c' } },
      { value: statistics.value.monthlyStats.absent, name: '缺勤', itemStyle: { color: '#909399' } }
    ]
    chart.setOption({
      tooltip: { trigger: 'item' },
      legend: { 
        orient: 'horizontal', 
        bottom: '5%' 
      },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 10 },
        label: { show: true, formatter: '{b}\n{c}' },
        data: data
      }]
    })
    window.addEventListener('resize', () => chart.resize())
  }

  if (barChart.value) {
    const chart = echarts.init(barChart.value)
    const weekData = statistics.value.weeklyStats || [
      { day: '周一', present: 4, absent: 0 },
      { day: '周二', present: 3, absent: 1 },
      { day: '周三', present: 4, absent: 0 },
      { day: '周四', present: 3, absent: 1 },
      { day: '周五', present: 4, absent: 0 },
      { day: '周六', present: 2, absent: 2 },
      { day: '周日', present: 1, absent: 3 }
    ]
    chart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
      xAxis: { type: 'category', data: weekData.map(d => d.day) },
      yAxis: { type: 'value', max: 5 },
      series: [
        { name: '出勤', type: 'bar', data: weekData.map(d => d.present), itemStyle: { color: '#67c23a' } },
        { name: '缺勤', type: 'bar', data: weekData.map(d => d.absent), itemStyle: { color: '#f56c6c' } }
      ]
    })
    window.addEventListener('resize', () => chart.resize())
  }

  if (barChart2.value) {
    const chart = echarts.init(barChart2.value)
    const deptData = statistics.value.departmentStats || [
      { name: '技术部', value: 32 },
      { name: '市场部', value: 28 },
      { name: '财务部', value: 25 },
      { name: '人事部', value: 20 }
    ]
    chart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
      xAxis: { type: 'category', data: deptData.map(d => d.name) },
      yAxis: { type: 'value', max: 40 },
      series: [{
        type: 'bar',
        data: deptData.map(d => d.value),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#667eea' },
            { offset: 1, color: '#764ba2' }
          ]),
          borderRadius: [8, 8, 0, 0]
        }
      }]
    })
    window.addEventListener('resize', () => chart.resize())
  }
}
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.page-title {
  margin-bottom: 20px;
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

.stat-icon.employees {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
}

.stat-icon.present {
  background: rgba(103, 194, 58, 0.1);
  color: #67c23a;
}

.stat-icon.absent {
  background: rgba(245, 108, 108, 0.1);
  color: #f56c6c;
}

.stat-icon.late {
  background: rgba(230, 162, 60, 0.1);
  color: #e6a23c;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.chart-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.chart-card {
  padding: 20px;
}

.chart-card.full-width {
  grid-column: span 2;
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
    font-size: 24px;
  }
  
  .chart-grid {
    grid-template-columns: 1fr;
  }
  
  .chart-card.full-width {
    grid-column: span 1;
  }
  
  .chart-container {
    height: 200px;
  }
}
</style>
