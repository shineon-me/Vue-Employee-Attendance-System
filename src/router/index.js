import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue')
  },
  {
    path: '/employee',
    name: 'EmployeeLayout',
    component: () => import('@/views/employee/Layout.vue'),
    children: [
      {
        path: 'dashboard',
        name: 'EmployeeDashboard',
        component: () => import('@/views/employee/Dashboard.vue')
      },
      {
        path: 'checkin',
        name: 'CheckIn',
        component: () => import('@/views/employee/CheckIn.vue')
      },
      {
        path: 'records',
        name: 'EmployeeRecords',
        component: () => import('@/views/employee/Records.vue')
      },
      {
        path: 'leave',
        name: 'LeaveApply',
        component: () => import('@/views/employee/LeaveApply.vue')
      },
      {
        path: 'makeup',
        name: 'MakeupCard',
        component: () => import('@/views/employee/MakeupCard.vue')
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/employee/Profile.vue')
      }
    ]
  },
  {
    path: '/admin',
    name: 'AdminLayout',
    component: () => import('@/views/admin/Layout.vue'),
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/Dashboard.vue')
      },
      {
        path: 'employees',
        name: 'EmployeeList',
        component: () => import('@/views/admin/EmployeeList.vue')
      },
      {
        path: 'attendance',
        name: 'AttendanceManage',
        component: () => import('@/views/admin/AttendanceManage.vue')
      },
      {
        path: 'leave',
        name: 'LeaveApproval',
        component: () => import('@/views/admin/LeaveApproval.vue')
      },
      {
        path: 'makeup',
        name: 'MakeupApproval',
        component: () => import('@/views/admin/MakeupApproval.vue')
      },
      {
        path: 'settings',
        name: 'SystemSetting',
        component: () => import('@/views/admin/SystemSetting.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const isLoggedIn = userStore.isLoggedIn
  
  if (to.path === '/login') {
    if (isLoggedIn) {
      next(userStore.user.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard')
    } else {
      next()
    }
  } else {
    if (!isLoggedIn) {
      next('/login')
    } else {
      const isAdminRoute = to.path.startsWith('/admin')
      const isEmployeeRoute = to.path.startsWith('/employee')
      
      if (isAdminRoute && userStore.user.role !== 'admin') {
        next('/employee/dashboard')
      } else if (isEmployeeRoute && userStore.user.role !== 'employee') {
        next('/admin/dashboard')
      } else {
        next()
      }
    }
  }
})

export default router
