<template>
  <div class="profile-page">
    <el-card class="profile-card">
      <div class="profile-header">
        <div class="avatar">
          <component :is="CircleUser" />
        </div>
        <div class="user-info">
          <h2>{{ userStore.user?.name }}</h2>
          <p>{{ userStore.user?.department }}</p>
        </div>
      </div>
      
      <div class="profile-form">
        <el-form :model="form" label-width="100px">
          <el-form-item label="用户名">
            <el-input v-model="form.username" disabled />
          </el-form-item>
          <el-form-item label="姓名">
            <el-input v-model="form.name" />
          </el-form-item>
          <el-form-item label="部门">
            <el-input v-model="form.department" disabled />
          </el-form-item>
          <el-form-item label="手机号">
            <el-input v-model="form.phone" />
          </el-form-item>
          <el-form-item label="邮箱">
            <el-input v-model="form.email" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSave">
              <component :is="Save" />
              保存修改
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>
    
    <el-card class="password-card">
      <h3 class="card-title">修改密码</h3>
      <el-form :model="passwordForm" label-width="100px" class="password-form">
        <el-form-item label="原密码">
          <el-input v-model="passwordForm.oldPassword" type="password" placeholder="请输入原密码" />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="passwordForm.newPassword" type="password" placeholder="请输入新密码" />
        </el-form-item>
        <el-form-item label="确认密码">
          <el-input v-model="passwordForm.confirmPassword" type="password" placeholder="请再次输入新密码" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleChangePassword">
            <component :is="Save" />
            修改密码
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import { ElCard, ElForm, ElFormItem, ElInput, ElButton, ElMessage } from 'element-plus'
import { CircleUser, Save } from 'lucide-vue-next'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const form = reactive({
  username: '',
  name: '',
  department: '',
  phone: '',
  email: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

onMounted(() => {
  const user = userStore.user
  if (user) {
    form.username = user.username
    form.name = user.name
    form.department = user.department
    form.phone = user.phone
    form.email = user.email
  }
})

function handleSave() {
  ElMessage.success('信息保存成功')
}

function handleChangePassword() {
  if (!passwordForm.oldPassword) {
    ElMessage.error('请输入原密码')
    return
  }
  if (!passwordForm.newPassword) {
    ElMessage.error('请输入新密码')
    return
  }
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    ElMessage.error('两次输入的新密码不一致')
    return
  }
  ElMessage.success('密码修改成功')
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
}
</script>

<style scoped>
.profile-page {
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
}

.profile-card {
  padding: 30px;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
  margin-bottom: 20px;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #409eff 0%, #667eea 100%);
  display: flex;
  justify-content: center;
  align-items: center;
}

.avatar svg {
  width: 40px;
  height: 40px;
  color: white;
}

.user-info h2 {
  font-size: 20px;
  color: #303133;
  margin: 0 0 5px 0;
}

.user-info p {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.profile-form {
  margin-top: 20px;
}

.password-card {
  margin-top: 20px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.password-form {
  margin-top: 10px;
}

@media screen and (max-width: 480px) {
  .profile-page {
    padding: 10px;
  }
  
  .profile-card {
    padding: 20px;
  }
  
  .avatar {
    width: 60px;
    height: 60px;
  }
  
  .avatar svg {
    width: 30px;
    height: 30px;
  }
}
</style>
