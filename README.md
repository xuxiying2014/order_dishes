# 云端点菜 - 在线订餐应用

一个功能完整的在线点餐应用，支持远程下单和订单管理。

## 功能特性

### 用户功能
- 用户注册和登录
- 浏览菜品（支持分类筛选）
- 购物车管理
- 在线下单
- 订单查看和管理
- 订单取消功能

### 技术特性
- 前后端分离架构
- RESTful API设计
- JWT身份认证
- 响应式设计，支持移动端

## 技术栈

### 后端
- Node.js + Express
- SQLite 数据库
- JWT 认证
- bcryptjs 密码加密

### 前端
- React 18
- React Router v6
- Axios
- Vite 构建工具

## 快速开始

### 环境要求
- Node.js 14+
- npm 或 yarn

### 安装步骤

#### 1. 后端设置

```bash
# 进入后端目录
cd backend

# 安装依赖
npm install

# 初始化数据库
npm run init-db

# 启动后端服务
npm run dev
```

后端服务将运行在 `http://localhost:3000`

#### 2. 前端设置

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端应用将运行在 `http://localhost:5173`

## 测试账号

- 用户名：`testuser`
- 密码：`123456`

## API 接口说明

### 认证相关
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录

### 菜品相关
- `GET /api/dishes` - 获取菜品列表
- `GET /api/dishes/:id` - 获取菜品详情
- `GET /api/dishes/categories/list` - 获取菜品分类

### 购物车相关（需要认证）
- `GET /api/cart` - 获取购物车
- `POST /api/cart/add` - 添加到购物车
- `PUT /api/cart/update` - 更新购物车商品
- `DELETE /api/cart/remove/:dishId` - 删除购物车商品
- `DELETE /api/cart/clear` - 清空购物车

### 订单相关（需要认证）
- `POST /api/orders/create` - 创建订单
- `GET /api/orders/my-orders` - 获取用户订单列表
- `GET /api/orders/:id` - 获取订单详情
- `PUT /api/orders/:id/cancel` - 取消订单

## 项目结构

```
order_dishes/
├── backend/                 # 后端代码
│   ├── config/             # 配置文件
│   │   └── database.js     # 数据库配置
│   ├── middleware/         # 中间件
│   │   └── auth.js         # JWT认证中间件
│   ├── routes/             # 路由
│   │   ├── auth.js         # 认证路由
│   │   ├── dishes.js       # 菜品路由
│   │   ├── cart.js         # 购物车路由
│   │   └── orders.js       # 订单路由
│   ├── scripts/            # 脚本
│   │   └── initDatabase.js # 数据库初始化脚本
│   ├── .env                # 环境变量
│   ├── package.json
│   └── server.js           # 服务器入口
│
├── frontend/               # 前端代码
│   ├── src/
│   │   ├── components/     # 组件
│   │   │   ├── Navigation.jsx
│   │   │   └── Navigation.css
│   │   ├── pages/          # 页面
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Orders.jsx
│   │   │   └── OrderDetail.jsx
│   │   ├── services/       # 服务
│   │   │   └── api.js      # API封装
│   │   ├── App.jsx         # 应用根组件
│   │   ├── main.jsx        # 入口文件
│   │   └── index.css       # 全局样式
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── ReadMe                  # 项目说明
```

## 数据库结构

### users 表（用户表）
- id: 用户ID
- username: 用户名
- password: 密码（加密）
- phone: 手机号
- address: 地址
- created_at: 创建时间

### dishes 表（菜品表）
- id: 菜品ID
- name: 菜品名称
- description: 描述
- price: 价格
- category: 分类
- image_url: 图片URL
- available: 是否可用
- created_at: 创建时间

### orders 表（订单表）
- id: 订单ID
- user_id: 用户ID
- total_price: 总价
- status: 订单状态（pending/processing/completed/cancelled）
- delivery_address: 配送地址
- phone: 联系电话
- notes: 备注
- created_at: 创建时间

### order_items 表（订单详情表）
- id: 详情ID
- order_id: 订单ID
- dish_id: 菜品ID
- quantity: 数量
- price: 价格

## 特色功能

### 1. 远程点餐
- 用户可以随时随地浏览菜品
- 在线下单，填写配送地址
- 实时订单状态跟踪

### 2. 购物车管理
- 添加、删除、修改商品
- 实时计算总价
- 一键清空购物车

### 3. 订单管理
- 查看所有历史订单
- 订单详情查看
- 待处理订单可取消

### 4. 响应式设计
- 支持PC端和移动端
- 自适应各种屏幕尺寸
- 优化的移动端体验

## 开发说明

### 环境变量配置

在 `backend/.env` 文件中配置：

```
PORT=3000
JWT_SECRET=your_jwt_secret_key_change_in_production
DB_PATH=./database/orders.db
NODE_ENV=development
```

### 生产部署

1. 修改 `.env` 文件中的 `JWT_SECRET` 为安全的随机字符串
2. 构建前端项目：`cd frontend && npm run build`
3. 使用 PM2 或其他进程管理器运行后端服务
4. 配置 Nginx 反向代理

## 许可证

MIT License

## 作者

云端点菜团队

## 支持

如有问题，请联系开发团队或提交 Issue。
