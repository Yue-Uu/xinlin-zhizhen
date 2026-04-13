# 杏林智诊平台 - Windows 详细部署教程

> 本教程专为 Windows 用户编写，每一步都有详细说明，即使没有编程基础也能完成部署。
> 部署完成后，您将获得一个**永久公开的网址**，任何人都可以访问，与 Manus 账号完全无关。

---

## 整体流程预览

整个部署分为 6 个阶段，预计耗时 **20-30 分钟**：

| 阶段 | 内容 | 预计时间 |
|------|------|---------|
| 第一阶段 | 注册账号（GitHub + Railway + DeepSeek） | 10 分钟 |
| 第二阶段 | 安装 Git 工具 | 5 分钟 |
| 第三阶段 | 上传代码到 GitHub | 5 分钟 |
| 第四阶段 | 在 Railway 创建项目并部署 | 5 分钟 |
| 第五阶段 | 配置 AI 接口和数据库 | 3 分钟 |
| 第六阶段 | 获取永久网址 | 1 分钟 |

---

## 第一阶段：注册所需账号

### 1.1 注册 GitHub 账号

GitHub 是全球最大的代码托管平台，我们需要把代码上传到这里，Railway 才能读取并部署。

**操作步骤：**

1. 打开浏览器，访问 **https://github.com**
2. 点击右上角 **"Sign up"**（注册）
3. 填写邮箱、用户名、密码，完成邮箱验证
4. 登录成功后，记住您的**用户名**（后面会用到）

---

### 1.2 注册 Railway 账号

Railway 是我们用来部署平台的云服务器，有免费额度，基本不需要付费。

**操作步骤：**

1. 打开浏览器，访问 **https://railway.app**
2. 点击 **"Login"** → 选择 **"Login with GitHub"**（用 GitHub 账号登录，最简单）
3. 授权后自动登录完成

---

### 1.3 获取 DeepSeek API Key（AI 功能必须）

DeepSeek 是国内的 AI 大模型，注册即有免费额度，用于驱动平台的所有 AI 功能。

**操作步骤：**

1. 打开浏览器，访问 **https://platform.deepseek.com**
2. 点击 **"注册"**，用手机号或邮箱注册
3. 登录后，点击左侧菜单 **"API Keys"**
4. 点击 **"创建 API Key"**，名称随意填写（如"杏林智诊"）
5. 复制生成的 Key，格式为 `sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
6. **务必保存好这个 Key**，关闭弹窗后无法再次查看

---

## 第二阶段：安装 Git 工具

Git 是用来上传代码的工具，必须安装。

**操作步骤：**

1. 打开浏览器，访问 **https://git-scm.com/download/win**
2. 页面会自动开始下载，等待下载完成（文件约 50MB）
3. 双击下载的安装文件（名称类似 `Git-2.xx.x-64-bit.exe`）
4. 安装过程中**全部点击"Next"**，保持默认设置即可
5. 安装完成后，按 `Win + R`，输入 `cmd`，按回车打开命令提示符
6. 输入以下命令验证安装成功：
   ```
   git --version
   ```
   如果显示 `git version 2.xx.x`，说明安装成功

---

## 第三阶段：上传代码到 GitHub

### 3.1 在 GitHub 创建仓库

1. 登录 **https://github.com**
2. 点击页面右上角的 **"+"** 号 → 选择 **"New repository"**
3. 填写以下信息：
   - **Repository name（仓库名）**：填写 `xinlin-zhizhen`
   - **Description（描述）**：可以填"杏林智诊AI医疗平台"或留空
   - **选择 Private**（私有，保护您的代码）
4. **不要勾选**任何初始化选项（README、.gitignore 等）
5. 点击绿色按钮 **"Create repository"**
6. 创建成功后，页面会显示一串命令，**先不要关闭这个页面**

---

### 3.2 生成 GitHub 访问令牌（Personal Access Token）

上传代码时需要用令牌代替密码，这是 GitHub 的安全要求。

1. 点击 GitHub 右上角您的**头像** → **"Settings"**
2. 滚动到最底部，点击左侧菜单 **"Developer settings"**
3. 点击 **"Personal access tokens"** → **"Tokens (classic)"**
4. 点击 **"Generate new token"** → **"Generate new token (classic)"**
5. 填写信息：
   - **Note（备注）**：填 `xinlin-deploy`
   - **Expiration（有效期）**：选择 **"No expiration"**（永不过期）
   - **勾选权限**：勾选 `repo`（第一个大选项，会自动勾选下面所有子项）
6. 滚动到底部，点击 **"Generate token"**
7. 页面会显示一串以 `ghp_` 开头的令牌，**立即复制并保存**，关闭后无法再看到

---

### 3.3 解压部署包并上传代码

1. 找到之前下载的 **`杏林智诊-Railway云部署包.zip`**，右键 → **"解压到当前文件夹"**（或"全部解压"）
2. 解压后会出现一个 `xinlin-railway` 文件夹
3. 打开该文件夹，在**空白处按住 Shift 键，同时右键**，选择 **"在此处打开 PowerShell 窗口"**（或"在终端中打开"）
4. 在打开的黑色窗口中，依次输入以下命令（每行输入后按回车）：

**第1条命令：** 初始化 Git
```
git init
```
看到 `Initialized empty Git repository` 说明成功

**第2条命令：** 设置您的 Git 用户名（替换为您的 GitHub 用户名）
```
git config user.name "你的GitHub用户名"
```

**第3条命令：** 设置您的 Git 邮箱（替换为注册 GitHub 的邮箱）
```
git config user.email "你的邮箱@example.com"
```

**第4条命令：** 添加所有文件
```
git add .
```
（注意最后有个点，不要漏掉）

**第5条命令：** 提交代码
```
git commit -m "初始化杏林智诊平台"
```
看到一串文件列表说明成功

**第6条命令：** 设置主分支名称
```
git branch -M main
```

**第7条命令：** 连接到您的 GitHub 仓库（替换 `YOUR_USERNAME` 为您的 GitHub 用户名）
```
git remote add origin https://github.com/YOUR_USERNAME/xinlin-zhizhen.git
```
例如您的用户名是 `zhangsan`，则输入：
```
git remote add origin https://github.com/zhangsan/xinlin-zhizhen.git
```

**第8条命令：** 上传代码
```
git push -u origin main
```

5. 执行第8条命令时，会弹出登录窗口：
   - **Username（用户名）**：输入您的 GitHub 用户名
   - **Password（密码）**：粘贴刚才保存的 **`ghp_` 开头的令牌**（不是 GitHub 登录密码！）
6. 看到 `Branch 'main' set up to track remote branch 'main'` 说明上传成功
7. 回到 GitHub 网页，刷新仓库页面，能看到文件列表即上传成功

---

## 第四阶段：在 Railway 创建项目

1. 登录 **https://railway.app**
2. 点击 **"New Project"**（新建项目）
3. 选择 **"Deploy from GitHub repo"**（从 GitHub 仓库部署）
4. 如果提示授权，点击 **"Configure GitHub App"** → 选择您的账号 → 选择 `xinlin-zhizhen` 仓库 → 点击 **"Save"**
5. 回到 Railway，选择 `xinlin-zhizhen` 仓库
6. 点击 **"Deploy Now"**
7. Railway 开始自动构建，页面会显示构建日志，等待约 **3-5 分钟**
8. 看到 **"Build Successful"** 或日志最后出现 `Server running on http://localhost:xxxx` 说明构建成功

> **注意**：第一次构建可能会失败（因为还没配置数据库和 AI Key），这是正常的，继续下一步配置即可。

---

## 第五阶段：添加数据库和配置环境变量

### 5.1 添加 MySQL 数据库

1. 在 Railway 项目页面，点击 **"+ New"**
2. 选择 **"Database"** → **"Add MySQL"**
3. Railway 自动创建数据库，稍等片刻
4. 数据库创建成功后，`DATABASE_URL` 环境变量会**自动注入**到您的应用中，无需手动配置

---

### 5.2 配置 AI 接口环境变量

1. 在 Railway 项目页面，点击您的**应用服务**（不是 MySQL 那个）
2. 点击上方选项卡 **"Variables"**（环境变量）
3. 点击 **"+ New Variable"** 或 **"Raw Editor"**，添加以下 4 个变量：

**变量一：AI 接口 Key**
- Name（名称）：`OPENAI_API_KEY`
- Value（值）：粘贴您的 DeepSeek Key（`sk-` 开头那串）

**变量二：AI 接口地址**
- Name（名称）：`OPENAI_API_BASE`
- Value（值）：`https://api.deepseek.com`

**变量三：加密密钥**
- Name（名称）：`JWT_SECRET`
- Value（值）：随意输入一串字母数字（如 `xinlin2024secretkey`）

**变量四：运行模式**
- Name（名称）：`NODE_ENV`
- Value（值）：`production`

4. 每添加一个变量后点击 **"Add"** 保存
5. 全部添加完成后，Railway 会**自动重新部署**，等待约 2-3 分钟

---

### 5.3 初始化数据库表结构

部署成功后，需要执行一次数据库初始化命令：

1. 在应用服务页面，点击右上角 **"..."** 三个点
2. 选择 **"Run Command"**（运行命令）
3. 在弹出的输入框中输入：
   ```
   pnpm db:push
   ```
4. 点击 **"Run"** 执行
5. 看到 `Migration completed` 或 `No migrations needed` 说明成功

> 此步骤只需执行**一次**，以后更新代码不需要重复执行。

---

## 第六阶段：获取永久网址

1. 在应用服务页面，点击 **"Settings"**（设置）
2. 找到 **"Networking"**（网络）部分
3. 点击 **"Generate Domain"**（生成域名）
4. Railway 会生成一个类似以下格式的永久网址：
   ```
   https://xinlin-zhizhen-production.up.railway.app
   ```
5. 点击该网址，即可在浏览器中打开您的平台

**恭喜！** 您的杏林智诊平台已成功部署到云端，该网址**永久有效**，任何人都可以访问。

---

## 常见问题解答

### 问题一：执行 `git push` 时提示"Authentication failed"

**原因**：密码输入错误，或输入的是 GitHub 登录密码而不是令牌。

**解决**：
1. 确认粘贴的是 `ghp_` 开头的 Personal Access Token，不是登录密码
2. 如果令牌已过期，重新生成一个新令牌（参考第3.2步）
3. 执行以下命令清除缓存后重试：
   ```
   git credential reject
   ```

---

### 问题二：Railway 构建失败，提示找不到某个文件

**原因**：代码上传不完整。

**解决**：
1. 检查 GitHub 仓库中是否有 `package.json`、`server/` 文件夹、`client/` 文件夹
2. 如果缺少文件，重新在解压的文件夹中执行 `git add .` 和 `git push`

---

### 问题三：平台能打开但 AI 问诊没有回复

**原因**：`OPENAI_API_KEY` 配置错误或 DeepSeek 账号余额不足。

**解决**：
1. 检查 Railway Variables 中 `OPENAI_API_KEY` 的值是否正确（注意不要有多余空格）
2. 登录 DeepSeek 平台检查账号余额

---

### 问题四：打开网址显示"Application Error"

**原因**：数据库未初始化。

**解决**：按照第5.3步执行 `pnpm db:push` 命令初始化数据库。

---

### 问题五：PowerShell 中无法执行命令，提示"无法加载文件"

**解决**：以管理员身份运行 PowerShell，或改用**命令提示符（CMD）**：
1. 按 `Win + R`，输入 `cmd`，按回车
2. 用 `cd` 命令进入解压的文件夹，例如：
   ```
   cd C:\Users\你的用户名\Downloads\xinlin-railway
   ```
3. 然后重新执行 git 命令

---

## 后续维护

### 如何更新平台内容

每次修改代码后，在文件夹中打开终端，执行：
```
git add .
git commit -m "更新说明"
git push
```
Railway 会自动检测到代码变化并重新部署，约 3 分钟后生效。

### 如何查看运行日志

在 Railway 应用服务页面，点击 **"Deployments"** → 点击最新的部署记录 → 查看 **"Deploy Logs"**。

### 费用说明

Railway 每月赠送 **$5 免费额度**，本平台每月运行费用约 **$2-3**，基本免费。DeepSeek API 费用极低，每千次问诊约 **¥0.1**，日常使用几乎可以忽略不计。
