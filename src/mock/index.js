export const mockUsers = [
  {
    id: 1,
    username: 'admin',
    password: 'admin123',
    name: '管理员',
    role: 'admin',
    department: '管理部',
    phone: '13800138000',
    email: 'admin@company.com',
    annualLeaveBalance: 15,
    status: 'active',
    createdAt: '2024-01-01 00:00:00',
    updatedAt: '2024-01-01 00:00:00'
  },
  {
    id: 2,
    username: 'employee1',
    password: '123456',
    name: '张三',
    role: 'employee',
    department: '技术部',
    phone: '13800138001',
    email: 'zhangsan@company.com',
    annualLeaveBalance: 15,
    status: 'active',
    createdAt: '2024-01-02 00:00:00',
    updatedAt: '2024-01-02 00:00:00'
  },
  {
    id: 3,
    username: 'employee2',
    password: '123456',
    name: '李四',
    role: 'employee',
    department: '市场部',
    phone: '13800138002',
    email: 'lisi@company.com',
    annualLeaveBalance: 13,
    status: 'active',
    createdAt: '2024-01-03 00:00:00',
    updatedAt: '2024-01-03 00:00:00'
  },
  {
    id: 4,
    username: 'employee3',
    password: '123456',
    name: '王五',
    role: 'employee',
    department: '财务部',
    phone: '13800138003',
    email: 'wangwu@company.com',
    annualLeaveBalance: 15,
    status: 'active',
    createdAt: '2024-01-04 00:00:00',
    updatedAt: '2024-01-04 00:00:00'
  },
  {
    id: 5,
    username: 'employee4',
    password: '123456',
    name: '赵六',
    role: 'employee',
    department: '人事部',
    phone: '13800138004',
    email: 'zhaoliu@company.com',
    annualLeaveBalance: 15,
    status: 'active',
    createdAt: '2024-01-05 00:00:00',
    updatedAt: '2024-01-05 00:00:00'
  }
]

const today = new Date()
const formatDate = (date) => {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const formatTime = (date) => {
  const d = new Date(date)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

function generateMockAttendance() {
  const attendance = []
  const statusOptions = ['normal', 'late', 'early', 'absent']
  
  for (let i = 0; i < 30; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    
    mockUsers.filter(u => u.role === 'employee').forEach(user => {
      const isWeekend = date.getDay() === 0 || date.getDay() === 6
      if (!isWeekend || Math.random() > 0.7) {
        const status = statusOptions[Math.floor(Math.random() * statusOptions.length)]
        const hasCheckIn = status !== 'absent'
        const hasCheckOut = hasCheckIn && Math.random() > 0.2
        
        attendance.push({
          id: attendance.length + 1,
          userId: user.id,
          userName: user.name,
          department: user.department,
          date: formatDate(date),
          checkInTime: hasCheckIn ? `${String(8 + Math.floor(Math.random() * 3)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00` : null,
          checkOutTime: hasCheckOut ? `${String(17 + Math.floor(Math.random() * 2)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00` : null,
          status: status,
          createdAt: formatDate(date) + ' ' + formatTime(date)
        })
      }
    })
  }
  return attendance
}

let storedAttendance = localStorage.getItem('mockAttendance')
if (storedAttendance) {
  storedAttendance = JSON.parse(storedAttendance)
  if (storedAttendance.length > 0) {
    const storedDate = storedAttendance[0]?.date
    const todayStr = formatDate(today)
    if (storedDate && storedDate !== todayStr) {
      const newAttendance = generateMockAttendance()
      localStorage.setItem('mockAttendance', JSON.stringify(newAttendance))
      storedAttendance = newAttendance
    }
  } else {
    const newAttendance = generateMockAttendance()
    localStorage.setItem('mockAttendance', JSON.stringify(newAttendance))
    storedAttendance = newAttendance
  }
} else {
  const newAttendance = generateMockAttendance()
  localStorage.setItem('mockAttendance', JSON.stringify(newAttendance))
  storedAttendance = newAttendance
}

export const mockAttendance = storedAttendance

export const mockLeave = [
  {
    id: 1,
    userId: 2,
    userName: '张三',
    type: 'sick',
    startDate: formatDate(new Date(today.getTime() + 86400000)),
    endDate: formatDate(new Date(today.getTime() + 172800000)),
    reason: '感冒发烧，需要休息',
    status: 'pending',
    createdAt: formatDate(today) + ' 10:30:00'
  },
  {
    id: 2,
    userId: 3,
    userName: '李四',
    type: 'annual',
    startDate: formatDate(new Date(today.getTime() + 259200000)),
    endDate: formatDate(new Date(today.getTime() + 432000000)),
    reason: '年假旅游',
    status: 'approved',
    createdAt: formatDate(today) + ' 09:15:00'
  },
  {
    id: 3,
    userId: 4,
    userName: '王五',
    type: 'personal',
    startDate: formatDate(new Date(today.getTime() + 86400000)),
    endDate: formatDate(new Date(today.getTime() + 86400000)),
    reason: '家中有事',
    status: 'rejected',
    createdAt: formatDate(today) + ' 14:20:00'
  }
]

function getStoredMakeupCards() {
  const stored = localStorage.getItem('mockMakeupCards')
  if (stored) {
    return JSON.parse(stored)
  }
  const initialMakeupCards = [
    {
      id: 1,
      userId: 2,
      userName: '张三',
      department: '技术部',
      date: formatDate(new Date(today.getTime() - 86400000)),
      type: 'checkin',
      actualTime: '09:05:00',
      reason: '地铁延误',
      status: 'pending',
      createdAt: formatDate(today) + ' 09:30:00'
    },
    {
      id: 2,
      userId: 3,
      userName: '李四',
      department: '市场部',
      date: formatDate(new Date(today.getTime() - 172800000)),
      type: 'checkout',
      actualTime: '18:30:00',
      reason: '临时加班',
      status: 'approved',
      approvedBy: '管理员',
      approvedAt: formatDate(new Date(today.getTime() - 86400000)) + ' 10:00:00',
      createdAt: formatDate(new Date(today.getTime() - 172800000)) + ' 18:35:00'
    }
  ]
  localStorage.setItem('mockMakeupCards', JSON.stringify(initialMakeupCards))
  return initialMakeupCards
}

export let mockMakeupCards = getStoredMakeupCards()

export const mockStatistics = {
  totalEmployees: 4,
  todayPresent: 3,
  todayAbsent: 1,
  todayLate: 1,
  monthlyStats: {
    normal: 85,
    late: 12,
    early: 5,
    absent: 8
  },
  departmentStats: [
    { name: '技术部', value: 32 },
    { name: '市场部', value: 28 },
    { name: '财务部', value: 25 },
    { name: '人事部', value: 20 }
  ],
  weeklyStats: [
    { day: '周一', present: 4, absent: 0 },
    { day: '周二', present: 3, absent: 1 },
    { day: '周三', present: 4, absent: 0 },
    { day: '周四', present: 3, absent: 1 },
    { day: '周五', present: 4, absent: 0 },
    { day: '周六', present: 2, absent: 2 },
    { day: '周日', present: 1, absent: 3 }
  ],
  monthlyTrend: [
    { month: '1月', attendance: 92 },
    { month: '2月', attendance: 88 },
    { month: '3月', attendance: 95 },
    { month: '4月', attendance: 90 },
    { month: '5月', attendance: 93 },
    { month: '6月', attendance: 89 }
  ]
}
