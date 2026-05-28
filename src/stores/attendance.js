import { defineStore } from 'pinia'
import { ref } from 'vue'
import { 
  checkInApi, 
  checkOutApi, 
  getMyAttendanceApi, 
  getAllAttendanceApi,
  getStatisticsApi,
  exportAttendanceApi
} from '@/api/attendance'

export const useAttendanceStore = defineStore('attendance', () => {
  const records = ref([])
  const allRecords = ref([])
  const statistics = ref({})
  const todayRecord = ref(null)

  async function checkIn() {
    try {
      const response = await checkInApi()
      if (response.success) {
        todayRecord.value = response.data
        return { success: true, message: '打卡成功' }
      }
      return { success: false, message: response.message }
    } catch (error) {
      return { success: false, message: '打卡失败' }
    }
  }

  async function checkOut() {
    try {
      const response = await checkOutApi()
      if (response.success) {
        todayRecord.value = response.data
        return { success: true, message: '下班打卡成功' }
      }
      return { success: false, message: response.message }
    } catch (error) {
      return { success: false, message: '打卡失败' }
    }
  }

  async function getMyAttendance(params = {}) {
    try {
      const response = await getMyAttendanceApi(params)
      if (response.success) {
        records.value = response.data
        return records.value
      }
      return []
    } catch (error) {
      console.error('Failed to get attendance:', error)
      return []
    }
  }

  async function getAllAttendance(params = {}) {
    try {
      const response = await getAllAttendanceApi(params)
      if (response.success) {
        allRecords.value = response.data
        return allRecords.value
      }
      return []
    } catch (error) {
      console.error('Failed to get all attendance:', error)
      return []
    }
  }

  async function getStatistics(params = {}) {
    try {
      const response = await getStatisticsApi(params)
      if (response.success) {
        statistics.value = response.data
        return statistics.value
      }
      return {}
    } catch (error) {
      console.error('Failed to get statistics:', error)
      return {}
    }
  }

  async function exportAttendance(params = {}) {
    try {
      const response = await exportAttendanceApi(params)
      return response
    } catch (error) {
      console.error('Failed to export attendance:', error)
      return { success: false, message: '导出失败' }
    }
  }

  function setTodayRecord(record) {
    todayRecord.value = record
  }

  return {
    records,
    allRecords,
    statistics,
    todayRecord,
    checkIn,
    checkOut,
    getMyAttendance,
    getAllAttendance,
    getStatistics,
    exportAttendance,
    setTodayRecord
  }
})
