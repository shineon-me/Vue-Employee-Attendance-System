import { mockAttendance, mockStatistics, mockUsers } from '@/mock'

function getStoredUsers() {
  const stored = localStorage.getItem('userRecords')
  if (stored) {
    return JSON.parse(stored)
  }
  localStorage.setItem('userRecords', JSON.stringify(mockUsers))
  return mockUsers
}

export async function checkInApi() {
  const token = localStorage.getItem('token')
  if (!token) {
    return { success: false, message: '未登录' }
  }
  
  const userId = parseInt(token.split('_')[1])
  const today = new Date().toISOString().split('T')[0]
  
  const existingRecord = mockAttendance.find(
    a => a.userId === userId && a.date === today
  )
  
  if (existingRecord && existingRecord.checkInTime) {
    return { success: false, message: '今日已打卡' }
  }
  
  const now = new Date()
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
  
  const isLate = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 0)
  
  if (existingRecord) {
    existingRecord.checkInTime = timeStr
    existingRecord.status = isLate ? 'late' : 'normal'
    return { success: true, data: existingRecord }
  }
  
  const newRecord = {
    id: mockAttendance.length + 1,
    userId: userId,
    userName: '',
    department: '',
    date: today,
    checkInTime: timeStr,
    checkOutTime: null,
    status: isLate ? 'late' : 'normal',
    createdAt: new Date().toLocaleString('zh-CN')
  }
  
  mockAttendance.push(newRecord)
  return { success: true, data: newRecord }
}

export async function checkOutApi() {
  const token = localStorage.getItem('token')
  if (!token) {
    return { success: false, message: '未登录' }
  }
  
  const userId = parseInt(token.split('_')[1])
  const today = new Date().toISOString().split('T')[0]
  
  const existingRecord = mockAttendance.find(
    a => a.userId === userId && a.date === today
  )
  
  if (!existingRecord || !existingRecord.checkInTime) {
    return { success: false, message: '请先进行上班打卡' }
  }
  
  if (existingRecord.checkOutTime) {
    return { success: false, message: '今日已下班打卡' }
  }
  
  const now = new Date()
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
  
  const isEarly = now.getHours() < 18
  
  existingRecord.checkOutTime = timeStr
  if (existingRecord.status === 'normal' && isEarly) {
    existingRecord.status = 'early'
  }
  
  return { success: true, data: existingRecord }
}

export async function getMyAttendanceApi(params = {}) {
  const token = localStorage.getItem('token')
  if (!token) {
    return { success: false, message: '未登录' }
  }
  
  const userId = parseInt(token.split('_')[1])
  let filtered = mockAttendance.filter(a => a.userId === userId)
  
  if (params.startDate) {
    filtered = filtered.filter(a => a.date >= params.startDate)
  }
  if (params.endDate) {
    filtered = filtered.filter(a => a.date <= params.endDate)
  }
  
  filtered.sort((a, b) => new Date(b.date) - new Date(a.date))
  
  const page = params.page || 1
  const size = params.size || 10
  const start = (page - 1) * size
  const end = start + size
  
  return {
    success: true,
    data: {
      list: filtered.slice(start, end),
      total: filtered.length
    }
  }
}

export async function getAllAttendanceApi(params = {}) {
  let filtered = [...mockAttendance]
  
  if (params.department) {
    filtered = filtered.filter(a => a.department === params.department)
  }
  if (params.userId) {
    filtered = filtered.filter(a => a.userId === parseInt(params.userId))
  }
  if (params.startDate) {
    filtered = filtered.filter(a => a.date >= params.startDate)
  }
  if (params.endDate) {
    filtered = filtered.filter(a => a.date <= params.endDate)
  }
  if (params.status) {
    filtered = filtered.filter(a => a.status === params.status)
  }
  
  filtered.sort((a, b) => new Date(b.date) - new Date(a.date))
  
  const page = params.page || 1
  const size = params.size || 10
  const start = (page - 1) * size
  const end = start + size
  
  return {
    success: true,
    data: {
      list: filtered.slice(start, end),
      total: filtered.length
    }
  }
}

export async function getStatisticsApi(params = {}) {
  const users = getStoredUsers()
  const activeEmployees = users.filter(u => u.role === 'employee' && u.status === 'active').length
  
  const today = new Date().toISOString().split('T')[0]
  const todayRecords = mockAttendance.filter(a => a.date === today)
  const todayPresent = todayRecords.filter(r => r.status !== 'absent').length
  const todayAbsent = todayRecords.filter(r => r.status === 'absent').length
  const todayLate = todayRecords.filter(r => r.status === 'late').length
  
  return {
    success: true,
    data: {
      ...mockStatistics,
      totalEmployees: activeEmployees,
      todayPresent: todayPresent,
      todayAbsent: todayAbsent,
      todayLate: todayLate
    }
  }
}

export async function exportAttendanceApi(params = {}) {
  let filtered = [...mockAttendance]
  
  if (params.department) {
    filtered = filtered.filter(a => a.department === params.department)
  }
  if (params.startDate) {
    filtered = filtered.filter(a => a.date >= params.startDate)
  }
  if (params.endDate) {
    filtered = filtered.filter(a => a.date <= params.endDate)
  }
  if (params.status) {
    filtered = filtered.filter(a => a.status === params.status)
  }
  
  filtered.sort((a, b) => new Date(a.date) - new Date(b.date))
  
  let csv = '日期,员工姓名,部门,上班时间,下班时间,状态\n'
  filtered.forEach(record => {
    const statusText = record.status === 'normal' ? '正常' : 
                       record.status === 'late' ? '迟到' : 
                       record.status === 'early' ? '早退' : '缺勤'
    csv += `${record.date},${record.userName || '-'},${record.department || '-'},${record.checkInTime || '-'},${record.checkOutTime || '-'},${statusText}\n`
  })
  
  return {
    success: true,
    data: csv
  }
}
