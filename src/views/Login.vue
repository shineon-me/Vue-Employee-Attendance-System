<template>
  <div class="login-container">
    <div class="login-wrapper">
      <div class="login-header">
        <div class="logo">
          <component :is="UserCheck" class="logo-icon" />
        </div>
        <h1>员工考勤系统</h1>
        <p>欢迎登录</p>
      </div>
      
      <el-form ref="loginForm" :model="form" class="login-form" @submit.prevent="handleLogin">
        <el-form-item prop="username">
          <el-input 
            v-model="form.username" 
            placeholder="请输入用户名"
            :prefix-icon="User"
            size="large"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input 
            v-model="form.password" 
            type="password" 
            placeholder="请输入密码"
            :prefix-icon="Lock"
            size="large"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" class="login-btn" size="large" @click="handleLogin">
            登录
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="login-tips">
        <p>员工账号: employee1 / 123456</p>
        <p>管理员账号: admin / admin123</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElForm, ElFormItem, ElInput, ElButton, ElMessage } from 'element-plus'
import { UserCheck, User, Lock } from 'lucide-vue-next'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'

const router = useRouter()
const userStore = useUserStore()

const form = ref({
  username: '',
  password: ''
})

const loginForm = ref(null)

onMounted(() => {
  if (userStore.isLoggedIn) {
    router.push(userStore.user.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard')
  }
})

async function handleLogin() {
  if (!form.value.username || !form.value.password) {
    ElMessage.error('请输入用户名和密码')
    return
  }
  
  const success = await userStore.login(form.value.username, form.value.password)
  
  if (success) {
    ElMessage.success('登录成功')
    setTimeout(() => {
      router.push(userStore.user.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard')
    }, 1000)
  } else {
    ElMessage.error('用户名或密码错误')
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-wrapper {
  width: 100%;
  max-width: 420px;
  background: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.logo {
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.logo-icon {
  width: 40px;
  height: 40px;
  color: white;
}

.login-header h1 {
  font-size: 28px;
  color: #303133;
  margin-bottom: 8px;
}

.login-header p {
  color: #909399;
  font-size: 14px;
}

.login-form {
  margin-bottom: 30px;
}

.login-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
}

.login-tips {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.login-tips p {
  font-size: 12px;
  color: #909399;
  margin: 5px 0;
}

@media screen and (max-width: 480px) {
  .login-wrapper {
    padding: 25px;
  }
  
  .login-header h1 {
    font-size: 24px;
  }
}
</style>
