# 员工考勤管理系统

## 一、需求文档

### 1. 项目概述

基于 Vue3 框架实现的员工考勤 Web 管理系统，支持员工端和管理员端双角色，具备数据可视化功能，适配移动端设备。

### 2. 功能需求

#### 2.1 员工端功能

| 功能模块 | 功能描述 | 优先级 |
| :--- | :--- | :--- |
| 登录认证 | 员工账号密码登录 | 高 |
| 打卡签到 | 上班打卡、下班打卡 | 高 |
| 打卡记录 | 查看个人打卡历史记录 | 高 |
| 考勤统计 | 查看个人考勤统计（迟到、早退、缺勤等） | 中 |
| 请假申请 | 提交请假申请 | 中 |
| 补卡申请 | 申请补打卡（忘记打卡时使用） | 中 |
| 个人信息 | 查看/修改个人信息 | 低 |

#### 2.2 管理员端功能

| 功能模块 | 功能描述 | 优先级 |
| :--- | :--- | :--- |
| 登录认证 | 管理员账号密码登录 | 高 |
| 员工管理 | 员工列表、新增、编辑、删除员工 | 高 |
| 考勤管理 | 查看所有员工考勤记录、异常处理 | 高 |
| 数据可视化 | 考勤数据统计图表展示 | 高 |
| 请假审批 | 审批员工请假申请 | 中 |
| 补卡审批 | 审批员工补卡申请 | 中 |
| 系统设置 | 配置考勤规则、节假日设置 | 中 |

### 3. 非功能需求

| 需求类型 | 描述 |
| :--- | :--- |
| 响应式设计 | 适配桌面端、平板、手机等不同设备 |
| PC端适配 | 支持 1024px 及以上分辨率，优化大屏显示效果 |
| 性能 | 页面加载时间 < 2s |
| 安全性 | 用户密码加密存储、接口鉴权 |
| 兼容性 | 支持 Chrome、Firefox、Safari 主流浏览器 |

### 4. 数据模型

#### 4.1 用户表 (users)

| 字段名 | 类型 | 说明 |
| :--- | :--- | :--- |
| id | number | 用户ID |
| username | string | 用户名 |
| password | string | 密码(加密) |
| name | string | 真实姓名 |
| role | string | 角色(employee/admin) |
| department | string | 部门 |
| phone | string | 手机号 |
| email | string | 邮箱 |
| status | string | 状态(active/inactive) |
| createdAt | string | 创建时间 |
| updatedAt | string | 更新时间 |

#### 4.2 考勤记录表 (attendance)

| 字段名 | 类型 | 说明 |
| :--- | :--- | :--- |
| id | number | 记录ID |
| userId | number | 用户ID |
| date | string | 日期 |
| checkInTime | string | 上班打卡时间 |
| checkOutTime | string | 下班打卡时间 |
| status | string | 状态(normal/late/early/absent) |
| createdAt | string | 创建时间 |

#### 4.3 请假申请表 (leave)

| 字段名 | 类型 | 说明 |
| :--- | :--- | :--- |
| id | number | 申请ID |
| userId | number | 用户ID |
| type | string | 请假类型(annual/sick/personal) |
| startDate | string | 开始日期 |
| endDate | string | 结束日期 |
| reason | string | 请假原因 |
| status | string | 状态(pending/approved/rejected) |
| createdAt | string | 创建时间 |

#### 4.4 补卡申请表 (makeup)

| 字段名 | 类型 | 说明 |
| :--- | :--- | :--- |
| id | number | 申请ID |
| userId | number | 用户ID |
| userName | string | 用户姓名 |
| department | string | 部门 |
| date | string | 补卡日期 |
| type | string | 补卡类型(checkin/checkout) |
| actualTime | string | 实际打卡时间 |
| reason | string | 补卡原因 |
| status | string | 状态(pending/approved/rejected) |
| approvedBy | string | 审批人 |
| approvedAt | string | 审批时间 |
| createdAt | string | 创建时间 |

---

## 二、开发计划

### 1. 技术栈

| 分类 | 技术 | 版本 |
| :--- | :--- | :--- |
| 前端框架 | Vue | 3.4.x |
| 构建工具 | Vite | 5.x |
| UI组件库 | Element Plus | 2.7.x |
| 图表库 | ECharts | 5.x |
| 路由管理 | Vue Router | 4.x |
| 状态管理 | Pinia | 2.x |
| 样式预处理 | SCSS | - |
| 图标库 | Lucide Vue | - |

### 2. 目录结构

```
src/
├── assets/          # 静态资源
│   └── styles/      # 全局样式
│       └── global.scss
├── views/           # 页面视图
│   ├── Login.vue    # 登录页面
│   ├── employee/    # 员工端页面
│   │   ├── Layout.vue
│   │   ├── Dashboard.vue
│   │   ├── CheckIn.vue
│   │   ├── Records.vue
│   │   ├── LeaveApply.vue
│   │   ├── MakeupCard.vue
│   │   └── Profile.vue
│   └── admin/       # 管理员端页面
│       ├── Layout.vue
│       ├── Dashboard.vue
│       ├── EmployeeList.vue
│       ├── AttendanceManage.vue
│       ├── LeaveApproval.vue
│       ├── MakeupApproval.vue
│       └── SystemSetting.vue
├── stores/          # Pinia状态管理
│   ├── user.js
│   └── attendance.js
├── router/          # 路由配置
│   └── index.js
├── api/             # API接口
│   ├── user.js
│   ├── attendance.js
│   ├── leave.js
│   └── makeup.js
├── utils/           # 工具函数
│   └── request.js   # 请求封装
├── mock/            # Mock数据
│   └── index.js
├── App.vue
└── main.js
```

### 3. 开发进度计划

| 阶段 | 时间 | 任务 | 负责人 |
| :--- | :--- | :--- | :--- |
| 阶段一 | 第1周 | 项目初始化、基础配置、Mock数据搭建 | 开发 |
| 阶段二 | 第2周 | 用户认证模块、员工端页面开发 | 开发 |
| 阶段三 | 第3周 | 管理员端页面开发、数据可视化 | 开发 |
| 阶段四 | 第4周 | 响应式适配、Bug修复、测试 | 开发 |

#### 3.1 阶段一：项目初始化

- 初始化 Vue3 + Vite 项目
- 安装依赖包（Element Plus、ECharts、Pinia、Vue Router等）
- 配置项目结构
- 创建 Mock 数据

#### 3.2 阶段二：员工端开发

- 员工登录页面
- 员工仪表盘（打卡状态、今日统计）
- 打卡功能实现
- 打卡记录查询
- 请假申请

#### 3.3 阶段三：管理员端开发

- 管理员登录页面
- 管理员仪表盘（数据可视化）
- 员工管理功能
- 考勤管理功能
- 请假审批功能

#### 3.4 阶段四：优化与测试

- 响应式布局适配
- 移动端适配优化
- Bug修复
- 功能测试

### 4. 部署计划

- 前端构建：`npm run build`
- 静态资源部署至 Nginx 或 CDN
- 后端服务使用 Node.js + Express 提供 API

---

## 三、快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

项目将在 `http://localhost:5173` 启动。

### 3. 构建生产版本

```bash
npm run build
```

### 4. 预览生产版本

```bash
npm run preview
```

### 5. 测试账号

| 角色 | 用户名 | 密码 |
| :--- | :--- | :--- |
| 管理员 | admin | admin123 |
| 员工 | employee1 | 123456 |
| 员工 | employee2 | 123456 |
| 员工 | employee3 | 123456 |
| 员工 | employee4 | 123456 |

---

## 四、接口设计

### 1. 用户接口

| 接口 | 方法 | 路径 | 说明 |
| :--- | :--- | :--- | :--- |
| 登录 | POST | /api/user/login | 用户登录 |
| 获取用户信息 | GET | /api/user/info | 获取当前用户信息 |
| 员工列表 | GET | /api/user/list | 获取员工列表(管理员) |
| 新增员工 | POST | /api/user/add | 新增员工(管理员) |
| 编辑员工 | PUT | /api/user/:id | 编辑员工(管理员) |
| 删除员工 | DELETE | /api/user/:id | 删除员工(管理员) |

### 2. 考勤接口

| 接口 | 方法 | 路径 | 说明 |
| :--- | :--- | :--- | :--- |
| 上班打卡 | POST | /api/attendance/checkin | 上班打卡 |
| 下班打卡 | POST | /api/attendance/checkout | 下班打卡 |
| 获取个人考勤记录 | GET | /api/attendance/my | 获取个人考勤记录 |
| 获取所有考勤记录 | GET | /api/attendance/list | 获取所有考勤记录(管理员) |
| 获取考勤统计 | GET | /api/attendance/statistics | 获取考勤统计 |

### 3. 请假接口

| 接口 | 方法 | 路径 | 说明 |
| :--- | :--- | :--- | :--- |
| 提交请假申请 | POST | /api/leave/apply | 提交请假申请 |
| 获取个人请假记录 | GET | /api/leave/my | 获取个人请假记录 |
| 获取待审批列表 | GET | /api/leave/pending | 获取待审批列表(管理员) |
| 审批请假 | PUT | /api/leave/:id/approve | 审批请假(管理员) |

### 4. 补卡接口

| 接口 | 方法 | 路径 | 说明 |
| :--- | :--- | :--- | :--- |
| 提交补卡申请 | POST | /api/makeup/apply | 提交补卡申请 |
| 获取个人补卡记录 | GET | /api/makeup/my | 获取个人补卡记录 |
| 获取待审批列表 | GET | /api/makeup/pending | 获取待审批列表(管理员) |
| 审批补卡 | PUT | /api/makeup/:id/approve | 审批补卡(管理员) |

---

## 五、安全考虑

1. **密码加密**：使用 bcrypt 对用户密码进行加密存储
2. **JWT认证**：使用 JSON Web Token 进行接口鉴权
3. **权限控制**：根据用户角色限制可访问的页面和接口
4. **输入验证**：前端和后端双重验证用户输入
5. **HTTPS**：生产环境使用 HTTPS 协议
