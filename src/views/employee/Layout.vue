<template>
  <div class="employee-layout">
    <header class="layout-header">
      <div class="header-left">
        <component :is="Menu" class="menu-icon" @click="toggleSidebar" />
        <h1 class="logo">考勤系统</h1>
      </div>
      <div class="header-right">
        <el-dropdown>
          <span class="user-info">
            <component :is="User" class="user-icon" />
            <span>{{ userStore.user?.name }}</span>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="goProfile">
                <component :is="CircleUser" />
                个人信息
              </el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">
                <component :is="LogOut" />
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </header>
    
    <aside class="layout-sidebar" :class="{ 'sidebar-hidden': sidebarHidden }">
      <nav class="sidebar-nav">
        <el-menu 
          :default-active="activeMenu" 
          mode="vertical" 
          class="sidebar-menu"
          @select="handleMenuSelect"
        >
          <el-menu-item index="/employee/dashboard">
            <component :is="LayoutDashboard" />
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="/employee/checkin">
            <component :is="Clock" />
            <span>打卡</span>
          </el-menu-item>
          <el-menu-item index="/employee/records">
            <component :is="FileText" />
            <span>考勤记录</span>
          </el-menu-item>
          <el-menu-item index="/employee/leave">
            <component :is="CalendarDays" />
            <span>请假申请</span>
          </el-menu-item>
          <el-menu-item index="/employee/makeup">
            <component :is="RefreshCw" />
            <span>补卡申请</span>
          </el-menu-item>
        </el-menu>
      </nav>
    </aside>
    
    <main class="layout-main">
      <transition name="fade" mode="out-in">
        <keep-alive>
          <router-view />
        </keep-alive>
      </transition>
    </main>
    
    <nav class="mobile-nav" v-if="showMobileNav">
      <div class="mobile-menu">
        <div 
          class="mobile-menu-item" 
          :class="{ 'active': activeMenu === '/employee/dashboard' }"
          @click="handleMobileNav('/employee/dashboard')"
        >
          <component :is="LayoutDashboard" />
          <span>首页</span>
        </div>
        <div 
          class="mobile-menu-item" 
          :class="{ 'active': activeMenu === '/employee/checkin' }"
          @click="handleMobileNav('/employee/checkin')"
        >
          <component :is="Clock" />
          <span>打卡</span>
        </div>
        <div 
          class="mobile-menu-item" 
          :class="{ 'active': activeMenu === '/employee/records' }"
          @click="handleMobileNav('/employee/records')"
        >
          <component :is="FileText" />
          <span>记录</span>
        </div>
        <div 
          class="mobile-menu-item" 
          :class="{ 'active': activeMenu === '/employee/leave' }"
          @click="handleMobileNav('/employee/leave')"
        >
          <component :is="CalendarDays" />
          <span>请假</span>
        </div>
        <div 
          class="mobile-menu-item" 
          :class="{ 'active': activeMenu === '/employee/makeup' }"
          @click="handleMobileNav('/employee/makeup')"
        >
          <component :is="RefreshCw" />
          <span>补卡</span>
        </div>
      </div>
    </nav>
    
    <div 
      class="sidebar-overlay" 
      v-if="!sidebarHidden && showMobileNav" 
      @click="toggleSidebar"
    ></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElDropdown, ElDropdownMenu, ElDropdownItem, ElMenu, ElMenuItem, ElMessage } from 'element-plus'
import { 
  Menu, User, CircleUser, LogOut, 
  LayoutDashboard, Clock, FileText, CalendarDays, RefreshCw
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const sidebarHidden = ref(false)
const showMobileNav = ref(false)

const activeMenu = computed(() => route.fullPath)

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})

function checkMobile() {
  showMobileNav.value = window.innerWidth <= 768
  if (window.innerWidth <= 768) {
    sidebarHidden.value = true
  } else {
    sidebarHidden.value = false
  }
}

function toggleSidebar() {
  sidebarHidden.value = !sidebarHidden.value
}

function goProfile() {
  router.push('/employee/profile')
}

async function handleLogout() {
  userStore.logout()
  ElMessage.success('退出成功')
  setTimeout(() => {
    router.push('/login')
  }, 1000)
}

function handleMobileNav(path) {
  router.push(path)
  if (showMobileNav.value) {
    sidebarHidden.value = true
  }
}

function handleMenuSelect(index) {
  router.push(index)
  if (showMobileNav.value) {
    sidebarHidden.value = true
  }
}
</script>

<style scoped>
.employee-layout {
  display: flex;
  min-height: 100vh;
  background-color: #f5f7fa;
}

.layout-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.menu-icon {
  width: 24px;
  height: 24px;
  cursor: pointer;
  color: #606266;
}

.logo {
  font-size: 20px;
  font-weight: 700;
  color: #409eff;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 20px;
  transition: background-color 0.2s;
  font-size: 15px;
  font-weight: 500;
  color: #303133;
}

.user-info:hover {
  background-color: #f5f7fa;
}

.user-icon {
  width: 20px;
  height: 20px;
  color: #606266;
}

.layout-sidebar {
  position: fixed;
  top: 60px;
  left: 0;
  width: 220px;
  height: calc(100vh - 60px);
  background: white;
  border-right: 1px solid #e4e7ed;
  transition: transform 0.3s;
  z-index: 99;
}

.sidebar-hidden {
  transform: translateX(-100%);
}

.sidebar-nav {
  padding-top: 15px;
}

.sidebar-menu {
  border-right: none;
  background: white;
}

.sidebar-menu :deep(.el-menu-item) {
  color: #303133;
  height: 56px;
  line-height: 56px;
  margin: 0 12px;
  border-radius: 8px;
  margin-bottom: 4px;
  font-size: 15px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 12px;
}

.sidebar-menu :deep(.el-menu-item svg) {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.sidebar-menu :deep(.el-menu-item span) {
  font-weight: 500;
}

.sidebar-menu :deep(.el-menu-item:hover) {
  background: #ecf5ff;
  color: #409eff;
}

.sidebar-menu :deep(.el-menu-item.is-active) {
  background: #409eff;
  color: white;
}

.layout-main {
  margin-left: 220px;
  margin-top: 60px;
  padding: 20px;
  min-height: calc(100vh - 60px);
  width: calc(100% - 220px);
}

.mobile-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.15);
  z-index: 100;
  border-top: 1px solid #e4e7ed;
}

.mobile-menu {
  display: flex;
  justify-content: space-around;
  padding: 8px 0;
  padding-bottom: calc(8px + env(safe-area-inset-bottom));
}

.mobile-menu-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 6px 16px;
  cursor: pointer;
  color: #909399;
  transition: all 0.2s;
  border-radius: 8px;
}

.mobile-menu-item:hover {
  color: #409eff;
  background: #ecf5ff;
}

.mobile-menu-item.active {
  color: #409eff;
}

.mobile-menu-item svg {
  width: 24px;
  height: 24px;
  margin-bottom: 4px;
}

.mobile-menu-item span {
  font-size: 12px;
  font-weight: 600;
}

.sidebar-overlay {
  position: fixed;
  top: 60px;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 98;
}

@media screen and (max-width: 768px) {
  .layout-sidebar {
    width: 240px;
    box-shadow: 2px 0 12px rgba(0, 0, 0, 0.15);
  }
  
  .layout-main {
    margin-left: 0;
    width: 100%;
    padding: 15px;
    padding-bottom: 80px;
  }
  
  .logo {
    font-size: 18px;
  }
  
  .menu-icon {
    width: 22px;
    height: 22px;
  }
  
  .user-info {
    font-size: 14px;
  }
}
</style>
