# 交互式图片插件 - 直接点击事件实现

## 实现方式

本插件现在使用HTML原生的`img`标签和JavaScript点击事件来实现交互式图片功能，不再使用div包装和map标签。

## 功能特点

1. **简单轻量**：不再依赖复杂的JavaScript库，使用原生HTML和JavaScript实现
2. **直接点击**：直接在图片上点击，根据点击位置判断是否在区域内
3. **点击跳转**：点击图片上的区域可以跳转到关联的文章
4. **响应式设计**：图片自动适应容器宽度
5. **无缩放功能**：简化了用户交互，只保留基本的点击功能
6. **无div包装**：直接使用img标签，没有额外的div容器

## 使用方法

在WordPress文章或页面中使用以下短代码：

```
[interactive_image id="图片ID"]
```

其中`图片ID`是WordPress媒体库中图片的ID。

## 技术实现

### 1. HTML结构

```html
<img src="图片URL" class="iim-image" 
     data-zones='[{"coordinates":"x1,y1,x2,y2,...", "post_url":"文章链接"}]'
     data-no-zones-message="此图片尚未定义交互区域"
     data-no-link-message="此区域未关联文章" />
```

### 2. 点击事件处理

1. 获取点击位置相对于图片的坐标
2. 将点击位置转换为原始图片坐标
3. 使用射线法判断点击位置是否在多边形区域内
4. 如果在区域内，执行相应操作（跳转或显示提示）

### 3. 区域点击行为

- 如果区域关联了文章，点击会在新窗口打开文章
- 如果区域未关联文章，点击会显示提示信息
- 如果点击位置不在任何区域内，不执行任何操作

### 4. 样式

- 图片带有边框和阴影效果
- 鼠标悬停时阴影加深
- 鼠标指针显示为pointer，表示可点击
- 图片占满容器宽度，高度自动调整

## 文件结构

- `includes/class-iim-shortcode.php` - 短代码处理类
- `assets/css/public-leaflet.css` - 前端样式
- `assets/js/public-leaflet.js` - 前端JavaScript交互逻辑
- `test-direct-click.html` - 测试页面（仅用于开发）

## 与旧版本的区别

1. **移除了div包装**：不再使用.iim-container和.iim-image-wrapper包装图片
2. **移除了map标签**：不再使用HTML的map和area标签
3. **使用JavaScript点击事件**：通过JavaScript处理图片点击，判断点击位置
4. **简化了HTML结构**：只使用一个img标签，通过data属性存储区域数据
5. **直接跳转**：点击区域直接跳转到文章，不再显示弹窗

## 测试

可以打开`test-direct-click.html`文件在浏览器中测试基本功能。测试页面包含两个区域：
- 左侧区域（100,100 到 200,200）：关联了文章链接，点击会跳转
- 右侧区域（300,150 到 400,250）：未关联文章，点击会显示提示

## 技术细节

### 坐标转换

由于图片在页面上可能会缩放显示，需要将点击位置从显示坐标转换为原始图片坐标：

```javascript
// 计算缩放比例
var scaleX = originalWidth / displayWidth;
var scaleY = originalHeight / displayHeight;

// 将点击位置转换为原始图片坐标
var originalX = clickX * scaleX;
var originalY = clickY * scaleY;
```

### 点在多边形内判断

使用射线法（Ray Casting Algorithm）判断点是否在多边形内：

```javascript
function isPointInPolygon(x, y, coordinates) {
    // 解析坐标字符串
    var coords = coordinates.split(',').map(Number);
    
    // 使用射线法判断点是否在多边形内
    var inside = false;
    for (var i = 0, j = points.length - 1; i < points.length; j = i++) {
        var xi = points[i].x, yi = points[i].y;
        var xj = points[j].x, yj = points[j].y;
        
        var intersect = ((yi > y) != (yj > y))
            && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        if (intersect) inside = !inside;
    }
    
    return inside;
}
```