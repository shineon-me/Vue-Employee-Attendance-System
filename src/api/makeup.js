import { mockMakeupCards, mockUsers } from '@/mock'

function saveMakeupCards(cards) {
  localStorage.setItem('mockMakeupCards', JSON.stringify(cards))
}

export async function applyMakeupCard(data) {
  const token = localStorage.getItem('token')
  if (!token) {
    return { success: false, message: '未登录' }
  }

  const userId = parseInt(token.split('_')[1])
  const user = mockUsers.find(u => u.id === userId)
  
  if (!user) {
    return { success: false, message: '用户不存在' }
  }

  const newCard = {
    id: mockMakeupCards.length > 0 ? Math.max(...mockMakeupCards.map(c => c.id)) + 1 : 1,
    userId: userId,
    userName: user.name,
    department: user.department,
    date: data.date,
    type: data.type,
    actualTime: data.actualTime,
    reason: data.reason,
    status: 'pending',
    createdAt: new Date().toLocaleString('zh-CN')
  }

  mockMakeupCards.push(newCard)
  saveMakeupCards(mockMakeupCards)

  return { success: true, data: newCard, message: '补卡申请提交成功' }
}

export async function getMyMakeupCards(params = {}) {
  const token = localStorage.getItem('token')
  if (!token) {
    return { success: false, message: '未登录' }
  }

  const userId = parseInt(token.split('_')[1])
  let cards = mockMakeupCards.filter(c => c.userId === userId)

  if (params.status) {
    cards = cards.filter(c => c.status === params.status)
  }

  cards.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  const page = params.page || 1
  const size = params.size || 10
  const start = (page - 1) * size
  const end = start + size

  return {
    success: true,
    data: {
      list: cards.slice(start, end),
      total: cards.length
    }
  }
}

export async function getAllMakeupCards(params = {}) {
  let cards = [...mockMakeupCards]

  if (params.status) {
    cards = cards.filter(c => c.status === params.status)
  }
  if (params.department) {
    cards = cards.filter(c => c.department === params.department)
  }

  cards.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  const page = params.page || 1
  const size = params.size || 10
  const start = (page - 1) * size
  const end = start + size

  return {
    success: true,
    data: {
      list: cards.slice(start, end),
      total: cards.length
    }
  }
}

export async function approveMakeupCard(id, data) {
  const token = localStorage.getItem('token')
  if (!token) {
    return { success: false, message: '未登录' }
  }

  const userId = parseInt(token.split('_')[1])
  const user = mockUsers.find(u => u.id === userId)
  
  const cardIndex = mockMakeupCards.findIndex(c => c.id === parseInt(id))
  if (cardIndex === -1) {
    return { success: false, message: '补卡申请不存在' }
  }

  mockMakeupCards[cardIndex].status = data.approved ? 'approved' : 'rejected'
  mockMakeupCards[cardIndex].approvedBy = user?.name || '管理员'
  mockMakeupCards[cardIndex].approvedAt = new Date().toLocaleString('zh-CN')
  if (data.reason) {
    mockMakeupCards[cardIndex].rejectReason = data.reason
  }

  saveMakeupCards(mockMakeupCards)

  return {
    success: true,
    data: mockMakeupCards[cardIndex],
    message: data.approved ? '审批通过' : '审批拒绝'
  }
}
