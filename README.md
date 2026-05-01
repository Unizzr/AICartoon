# AI卡通化 - 在线图片风格转换工具

一款现代化的在线AI卡通化Web应用，支持多种艺术风格一键转换，界面美观，交互流畅。

## ✨ 功能特性

### 🎨 多种艺术风格
- **日系动漫** - 温暖柔和的日系动漫风格，色彩明亮
- **二次元卡通** - 可爱萌系的卡通风格，线条简洁
- **铅笔素描** - 黑白素描风格，注重线条细节
- **水墨手绘** - 东方水墨风格，意境深远
- **油画** - 浓郁厚重的油画风格，笔触分明
- **复古版画** - 怀旧复古的版画风格，颗粒感强

### ⚙️ 可调参数
- **风格强度** - 控制艺术风格的应用程度 (0-100%)
- **线条粗细** - 调整边缘线条的粗细程度 (0-100%)
- **色彩饱和度** - 调整色彩的鲜艳程度 (0-200%)

### 📸 图片处理
- **实时对比** - 原图与生成效果双栏实时对比，滑动查看
- **局部放大** - 鼠标悬停查看细节，支持3倍放大
- **单张处理** - 专注处理单张图片，实时预览效果
- **批量处理** - 支持最多20张图片批量风格转换

### 💾 下载导出
- **多种格式** - 支持 PNG（无损）和 JPG（压缩）格式导出
- **高清输出** - 保持原始图片分辨率，最大支持2048px

## 🛠️ 技术栈

### 前端
- **React 18** - 用户界面构建
- **TypeScript** - 类型安全的JavaScript
- **Tailwind CSS** - 实用优先的CSS框架
- **Vite** - 下一代前端构建工具
- **Canvas API** - 客户端图片处理

### 后端
- **Node.js** - JavaScript运行时环境
- **Express** - 灵活的Web应用框架
- **TypeScript** - 后端类型支持
- **Multer** - 文件上传处理
- **Sharp** - 高性能图片处理库
- **UUID** - 唯一标识符生成

## 📁 项目结构

```
AICartoonWeb/
├── frontend/                    # 前端项目
│   ├── src/
│   │   ├── components/         # React组件
│   │   │   ├── ImageUploader.tsx      # 图片上传组件
│   │   │   ├── StyleSelector.tsx      # 风格选择组件
│   │   │   ├── ParameterSlider.tsx    # 参数调节滑块
│   │   │   ├── ImageComparator.tsx    # 图片对比组件
│   │   │   ├── ZoomViewer.tsx         # 局部放大组件
│   │   │   └── BatchGallery.tsx       # 批量处理图库
│   │   ├── hooks/              # 自定义Hooks
│   │   ├── services/           # API服务
│   │   ├── utils/              # 工具函数
│   │   │   └── imageFilters.ts        # 图片滤镜算法
│   │   ├── types/              # 类型定义
│   │   ├── constants/          # 常量配置
│   │   ├── App.tsx             # 主应用组件
│   │   ├── main.tsx            # 入口文件
│   │   └── index.css           # 全局样式
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── backend/                     # 后端项目
│   ├── src/
│   │   ├── routes/             # API路由
│   │   │   └── imageRoutes.ts          # 图片相关路由
│   │   ├── controllers/        # 控制器
│   │   │   └── imageController.ts      # 图片处理控制器
│   │   ├── services/           # 服务层
│   │   │   └── imageService.ts         # 图片处理服务（可扩展AI模型）
│   │   ├── middleware/         # 中间件
│   │   │   └── upload.ts               # 文件上传中间件
│   │   ├── types/              # 类型定义
│   │   ├── uploads/            # 上传文件存储
│   │   ├── outputs/            # 处理结果存储
│   │   └── app.ts              # 应用入口
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
└── README.md
```

## 🚀 快速开始

### 环境要求
- Node.js >= 16.0.0
- npm >= 8.0.0 或 yarn >= 1.22.0

### 安装依赖

```bash
# 安装前端依赖
cd frontend
npm install

# 安装后端依赖
cd ../backend
npm install
```

### 配置环境变量

复制后端的环境变量示例文件：

```bash
cd backend
copy .env.example .env
```

编辑 `.env` 文件：

```env
PORT=8080
NODE_ENV=development
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./src/uploads
OUTPUT_DIR=./src/outputs
```

### 启动开发服务器

**方式一：分别启动前端和后端**

```bash
# 终端1 - 启动后端 (端口 8080)
cd backend
npm run dev

# 终端2 - 启动前端 (端口 3000)
cd frontend
npm run dev
```

**方式二：生产模式**

```bash
# 构建前端
cd frontend
npm run build

# 构建并启动后端
cd ../backend
npm run build
npm start
```

### 访问应用

- 前端开发地址: http://localhost:3000
- 后端API地址: http://localhost:8080/api
- 健康检查: http://localhost:8080/api/health

## 🔧 API 接口

### 风格列表
```
GET /api/images/styles
```

### 单图上传
```
POST /api/images/upload
Content-Type: multipart/form-data

Body:
- image: 文件 (支持 jpg, png, webp, 最大10MB)
```

### 批量上传
```
POST /api/images/upload/batch
Content-Type: multipart/form-data

Body:
- images: 文件数组 (最多20张)
```

### 处理图片
```
POST /api/images/process/:id
Content-Type: application/json

Body:
{
  "style": "anime",        // 艺术风格
  "intensity": 70,         // 风格强度 0-100
  "lineThickness": 50,     // 线条粗细 0-100
  "saturation": 100        // 色彩饱和度 0-200
}
```

### 批量处理
```
POST /api/images/process/batch
Content-Type: application/json

Body:
{
  "imageIds": ["id1", "id2"],
  "params": {
    "style": "anime",
    "intensity": 70,
    "lineThickness": 50,
    "saturation": 100
  }
}
```

### 获取处理状态
```
GET /api/images/status/:id
```

### 下载图片
```
GET /api/images/download/:id?format=png&type=processed

Query Parameters:
- format: png 或 jpg (默认: png)
- type: processed 或 original (默认: processed)
```

## 🎨 扩展新艺术风格

项目架构设计支持轻松添加新的艺术风格模型：

### 1. 前端添加新风格 (`frontend/src/constants/index.ts`)

```typescript
export const STYLE_OPTIONS: StyleOption[] = [
  // ... 现有风格
  {
    id: 'new-style',        // 风格ID
    name: '新风格名称',      // 显示名称
    description: '风格描述',  // 描述
    icon: '🎭',              // 图标
  },
];
```

### 2. 后端注册新风格 (`backend/src/services/imageService.ts`)

```typescript
private initStyleModels(): void {
  const models: StyleModel[] = [
    // ... 现有风格
    {
      id: 'new-style',
      name: '新风格名称',
      description: '风格描述',
      modelPath: './models/new-model.onnx',  // AI模型路径
      enabled: true,
    },
  ];
  // ...
}
```

### 3. 实现风格处理算法 (`frontend/src/utils/imageFilters.ts`)

```typescript
export const applyNewStyle = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  params: ProcessingParams
): void => {
  // 实现新风格的图像处理逻辑
  // 或调用后端AI模型API
};

// 在 applyStyle 函数中添加新风格
export const applyStyle = (canvas, style, params) => {
  switch (style) {
    // ... 现有风格
    case 'new-style':
      applyNewStyle(ctx, width, height, params);
      break;
  }
};
```

### 4. 接入真实AI模型

后端 `imageService.ts` 中的 `applyStyle` 方法是接入AI模型的扩展点：

```typescript
private async applyStyle(
  imagePath: string,
  params: ProcessingParams
): Promise<string> {
  // 当前实现：复制文件作为占位符
  // 扩展方案：
  // 1. 使用 ONNX Runtime 加载本地模型
  // 2. 调用外部AI服务API (如 Stable Diffusion, AnimeGAN 等)
  // 3. 使用 TensorFlow.js 进行前端推理
  
  // 示例：调用外部API
  // const response = await fetch('https://api.example.com/style-transfer', {
  //   method: 'POST',
  //   body: JSON.stringify({ imagePath, params }),
  // });
  
  return outputPath;
}
```

## 📊 图片处理算法

当前实现使用 Canvas API 进行客户端实时处理，核心算法包括：

### 色彩处理
- **色彩饱和度调整** - RGB到灰度的线性插值
- **色调分离 (Posterization)** - 减少色彩等级，产生卡通效果
- **复古滤镜** - 棕褐色调 + 暗角 + 颗粒感

### 边缘检测
- **Sobel算子** - 检测图像边缘
- **高斯模糊** - 平滑图像，减少噪点

### 风格特化
- **素描风格** - 颜色减淡混合模式实现铅笔效果
- **水墨风格** - 对比度增强 + 阈值化
- **油画风格** - 色彩直方图 + 邻域平均

## 🔒 安全特性

- **文件类型验证** - 仅支持图片文件上传
- **文件大小限制** - 单张图片最大10MB
- **批量数量限制** - 一次最多20张
- **自动清理** - 24小时后自动删除临时文件
- **CORS配置** - 开发环境允许跨域

## 📝 开发说明

### 添加新组件

```bash
cd frontend/src/components
# 创建新组件文件
```

### 修改样式

项目使用 Tailwind CSS，在 `tailwind.config.js` 中自定义主题：

```javascript
theme: {
  extend: {
    colors: {
      primary: '#6366f1',
      // ...
    },
  },
}
```

### 后端API扩展

在 `backend/src/routes/imageRoutes.ts` 中添加新路由：

```typescript
router.get('/new-endpoint', newController);
```

## 🐳 Docker 部署 (可选)

创建 `docker-compose.yml`:

```yaml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend

  backend:
    build: ./backend
    ports:
      - "8080:8080"
    environment:
      - NODE_ENV=production
      - PORT=8080
    volumes:
      - uploads:/app/src/uploads
      - outputs:/app/src/outputs

volumes:
  uploads:
  outputs:
```

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**AI卡通化** - 让每一张照片都成为艺术 ✨
