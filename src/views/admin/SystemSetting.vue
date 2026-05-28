<template>
  <div class="system-setting">
    <div class="page-header">
      <h2>系统设置</h2>
    </div>
    
    <el-card class="setting-card">
      <div class="setting-section">
        <h3 class="section-title">考勤时间设置</h3>
        <el-form :model="settings" label-width="120px">
          <el-form-item label="上班时间">
            <el-time-picker v-model="settings.workStartTime" format="HH:mm" />
          </el-form-item>
          <el-form-item label="下班时间">
            <el-time-picker v-model="settings.workEndTime" format="HH:mm" />
          </el-form-item>
          <el-form-item label="迟到阈值(分钟)">
            <el-input v-model.number="settings.lateThreshold" />
          </el-form-item>
        </el-form>
      </div>
      
      <div class="setting-section">
        <h3 class="section-title">节假日设置</h3>
        <div class="holiday-list">
          <div v-for="(holiday, index) in settings.holidays" :key="index" class="holiday-item">
            <el-date-picker v-model="holiday.date" type="date" />
            <el-input v-model="holiday.name" placeholder="节日名称" style="width: 150px; margin: 0 10px;" />
            <el-button size="small" type="danger" @click="removeHoliday(index)" v-if="settings.holidays.length > 1">
              <component :is="Minus" />
            </el-button>
          </div>
        </div>
        <el-button type="primary" size="small" @click="addHoliday" class="add-holiday-btn">
          <component :is="Plus" />
          添加节假日
        </el-button>
      </div>
      
      <div class="setting-section">
        <h3 class="section-title">通知设置</h3>
        <el-form :model="settings" label-width="120px">
          <el-form-item label="迟到提醒">
            <el-switch v-model="settings.notifications.lateReminder" />
          </el-form-item>
          <el-form-item label="缺勤提醒">
            <el-switch v-model="settings.notifications.absentReminder" />
          </el-form-item>
          <el-form-item label="请假审批通知">
            <el-switch v-model="settings.notifications.leaveApproval" />
          </el-form-item>
        </el-form>
      </div>
      
      <div class="save-section">
        <el-button type="primary" @click="handleSave">
          <component :is="Save" />
          保存设置
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { 
  ElCard, ElForm, ElFormItem, ElTimePicker, ElInput, 
  ElDatePicker, ElButton, ElSwitch, ElMessage 
} from 'element-plus'
import { Plus, Minus, Save } from 'lucide-vue-next'

const settings = reactive({
  workStartTime: '09:00',
  workEndTime: '18:00',
  lateThreshold: 30,
  holidays: [
    { date: '2024-01-01', name: '元旦' },
    { date: '2024-02-10', name: '春节' },
    { date: '2024-04-04', name: '清明节' },
    { date: '2024-05-01', name: '劳动节' },
    { date: '2024-06-02', name: '端午节' },
    { date: '2024-09-17', name: '中秋节' },
    { date: '2024-10-01', name: '国庆节' }
  ],
  notifications: {
    lateReminder: true,
    absentReminder: true,
    leaveApproval: true
  }
})

function addHoliday() {
  settings.holidays.push({ date: '', name: '' })
}

function removeHoliday(index) {
  settings.holidays.splice(index, 1)
}

function handleSave() {
  ElMessage.success('设置保存成功')
}
</script>

<style scoped>
.system-setting {
  padding: 20px;
  max-width: 600px;
}

.page-header h2 {
  font-size: 24px;
  color: #303133;
  margin: 0 0 20px 0;
}

.setting-card {
  padding: 25px;
}

.setting-section {
  margin-bottom: 30px;
  padding-bottom: 25px;
  border-bottom: 1px solid #eee;
}

.setting-section:last-of-type {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.section-title {
  font-size: 16px;
  color: #303133;
  margin: 0 0 20px 0;
  font-weight: 500;
}

.holiday-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 20px;
}

.holiday-item {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.add-holiday-btn {
  margin-bottom: 20px;
}

.save-section {
  text-align: center;
  padding-top: 20px;
}

@media screen and (max-width: 480px) {
  .system-setting {
    padding: 10px;
  }
  
  .setting-card {
    padding: 15px;
  }
  
  .holiday-item {
    flex-direction: column;
    align-items: stretch;
  }
  
  .holiday-item .el-date-picker,
  .holiday-item .el-input {
    width: 100%;
    margin: 5px 0;
  }
}
</style>
