# 贡献指南

感谢您对Interactive Image Map WordPress插件的关注！我们欢迎任何形式的贡献，包括但不限于：

- 报告Bug
- 提出新功能建议
- 提交代码改进
- 改进文档
- 分享使用案例和经验

## 开发环境设置

### 前置要求

- WordPress 5.0 或更高版本
- PHP 7.4 或更高版本
- MySQL 5.6 或更高版本
- Git

### 本地开发环境设置

1. **克隆仓库**
   ```bash
   git clone https://github.com/E7G/interactive-image-map.git
   cd interactive-image-map
   ```

2. **设置WordPress本地环境**
   - 使用Docker、Local by Flywheel或其他本地WordPress开发环境
   - 将插件目录符号链接到WordPress的插件目录
   - 在WordPress管理后台激活插件

## 代码规范

### PHP代码规范

- 遵循[WordPress编码标准](https://developer.wordpress.org/coding-standards/wordpress-coding-standards/php/)
- 使用适当的钩子和过滤器
- 所有函数和类必须有文档注释
- 使用WordPress安全最佳实践（数据验证、转义和权限检查）

### JavaScript代码规范

- 使用ES6+语法
- 遵循[Airbnb JavaScript Style Guide](https://github.com/airbnb/javascript)
- 使用JSDoc注释
- 避免全局变量污染
- 使用模块化结构

### CSS代码规范

- 使用BEM命名约定
- 保持选择器简单和高效
- 使用CSS变量定义主题颜色和尺寸

## 提交流程

### 1. 创建Issue

在开始编写代码之前，请先创建一个Issue描述您要解决的问题或要添加的功能。这有助于我们讨论和确认实现方案。

### 2. Fork仓库

点击GitHub页面右上角的"Fork"按钮，将仓库Fork到您的账户下。

### 3. 创建分支

```bash
git checkout -b feature/your-feature-name
# 或
git checkout -b fix/your-bug-fix
```

### 4. 进行开发

- 编写代码实现功能或修复问题
- 添加适当的测试
- 更新相关文档
- 确保代码符合项目规范

### 5. 提交代码

```bash
git add .
git commit -m "feat: 添加新功能描述"
# 或
git commit -m "fix: 修复问题描述"
```

提交消息请遵循[Conventional Commits](https://www.conventionalcommits.org/)规范：
- `feat:` 新功能
- `fix:` Bug修复
- `docs:` 文档更新
- `style:` 代码格式化（不影响功能）
- `refactor:` 代码重构
- `test:` 添加或修改测试
- `chore:` 构建过程或辅助工具的变动

### 6. 推送到您的Fork

```bash
git push origin feature/your-feature-name
```

### 7. 创建Pull Request

1. 访问您Fork的GitHub页面
2. 点击"New pull request"按钮
3. 确保分支选择正确
4. 填写PR描述，说明您的更改内容和原因
5. 提交Pull Request

## 测试指南

### 单元测试

目前项目使用WordPress的测试框架进行单元测试。请参考WordPress官方文档设置测试环境。

### 集成测试

1. 在WordPress环境中测试插件功能
2. 测试各种形状的创建和交互
3. 测试shortcode在不同页面中的表现
4. 测试响应式设计在不同设备上的表现

### 浏览器兼容性测试

确保插件在以下浏览器中正常工作：
- Chrome (最新版本)
- Firefox (最新版本)
- Safari (最新版本)
- Edge (最新版本)
- iOS Safari (最新版本)
- Chrome Mobile (最新版本)

## 报告Bug

如果您发现了Bug，请在GitHub上创建一个Issue，并包含以下信息：

1. **Bug描述**：清晰简洁地描述问题
2. **重现步骤**：详细说明如何重现问题
3. **期望行为**：描述您期望发生的情况
4. **实际行为**：描述实际发生的情况
5. **环境信息**：
   - WordPress版本
   - PHP版本
   - 浏览器及版本
   - 插件版本
   - 使用的主题
6. **截图或视频**：如果可能，提供截图或视频帮助说明问题
7. **错误日志**：如果有错误信息，请提供相关日志

## 功能请求

如果您有新功能的想法，请在GitHub上创建一个Issue，并包含以下信息：

1. **功能描述**：清晰描述您希望添加的功能
2. **使用场景**：说明这个功能的使用场景和价值
3. **实现建议**：如果您有实现思路，请分享
4. **替代方案**：是否考虑过其他解决方案

## 发布流程

1. 更新版本号（在主插件文件`interactive-image-map.php`中更新`IIM_VERSION`常量）
2. 更新CHANGELOG.md
3. 创建Git标签
4. 发布到WordPress.org插件目录（如适用）

## 社区准则

- 尊重所有参与者，保持友好和专业
- 接受建设性的批评和反馈
- 专注于对社区最有利的事情
- 对不同观点和经历表示同理心

## 获取帮助

如果您在贡献过程中遇到任何问题，可以通过以下方式获取帮助：

1. 在GitHub上创建Issue
2. 在相关讨论中提问
3. 查看现有文档和代码注释

再次感谢您的贡献！您的参与使这个项目变得更好。