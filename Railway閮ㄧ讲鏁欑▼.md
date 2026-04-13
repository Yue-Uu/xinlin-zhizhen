# 杏林智诊 - Railway 云部署教程

> Railway 是一个简单易用的云平台，部署完成后平台将**完全独立运行**，与 Manus 账号无关，永久公开访问。

---

## 一、准备工作

部署前需要准备以下账号和资源：

| 资源 | 说明 | 获取地址 |
|------|------|---------|
| Railway 账号 | 免费注册，有每月 $5 免费额度 | https://railway.app |
| GitHub 账号 | 用于托管代码（Railway 从 GitHub 拉取部署） | https://github.com |
| DeepSeek API Key | AI 功能必须，注册即有免费额度 | https://platform.deepseek.com/api_keys |

> **费用说明**：Railway 免费套餐每月有 $5 额度，本平台每月运行费用约 $2-4，**基本免费**。数据库使用 Railway 内置 MySQL，无需额外付费。

---

## 二、第一步：上传代码到 GitHub

### 2.1 安装 Git

- **Windows**：下载安装 https://git-scm.com/download/win
- **Mac**：终端运行 `xcode-select --install`
- **Linux**：`sudo apt install git`

### 2.2 在 GitHub 创建仓库

1. 登录 https://github.com，点击右上角 **"+"** → **"New repository"**
2. 仓库名填写：`xinlin-zhizhen`
3. 选择 **Private**（私有，保护代码安全）
4. 点击 **"Create repository"**

### 2.3 上传代码

解压本部署包，在文件夹内打开终端（Windows：右键 → "在终端中打开"），依次执行：

```bash
# 初始化 Git 仓库
git init

# 添加所有文件
git add .

# 提交
git commit -m "初始化杏林智诊平台"

# 连接到你的 GitHub 仓库（替换 YOUR_USERNAME 为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/xinlin-zhizhen.git

# 推送代码
git push -u origin main
```

> 如果提示输入用户名和密码，用户名填 GitHub 用户名，密码填 GitHub 的 **Personal Access Token**（在 GitHub Settings → Developer settings → Personal access tokens 中生成）。

---

## 三、第二步：在 Railway 创建项目

### 3.1 新建项目

1. 登录 https://railway.app
2. 点击 **"New Project"**
3. 选择 **"Deploy from GitHub repo"**
4. 授权 Railway 访问你的 GitHub，选择 `xinlin-zhizhen` 仓库
5. 点击 **"Deploy Now"**

Railway 会自动检测到 `railway.json` 配置文件并开始构建（约3-5分钟）。

### 3.2 添加 MySQL 数据库

1. 在项目页面点击 **"+ New"** → **"Database"** → **"Add MySQL"**
2. Railway 会自动创建 MySQL 实例，并将 `DATABASE_URL` 环境变量注入到项目中
3. **无需手动配置**，Railway 自动连接

---

## 四、第三步：配置环境变量

1. 点击你的应用服务（不是数据库）
2. 进入 **"Variables"** 选项卡
3. 点击 **"+ New Variable"**，依次添加以下变量：

| 变量名 | 值 | 说明 |
|--------|-----|------|
| `OPENAI_API_KEY` | `sk-你的DeepSeek Key` | **必填**，AI 功能依赖 |
| `OPENAI_API_BASE` | `https://api.deepseek.com` | **必填**，AI 接口地址 |
| `JWT_SECRET` | 任意一串随机字符（如 `abc123xyz456`） | 用于加密 Cookie |
| `NODE_ENV` | `production` | 生产模式 |

> **获取 DeepSeek Key**：访问 https://platform.deepseek.com/api_keys，注册后点击"创建 API Key"，复制以 `sk-` 开头的字符串。

4. 添加完成后，Railway 会自动重新部署

---

## 五、第四步：初始化数据库

部署成功后，需要执行一次数据库初始化：

1. 在 Railway 项目页面，点击你的应用服务
2. 进入 **"Settings"** → **"Deploy"** 找到 **"Deploy Logs"** 确认部署成功
3. 点击右上角 **"..."** → **"Run Command"**，执行：
   ```
   pnpm db:push
   ```
4. 看到 `Migration completed` 即初始化成功

> **注意**：此步骤只需执行一次。

---

## 六、第五步：获取访问链接

1. 在应用服务页面，点击 **"Settings"** → **"Networking"**
2. 点击 **"Generate Domain"** 生成公开访问链接
3. 格式类似：`https://xinlin-zhizhen-production.up.railway.app`
4. 该链接**永久有效**，与 Manus 账号完全无关

---

## 七、绑定自定义域名（可选）

如果您有自己的域名（如 `xinlin.yourdomain.com`），可以绑定到 Railway：

1. 在 **"Settings"** → **"Networking"** 中点击 **"+ Custom Domain"**
2. 输入您的域名
3. 按提示在域名服务商处添加 CNAME 记录
4. 等待 DNS 生效（通常5-30分钟）

---

## 八、常见问题

### Q1：构建失败，提示找不到模块

**解决**：检查 GitHub 仓库中是否包含 `package.json` 和 `pnpm-lock.yaml` 文件，确保代码完整上传。

---

### Q2：部署成功但 AI 功能报错

**解决**：检查 Railway 环境变量中 `OPENAI_API_KEY` 是否正确填写（注意不要有多余空格），`OPENAI_API_BASE` 是否为 `https://api.deepseek.com`。

---

### Q3：数据库连接失败

**解决**：确认已在 Railway 项目中添加了 MySQL 数据库服务，且 `DATABASE_URL` 环境变量已自动注入（在 Variables 中可看到）。

---

### Q4：如何更新平台代码

每次修改代码后，重新执行：
```bash
git add .
git commit -m "更新说明"
git push
```
Railway 会自动检测到代码变化并重新部署。

---

## 九、费用参考

| 资源 | 免费额度 | 超出费用 |
|------|---------|---------|
| Railway 应用运行 | $5/月（约500小时） | $0.000463/分钟 |
| Railway MySQL | 包含在 $5 额度内 | 按用量计费 |
| DeepSeek API | 注册赠送额度 | 约 ¥0.001/千tokens（极低） |

> 对于个人项目或展示用途，**基本可以免费运行**。

---

## 十、部署完成后的访问地址

部署成功后，您将获得一个类似以下格式的永久链接：

```
https://xinlin-zhizhen-production.up.railway.app
```

该链接：
- **永久有效**，不依赖 Manus 账号
- **全球可访问**，任何人通过链接即可使用
- **自动 HTTPS**，安全加密
- **自动重启**，服务崩溃后自动恢复
