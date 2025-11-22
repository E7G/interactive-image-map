# Interactive Image Map - WordPress插件

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![WordPress Version](https://img.shields.io/badge/WordPress-5.0%2B-blue.svg)](https://wordpress.org/)
[![PHP Version](https://img.shields.io/badge/PHP-7.4%2B-blue.svg)](https://www.php.net/)

一个功能强大的WordPress插件，允许您创建可交互的图片，通过绘制多种形状的区域来指定点击后跳转的文章，支持shortcode嵌入，完美适配各种设备。

> 目前仅实现了跳转功能，其他功能可自行fork实现，欢迎pr贡献代码。

## 功能特点

### 🎨 多种形状支持
- **多边形 (Polygon)**: 适用于不规则区域，如地图上的国家、省份等
- **折线 (Polyline)**: 适用于路径、路线等线性区域
- **圆形 (Circle)**: 适用于圆形区域，如影响范围、服务区域等
- **矩形 (Rectangle)**: 适用于矩形区域，如建筑物、区域框选等

### 🖱️ 交互功能
- 点击区域后以弹窗形式或直接跳转显示文章内容
- 鼠标悬停高亮显示
- 响应式设计，适配各种设备
- 支持触摸操作，完美兼容移动设备

### 📝 内容管理
- 将区域与WordPress文章关联
- 支持创建专门的交互式图片文章类型
- 形状编辑和删除功能
- 可自定义区域样式

### 🛠️ 开发者友好
- 通过shortcode轻松嵌入到任何页面或文章中
- 管理界面显示shortcode，一键复制
- 管理界面内置预览功能，实时查看交互效果
- 支持自定义CSS样式
- 完整的文档和示例

## 安装方法

### 方式一：从WordPress目录安装
1. 在WordPress管理后台，转到"插件" > "安装插件"
2. 搜索"Interactive Image Map"
3. 点击"安装"，然后"激活"

### 方式二：手动安装
1. 下载最新版本的插件文件
2. 将插件文件夹上传到 `/wp-content/plugins/` 目录
3. 在WordPress管理后台激活插件

## 使用方法

### 创建交互式图片

1. 在WordPress管理后台，点击"交互式图片" > "添加新图片"
2. 输入标题并设置特色图片
3. 在"交互式区域"部分，点击"添加区域"按钮
4. 从工具栏选择要绘制的形状类型（多边形、折线、圆形或矩形）
5. 在图片上绘制形状：
   - **多边形**: 点击至少3个点来创建多边形区域
   - **折线**: 点击多个点创建路径
   - **圆形**: 点击并拖动创建圆形
   - **矩形**: 点击并拖动创建矩形
6. 右键点击或点击"完成绘制"按钮完成区域创建
7. 为区域命名并选择关联的文章
8. 点击"保存区域"按钮
9. 可以创建多个区域，重复上述步骤

### 使用Shortcode

创建交互式图片后，可以使用以下shortcode将其嵌入到任何页面或文章中：

```php
[interactive_image id="图片ID" width="100%" height="auto"]
```

参数说明：
- `id`：必填，图片媒体库中的ID
- `width`：可选，容器宽度，默认为100%
- `height`：可选，容器高度，默认为auto

### 创建交互式图片文章

您也可以创建一个专门的交互式图片文章：

1. 在WordPress后台，点击"交互式图片" -> "添加新项"
2. 设置标题
3. 设置特色图片（这将是您的交互式图片）
4. 在"交互区域设置"中，点击图片上的不同区域，创建可点击的区域
5. 为每个区域关联相应的文章
6. 发布文章

发布后，您可以直接访问这篇文章，它将显示为交互式图片。

### 获取图片ID

1. 在WordPress管理后台，进入"媒体" > "库"
2. 点击要使用的图片
3. 在图片详情页面，URL中会包含图片ID，或者查看附件ID字段

### 管理界面功能

#### Shortcode显示与复制

在交互式图片编辑页面的顶部，现在会显示：

1. **Shortcode使用方法**区域，包含：
   - 基础shortcode代码
   - 带尺寸参数的shortcode示例
   - "复制Shortcode"按钮，一键复制到剪贴板

2. **预览功能**区域，包含：
   - "预览交互式图片"按钮
   - 在模态框中显示完整的交互效果
   - 支持测试区域点击和弹窗显示

这些功能使您可以更轻松地：
- 快速获取并复制shortcode
- 在发布前预览交互效果
- 测试所有区域是否正常工作

## 自定义样式

插件提供了基本的CSS样式，您可以通过添加自定义CSS来调整外观：

```css
/* 调整区域悬停效果 */
.iim-zone:hover {
    fill: rgba(0, 123, 255, 0.6);
}

/* 调整弹窗宽度 */
.iim-popup-content {
    max-width: 900px;
}

/* 调整图片边框和阴影 */
.iim-image {
    border: 2px solid #007bff;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}
```

## 技术实现

### 前端实现

插件使用Leaflet.js库实现交互式地图功能，支持多种形状的绘制和显示：

- **多边形**: 使用`L.polygon()`方法创建
- **折线**: 使用`L.polyline()`方法创建
- **圆形**: 使用`L.circle()`方法创建
- **矩形**: 使用`L.rectangle()`方法创建

### 数据库结构

插件使用自定义数据库表存储区域数据：

```sql
CREATE TABLE wp_iim_zones (
    id int(11) NOT NULL AUTO_INCREMENT,
    image_id int(11) NOT NULL,
    zone_name varchar(255) NOT NULL,
    coordinates text NOT NULL,
    shape_type varchar(20) NOT NULL DEFAULT 'polygon',
    post_id int(11) NOT NULL DEFAULT '0',
    created_at datetime DEFAULT CURRENT_TIMESTAMP,
    updated_at datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY image_id (image_id)
);
```

### 坐标系统

插件使用标准图像坐标系统，左上角为原点(0,0)，向右为X轴正方向，向下为Y轴正方向。

## 常见问题

### Q: 为什么我的区域不显示？
A: 请确保您已经设置了特色图片，并且已经创建了至少一个区域。

### Q: 为什么点击区域没有反应？
A: 请确保您已经为区域关联了文章。在区域编辑器中，选择一个已发布的文章。

### Q: 为什么shortcode不显示？
A: 请检查以下几点：
1. 图片ID是否正确
2. 图片是否存在
3. 是否已为图片创建了交互区域
4. 查看浏览器控制台是否有错误信息

### Q: 如何调整弹窗大小？
A: 可以通过自定义CSS调整`.iim-popup-content`的`max-width`属性。

### Q: 插件是否支持移动设备？
A: 是的，插件具有响应式设计，可以在各种设备上正常工作。

### Q: 为什么无法绘制区域？
A: 请检查以下几点：
1. 确保您在WordPress管理后台
2. 确保已设置特色图片
3. 检查浏览器控制台是否有JavaScript错误
4. 尝试刷新页面并重新开始

### Q: 预览功能无法工作？
A: 请检查以下几点：
1. 确保已设置特色图片并创建了至少一个交互区域
2. 检查浏览器控制台是否有JavaScript错误
3. 尝试刷新页面并重试

### Q: 复制Shortcode失败？
A: 请尝试以下方法：
1. 某些浏览器可能限制剪贴板访问
2. 可以手动选择并复制shortcode文本
3. 尝试使用不同的浏览器

### Q: 支持哪些WordPress版本？
A: 插件支持WordPress 5.0及以上版本，推荐使用最新版本。

### Q: 支持哪些PHP版本？
A: 插件需要PHP 7.4或更高版本。

## 开发与贡献

### 开发环境设置

1. 克隆仓库：`git clone https://github.com/E7G/interactive-image-map.git`
2. 设置WordPress本地环境（推荐使用Local、XAMPP或Docker）
3. 将插件文件复制到WordPress的`/wp-content/plugins/`目录
4. 在WordPress管理后台激活插件进行开发测试

### 贡献指南

我们欢迎任何形式的贡献！请遵循以下步骤：

1. Fork 本仓库
2. 创建您的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交您的更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开一个Pull Request

### 代码规范

- 遵循WordPress编码标准
- 使用ES6+语法编写JavaScript
- 使用标准CSS编写样式
- 添加适当的注释和文档

## 更新日志

### 版本 1.1.0 (计划中)
- [ ] 添加更多形状类型（椭圆、多星形等）
- [ ] 支持形状样式自定义（颜色、透明度等）
- [ ] 添加形状动画效果
- [ ] 支持形状导入/导出功能

### 版本 1.0.1
- **新增**：管理界面显示shortcode，一键复制功能
- **新增**：管理界面内置预览功能，实时查看交互效果
- **改进**：预览中支持完整的区域交互测试
- **修复**：Canvas ID冲突问题
- **修复**：坐标计算错误，确保区域精确匹配

### 版本 1.0.0
- 初始版本发布
- 支持在图片上绘制多边形区域
- 支持将区域与文章关联
- 支持弹窗显示文章内容
- 支持shortcode嵌入
- 修复了Canvas元素ID不匹配问题
- 修复了坐标计算错误问题
- 添加了交互式图片文章类型支持
- 改进了前端脚本和样式加载逻辑
- 添加了调试日志以便故障排除

## 许可证

本项目采用MIT许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 联系方式

- 项目主页：https://github.com/E7G/interactive-image-map
- 问题反馈：https://github.com/E7G/interactive-image-map/issues

## 致谢

- [Leaflet.js](https://leafletjs.com/) - 开源交互式地图库
- [Leaflet.Draw](https://github.com/Leaflet/Leaflet.draw) - 绘制插件
- [WordPress](https://wordpress.org/) - 内容管理系统

---

⭐ 如果这个项目对您有帮助，请给我们一个星标！