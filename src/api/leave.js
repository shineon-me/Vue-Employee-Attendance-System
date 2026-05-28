import { mockLeave, mockUsers } from '@/mock'

function getStoredLeave() {
  const stored = localStorage.getItem('leaveRecords')
  if (stored) {
    return JSON.parse(stored)
  }
  localStorage.setItem('leaveRecords', JSON.stringify(mockLeave))
  return mockLeave
}

function saveLeaveRecords(records) {
  localStorage.setItem('leaveRecords', JSON.stringify(records))
}

function getStoredUsers() {
  const stored = localStorage.getItem('userRecords')
  if (stored) {
    return JSON.parse(stored)
  }
  localStorage.setItem('userRecords', JSON.stringify(mockUsers))
  return mockUsers
}

function saveUserRecords(records) {
  localStorage.setItem('userRecords', JSON.stringify(records))
}

export async function applyLeaveApi(data) {
  const token = localStorage.getItem('token')
  if (!token) {
    return { success: false, message: '未登录' }
  }
  
  const userId = parseInt(token.split('_')[1])
  
  const user = mockUsers.find(u => u.id === userId)
  const userName = user ? user.name : '未知用户'
  
  const now = new Date()
  const createdAt = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
  
  const leaveRecords = getStoredLeave()
  const newLeave = {
    id: leaveRecords.length + 1,
    userId: userId,
    userName: userName,
    type: data.type,
    startDate: data.startDate,
    endDate: data.endDate,
    reason: data.reason,
    status: 'pending',
    createdAt: createdAt
  }
  
  leaveRecords.push(newLeave)
  saveLeaveRecords(leaveRecords)
  return { success: true, data: newLeave, message: '申请提交成功' }
}

export async function getMyLeaveApi(params = {}) {
  const token = localStorage.getItem('token')
  if (!token) {
    return { success: false, message: '未登录' }
  }
  
  const userId = parseInt(token.split('_')[1])
  const leaveRecords = getStoredLeave()
  let filtered = leaveRecords.filter(l => l.userId === userId)
  
  if (params.status) {
    filtered = filtered.filter(l => l.status === params.status)
  }
  
  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  
  return {
    success: true,
    data: filtered
  }
}

export async function getPendingLeaveApi() {
  const leaveRecords = getStoredLeave()
  const pending = leaveRecords.filter(l => l.status === 'pending')
  pending.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  return { success: true, data: pending }
}

export async function approveLeaveApi(id, action) {
  const leaveRecords = getStoredLeave()
  const index = leaveRecords.findIndex(l => l.id === parseInt(id))
  if (index !== -1) {
    leaveRecords[index].status = action === 'approve' ? 'approved' : 'rejected'
    saveLeaveRecords(leaveRecords)
    
    if (action === 'approve' && leaveRecords[index].type === 'annual') {
      const userRecords = getStoredUsers()
      const userIndex = userRecords.findIndex(u => u.id === leaveRecords[index].userId)
      if (userIndex !== -1) {
        const startDate = new Date(leaveRecords[index].startDate)
        const endDate = new Date(leaveRecords[index].endDate)
        const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1
        userRecords[userIndex].annualLeaveBalance = Math.max(0, userRecords[userIndex].annualLeaveBalance - days)
        saveUserRecords(userRecords)
      }
    }
    
    return { 
      success: true, 
      data: leaveRecords[index],
      message: action === 'approve' ? '审批通过' : '审批拒绝'
    }
  }
  return { success: false, message: '申请不存在' }
}

export async function getAllLeaveApi(params = {}) {
  const leaveRecords = getStoredLeave()
  let filtered = [...leaveRecords]
  
  if (params.status) {
    filtered = filtered.filter(l => l.status === params.status)
  }
  
  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  
  return {
    success: true,
    data: filtered
  }
}
