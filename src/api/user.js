import request from '@/utils/request'
import { mockUsers } from '@/mock'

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

export async function loginApi(username, password) {
  const users = getStoredUsers()
  const user = users.find(u => u.username === username && u.password === password)
  if (user) {
    return {
      success: true,
      data: {
        token: `token_${user.id}_${Date.now()}`,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          role: user.role,
          department: user.department,
          phone: user.phone,
          email: user.email,
          annualLeaveBalance: user.annualLeaveBalance || 15
        }
      }
    }
  }
  return { success: false, message: '用户名或密码错误' }
}

export async function getUserInfoApi() {
  const token = localStorage.getItem('token')
  if (!token) {
    return { success: false, message: '未登录' }
  }
  
  const userId = parseInt(token.split('_')[1])
  const users = getStoredUsers()
  const user = users.find(u => u.id === userId)
  
  if (user) {
    return {
      success: true,
      data: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        department: user.department,
        phone: user.phone,
        email: user.email,
        annualLeaveBalance: user.annualLeaveBalance || 15
      }
    }
  }
  return { success: false, message: '用户不存在' }
}

export async function getEmployeeListApi(params = {}) {
  const users = getStoredUsers()
  let employees = users.filter(u => u.role === 'employee')
  
  if (params.department) {
    employees = employees.filter(u => u.department === params.department)
  }
  
  const page = params.page || 1
  const size = params.size || 10
  const start = (page - 1) * size
  const end = start + size
  
  return {
    success: true,
    data: {
      list: employees.slice(start, end),
      total: employees.length
    }
  }
}

export async function addEmployeeApi(data) {
  const users = getStoredUsers()
  const newId = Math.max(...users.map(u => u.id)) + 1
  const now = new Date().toLocaleString('zh-CN')
  
  const newUser = {
    id: newId,
    username: data.username,
    password: data.password || '123456',
    name: data.name,
    role: 'employee',
    department: data.department,
    phone: data.phone,
    email: data.email,
    annualLeaveBalance: 15,
    status: 'active',
    createdAt: now,
    updatedAt: now
  }
  
  users.push(newUser)
  saveUserRecords(users)
  
  return { success: true, data: newUser, message: '添加成功' }
}

export async function updateEmployeeApi(id, data) {
  const users = getStoredUsers()
  const index = users.findIndex(u => u.id === parseInt(id))
  if (index !== -1) {
    users[index] = {
      ...users[index],
      ...data,
      updatedAt: new Date().toLocaleString('zh-CN')
    }
    saveUserRecords(users)
    return { success: true, data: users[index], message: '更新成功' }
  }
  return { success: false, message: '用户不存在' }
}

export async function deleteEmployeeApi(id) {
  const users = getStoredUsers()
  const index = users.findIndex(u => u.id === parseInt(id))
  if (index !== -1) {
    users.splice(index, 1)
    saveUserRecords(users)
    return { success: true, message: '删除成功' }
  }
  return { success: false, message: '用户不存在' }
}

export async function resetPasswordApi(id, data) {
  const users = getStoredUsers()
  const index = users.findIndex(u => u.id === parseInt(id))
  if (index !== -1) {
    users[index] = {
      ...users[index],
      password: data.password,
      updatedAt: new Date().toLocaleString('zh-CN')
    }
    saveUserRecords(users)
    return { success: true, message: '密码重置成功' }
  }
  return { success: false, message: '用户不存在' }
}
