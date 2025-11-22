/**
 * 交互式图片脚本
 * 处理图片点击事件，根据点击位置判断是否在区域内，并执行相应操作
 */
jQuery(document).ready(function($) {
    $('.iim-image').on('click', function(e) {
        var $img = $(this);
        var zones = $img.data('zones');
        
        // 如果没有区域数据，显示提示
        if (!zones || zones.length === 0) {
            alert($img.data('no-zones-message'));
            return;
        }
        
        // 获取点击位置相对于图片的坐标
        var imgOffset = $img.offset();
        var clickX = e.pageX - imgOffset.left;
        var clickY = e.pageY - imgOffset.top;
        
        // 获取图片的实际显示尺寸
        var displayWidth = $img.width();
        var displayHeight = $img.height();
        
        // 获取图片的原始尺寸
        var originalWidth = $img.attr('width');
        var originalHeight = $img.attr('height');
        
        // 计算缩放比例
        var scaleX = originalWidth / displayWidth;
        var scaleY = originalHeight / displayHeight;
        
        // 将点击位置转换为原始图片坐标
        var originalX = clickX * scaleX;
        var originalY = clickY * scaleY;
        
        // 翻转Y轴坐标，因为图像坐标系统通常从上到下，而我们可能需要从下到上
        // 如果点击区域不准确，可以尝试注释掉下面这行代码
        originalY = originalHeight - originalY;
        
        // 检查点击位置是否在任何区域内
        var clickedZone = null;
        for (var i = 0; i < zones.length; i++) {
            var zone = zones[i];
            if (isPointInPolygon(originalX, originalY, zone.coordinates)) {
                clickedZone = zone;
                break;
            }
        }
        
        // 如果点击在区域内
        if (clickedZone) {
            if (clickedZone.post_url) {
                // 打开文章链接
                window.open(clickedZone.post_url, '_blank');
            } else {
                // 显示未关联文章的提示
                alert($img.data('no-link-message'));
            }
        }
    });
    
    /**
     * 判断点是否在多边形内
     * @param {number} x 点的X坐标
     * @param {number} y 点的Y坐标
     * @param {string} coordinates 多边形坐标，格式为 "x1,y1,x2,y2,..."
     * @return {boolean} 是否在多边形内
     */
    function isPointInPolygon(x, y, coordinates) {
        if (!coordinates) return false;
        
        // 解析坐标字符串
        var coords = coordinates.split(',').map(Number);
        if (coords.length < 6 || coords.length % 2 !== 0) return false; // 至少需要3个点
        
        var points = [];
        for (var i = 0; i < coords.length; i += 2) {
            points.push({x: coords[i], y: coords[i + 1]});
        }
        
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
});