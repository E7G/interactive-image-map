jQuery(document).ready(function($) {
    // 全局变量
    var currentZoneId = null;
    var isDrawing = false;
    var points = [];
    var zones = [];
    var canvas = null;
    var ctx = null;
    var imageWidth = 0;
    var imageHeight = 0;
    
    // 初始化
    function init() {
        console.log('初始化开始');
        
        // 初始化Canvas
        canvas = document.getElementById('iim-image-canvas');
        if (canvas) {
            ctx = canvas.getContext('2d');
            console.log('Canvas和上下文已初始化');
        } else {
            console.log('Canvas元素未找到');
        }
        
        // 如果已有图片，加载区域
        if (iim_data.image_id) {
            console.log('加载区域, 图片ID:', iim_data.image_id);
            loadZones();
        }
        
        setupEventHandlers();
        setupFeaturedImageWatcher();
        
        // 图片加载后设置Canvas尺寸
        $('#iim-source-image').on('load', function() {
            console.log('图片加载完成');
            setupCanvas();
        });
        
        // 初始设置Canvas
        setupCanvas();
        
        console.log('初始化完成');
    }
    
    // 调用初始化函数
    init();
    
    // 设置Canvas
    function setupCanvas() {
        if (!canvas) {
            console.log('Canvas元素未找到');
            return;
        }
        
        var $image = $('#iim-source-image');
        if ($image.length === 0) {
            console.log('图片元素未找到');
            return;
        }
        
        imageWidth = $image.width();
        imageHeight = $image.height();
        
        console.log('图片尺寸:', imageWidth, 'x', imageHeight);
        
        // 设置Canvas尺寸与图片相同
        canvas.width = imageWidth;
        canvas.height = imageHeight;
        
        console.log('Canvas尺寸已设置:', canvas.width, 'x', canvas.height);
        
        // 重新绘制区域
        redrawCanvas();
    }
    
    // 重绘Canvas
    function redrawCanvas() {
        if (!ctx || !canvas) return;
        
        // 清除Canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制所有已保存的区域
        zones.forEach(function(zone) {
            drawZone(zone.coordinates, 'rgba(255, 0, 0, 0.3)', 'red');
        });
        
        // 如果正在绘制，绘制当前区域
        if (isDrawing && points.length > 0) {
            drawCurrentPolygon();
        }
    }
    
    // 绘制区域
    function drawZone(coordinates, fillColor, strokeColor) {
        if (!ctx) return;
        
        var pointsArray = coordinates.split(',').map(function(coord, index) {
            if (index % 2 === 0) {
                return parseInt(coord);
            } else {
                return parseInt(coord);
            }
        });
        
        if (pointsArray.length < 6) return; // 至少需要3个点
        
        ctx.beginPath();
        ctx.moveTo(pointsArray[0], pointsArray[1]);
        
        for (var i = 2; i < pointsArray.length; i += 2) {
            ctx.lineTo(pointsArray[i], pointsArray[i + 1]);
        }
        
        ctx.closePath();
        ctx.fillStyle = fillColor;
        ctx.fill();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    
    // 绘制当前多边形
    function drawCurrentPolygon() {
        if (!ctx || points.length < 1) {
            console.log('无法绘制多边形: ctx不存在或点数不足');
            return;
        }
        
        console.log('绘制当前多边形, 点数:', points.length);
        
        // 如果只有一个点，只绘制该点
        if (points.length === 1) {
            ctx.beginPath();
            ctx.arc(points[0].x, points[0].y, 5, 0, 2 * Math.PI);
            ctx.fillStyle = 'green';
            ctx.fill();
            return;
        }
        
        // 绘制线条
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        
        for (var i = 1; i < points.length; i++) {
            ctx.lineTo(points[i].x, points[i].y);
        }
        
        // 如果有至少2个点，闭合路径
        if (points.length >= 2) {
            ctx.closePath();
        }
        
        ctx.strokeStyle = 'green';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 绘制点
        points.forEach(function(point, index) {
            ctx.beginPath();
            ctx.arc(point.x, point.y, 5, 0, 2 * Math.PI);
            ctx.fillStyle = 'green';
            ctx.fill();
            
            // 为第一个点添加特殊标记
            if (index === 0) {
                ctx.beginPath();
                ctx.arc(point.x, point.y, 8, 0, 2 * Math.PI);
                ctx.strokeStyle = 'red';
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        });
    }
    
    // 设置事件处理器
    function setupEventHandlers() {
        // 添加区域按钮
        $('#iim-add-zone').click(function() {
            if (!isDrawing) {
                startDrawingMode();
            } else {
                if (points.length >= 1) {
                    finishDrawing();
                } else {
                    alert('至少需要1个点才能创建区域');
                }
            }
        });
        
        // 取消绘制按钮
        $('#iim-cancel-drawing').click(function() {
            if (isDrawing) {
                cancelDrawing();
            }
        });
        
        // 清除所有按钮
        $('#iim-clear-all').click(function() {
            if (confirm('确定要清除所有区域吗？')) {
                clearAllZones();
            }
        });
        
        // 保存区域按钮
        $('#iim-save-zone').click(function() {
            saveCurrentZone();
        });
        
        // 取消编辑按钮
        $('#iim-cancel-edit').click(function() {
            cancelEditing();
        });
        
        // 删除区域按钮
        $('#iim-delete-zone').click(function() {
            if (confirm('确定要删除这个区域吗？')) {
                deleteCurrentZone();
            }
        });
        
        // 设置特色图片按钮
        $('#iim-set-featured-image').click(function() {
            // 打开WordPress媒体选择器
            if (typeof wp !== 'undefined' && wp.media) {
                var mediaUploader = wp.media({
                    title: '选择特色图片',
                    button: {
                        text: '选择图片'
                    },
                    multiple: false
                });
                
                mediaUploader.on('select', function() {
                    var attachment = mediaUploader.state().get('selection').first().toJSON();
                    setFeaturedImage(attachment.id);
                });
                
                mediaUploader.open();
            } else {
                // 如果媒体库未加载，尝试点击WordPress默认的特色图片按钮
                $('#set-post-thumbnail').click();
            }
        });
        
        // Canvas点击事件（用于绘制区域）
        $(document).on('click', '#iim-image-canvas', function(e) {
            console.log('Canvas点击事件触发, isDrawing:', isDrawing);
            if (!isDrawing) return;
            
            // 获取Canvas相对于页面的位置
            var canvasOffset = $(this).offset();
            var x = e.pageX - canvasOffset.left;
            var y = e.pageY - canvasOffset.top;
            
            console.log('点击坐标:', x, y);
            
            // 确保坐标在Canvas范围内
            x = Math.max(0, Math.min(x, canvas.width));
            y = Math.max(0, Math.min(y, canvas.height));
            
            // 检查是否点击了第一个点附近（用于取消第一个点）
            if (points.length > 0) {
                var firstPoint = points[0];
                var distance = Math.sqrt(Math.pow(x - firstPoint.x, 2) + Math.pow(y - firstPoint.y, 2));
                
                // 如果点击位置距离第一个点小于10像素，则取消第一个点
                if (distance < 10) {
                    points.shift(); // 移除第一个点
                    redrawCanvas();
                    return;
                }
            }
            
            points.push({
                x: Math.round(x),
                y: Math.round(y)
            });
            
            console.log('已添加点:', points[points.length - 1]);
            console.log('总点数:', points.length);
            
            redrawCanvas();
        });
        
        // Canvas右键点击事件（完成绘制）
        $(document).on('contextmenu', '#iim-image-canvas', function(e) {
            e.preventDefault();
            if (isDrawing && points.length >= 1) {
                finishDrawing();
            }
            return false;
        });
        
        // 区域编辑器标题栏点击事件
        $(document).on('click', '#iim-zone-editor-toggle', function() {
            var $content = $('.iim-zone-editor-content');
            var $header = $(this);
            
            if ($content.is(':visible')) {
                $content.slideUp();
                $header.addClass('collapsed');
            } else {
                $content.slideDown();
                $header.removeClass('collapsed');
            }
        });
        
        // 区域点击事件
        $(document).on('click', '.iim-zone-item', function() {
            var zoneId = $(this).data('zone-id');
            
            // 检查是否是同一个区域
            if (currentZoneId == zoneId && $('#iim-zone-editor').is(':visible')) {
                // 如果是同一个区域且编辑器已显示，则隐藏编辑器
                $('#iim-zone-editor').hide();
                currentZoneId = null;
                redrawCanvas();
            } else {
                // 否则编辑该区域
                editZone(zoneId);
            }
        });
        
        // 复制Shortcode按钮
        $('#iim-copy-shortcode').click(function() {
            var shortcode = $(this).data('shortcode');
            
            // 创建临时文本区域
            var tempTextarea = $('<textarea>');
            $('body').append(tempTextarea);
            tempTextarea.val(shortcode).select();
            
            try {
                // 尝试复制到剪贴板
                document.execCommand('copy');
                tempTextarea.remove();
                
                // 显示成功消息
                $(this).text('已复制!');
                setTimeout(() => {
                    $(this).text('复制Shortcode');
                }, 2000);
            } catch (err) {
                tempTextarea.remove();
                alert('复制失败，请手动复制: ' + shortcode);
            }
        });
        

        

    }
    
    // 设置特色图片监听器
    function setupFeaturedImageWatcher() {
        // 监听WordPress特色图片设置
        $(document).on('click', '#set-post-thumbnail', function() {
            // 当点击设置特色图片时，设置一个定时器检查图片是否已设置
            var checkInterval = setInterval(function() {
                var thumbnailId = $('#postimagediv #_thumbnail_id').val();
                if (thumbnailId && thumbnailId !== '-1') {
                    clearInterval(checkInterval);
                    // 图片已设置，更新界面
                    updateImageInterface(thumbnailId);
                }
            }, 500);
            
            // 10秒后停止检查，防止无限循环
            setTimeout(function() {
                clearInterval(checkInterval);
            }, 10000);
        });
        
        // 监听删除特色图片
        $(document).on('click', '#remove-post-thumbnail', function() {
            // 图片已删除，更新界面
            updateImageInterface(0);
        });
    }
    
    // 更新图片界面
    function updateImageInterface(imageId) {
        if (imageId) {
            // 获取图片信息
            $.ajax({
                url: iim_ajax.ajax_url,
                type: 'POST',
                data: {
                    action: 'iim_get_attachment_info',
                    attachment_id: imageId,
                    nonce: iim_ajax.nonce
                },
                success: function(response) {
                    if (response.success) {
                        // 更新图片
                        $('#iim-source-image').attr({
                            'src': response.data.url,
                            'width': response.data.width,
                            'height': response.data.height
                        });
                        
                        // 显示编辑界面，隐藏提示信息
                        $('#iim-image-editor').show();
                        $('#iim-zones-manager').show();
                        $('#iim-no-image-message').hide();
                        
                        // 更新全局变量
                        iim_data.image_id = imageId;
                        
                        // 设置Canvas并加载区域
                        setTimeout(function() {
                            setupCanvas();
                            loadZones();
                        }, 100);
                    }
                }
            });
        } else {
            // 隐藏编辑界面，显示提示信息
            $('#iim-image-editor').hide();
            $('#iim-zones-manager').hide();
            $('#iim-no-image-message').show();
            
            // 清空区域
            $('#iim-zones-list').empty();
            $('#iim-zones-map').empty();
            
            // 清空Canvas
            if (ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
            
            // 更新全局变量
            iim_data.image_id = 0;
        }
    }
    
    // 设置特色图片
    function setFeaturedImage(imageId) {
        // 使用WordPress AJAX设置特色图片
        $.ajax({
            url: ajaxurl,
            type: 'POST',
            data: {
                action: 'set_post_thumbnail',
                post_id: iim_data.post_id,
                thumbnail_id: imageId,
                _ajax_nonce: $('#_wpnonce').val()
            },
            success: function(response) {
                if (response.success) {
                    // 更新WordPress特色图片显示
                    $('#postimagediv .inside').html(response.data);
                    
                    // 更新我们的界面
                    updateImageInterface(imageId);
                }
            }
        });
    }
    
    // 加载所有区域
    function loadZones() {
        $.ajax({
            url: iim_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'iim_get_zones',
                image_id: iim_data.image_id,
                nonce: iim_ajax.nonce
            },
            success: function(response) {
                if (response.success) {
                    zones = response.data;
                    renderZones();
                    renderZonesList();
                    redrawCanvas();
                }
            }
        });
    }
    
    // 渲染区域到图像映射
    function renderZones() {
        var map = $('#iim-zones-map');
        
        // 清除现有区域
        map.empty();
        
        // 添加所有区域
        zones.forEach(function(zone) {
            var area = $('<area>')
                .attr({
                    'shape': 'poly',
                    'coords': zone.coordinates,
                    'data-zone-id': zone.id,
                    'data-zone-name': zone.zone_name,
                    'data-post-id': zone.post_id,
                    'href': 'javascript:void(0);',
                    'alt': zone.zone_name,
                    'title': zone.zone_name
                });
            
            map.append(area);
        });
    }
    
    // 渲染区域列表
    function renderZonesList() {
        var listContainer = $('#iim-zones-list');
        listContainer.empty();
        
        if (zones.length === 0) {
            listContainer.append('<p>暂无区域</p>');
            return;
        }
        
        zones.forEach(function(zone) {
            var zoneItem = $('<div>')
                .attr({
                    'class': 'iim-zone-item',
                    'data-zone-id': zone.id
                })
                .html('<strong>' + zone.zone_name + '</strong> (ID: ' + zone.id + ')');
            
            listContainer.append(zoneItem);
        });
    }
    
    // 开始绘制模式
    function startDrawingMode() {
        console.log('开始绘制模式');
        isDrawing = true;
        points = [];
        currentZoneId = null;
        
        // 隐藏编辑器
        $('#iim-zone-editor').hide();
        
        // 更新UI状态
        $('#iim-add-zone').text('完成绘制');
        $('#iim-cancel-drawing').show();
        
        // 添加提示
        if (!$('#iim-drawing-hint').length) {
            $('#iim-image-editor').append('<div id="iim-drawing-hint" style="position: absolute; top: 10px; left: 10px; background: rgba(0,0,0,0.7); color: white; padding: 10px; border-radius: 5px; z-index: 1000;">点击图片添加点，点击第一个点（红圈标记）可取消该点，右键或点击"完成绘制"按钮完成区域</div>');
        }
        
        // 重绘Canvas
        redrawCanvas();
    }
    
    // 取消绘制
    function cancelDrawing() {
        isDrawing = false;
        points = [];
        currentZoneId = null;
        
        // 重置按钮
        $('#iim-add-zone').text('添加区域');
        $('#iim-cancel-drawing').hide();
        
        // 移除提示
        $('#iim-drawing-hint').remove();
        
        // 重绘Canvas
        redrawCanvas();
    }
    
    // 完成绘制
    function finishDrawing() {
        if (points.length < 1) {
            alert('至少需要1个点才能创建区域');
            return;
        }
        
        isDrawing = false;
        
        // 移除提示
        $('#iim-drawing-hint').remove();
        
        // 重置按钮
        $('#iim-add-zone').text('添加区域');
        $('#iim-cancel-drawing').hide();
        
        // 显示编辑器
        showZoneEditor();
    }
    
    // 显示区域编辑器
    function showZoneEditor() {
        $('#iim-zone-editor').show();
        $('.iim-zone-editor-content').show();
        $('#iim-zone-editor-toggle').removeClass('collapsed');
        
        // 如果是编辑现有区域，填充数据
        if (currentZoneId) {
            var zone = zones.find(function(z) {
                return z.id == currentZoneId;
            });
            
            if (zone) {
                $('#iim-zone-name').val(zone.zone_name);
                $('#iim-zone-post').val(zone.post_id);
            }
        } else {
            // 清空表单
            $('#iim-zone-name').val('');
            $('#iim-zone-post').val('0');
        }
    }
    
    // 保存当前区域
    function saveCurrentZone() {
        var zoneName = $('#iim-zone-name').val();
        var zonePost = $('#iim-zone-post').val();
        
        if (!zoneName) {
            alert('请输入区域名称');
            return;
        }
        
        // 将点转换为坐标字符串
        var coordinates = points.map(function(p) {
            return p.x + ',' + p.y;
        }).join(',');
        
        $.ajax({
            url: iim_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'iim_save_zone',
                image_id: iim_data.image_id,
                zone_id: currentZoneId,
                zone_name: zoneName,
                coordinates: coordinates,
                post_id: zonePost,
                nonce: iim_ajax.nonce
            },
            success: function(response) {
                if (response.success) {
                    alert(response.data.message);
                    
                    // 重置编辑器
                    cancelEditing();
                    
                    // 重新加载区域
                    loadZones();
                } else {
                    alert('保存失败: ' + response.data);
                }
            },
            error: function() {
                alert('保存失败，请重试');
            }
        });
    }
    
    // 取消编辑
    function cancelEditing() {
        isDrawing = false;
        points = [];
        currentZoneId = null;
        
        // 隐藏编辑器
        $('#iim-zone-editor').hide();
        
        // 重置按钮
        $('#iim-add-zone').text('添加区域');
        $('#iim-cancel-drawing').hide();
        
        // 移除提示
        $('#iim-drawing-hint').remove();
        
        // 重绘Canvas
        redrawCanvas();
    }
    
    // 编辑区域
    function editZone(zoneId) {
        var zone = zones.find(function(z) {
            return z.id == zoneId;
        });
        
        if (!zone) return;
        
        currentZoneId = zoneId;
        
        // 将坐标转换为点
        points = [];
        var coords = zone.coordinates.split(',');
        for (var i = 0; i < coords.length; i += 2) {
            if (i + 1 < coords.length) {
                points.push({
                    x: parseInt(coords[i]),
                    y: parseInt(coords[i + 1])
                });
            }
        }
        
        // 显示编辑器
        showZoneEditor();
        
        // 重绘Canvas
        redrawCanvas();
    }
    
    // 删除当前区域
    function deleteCurrentZone() {
        if (!currentZoneId) return;
        
        $.ajax({
            url: iim_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'iim_delete_zone',
                zone_id: currentZoneId,
                nonce: iim_ajax.nonce
            },
            success: function(response) {
                if (response.success) {
                    alert(response.data.message);
                    
                    // 重置编辑器
                    cancelEditing();
                    
                    // 重新加载区域
                    loadZones();
                } else {
                    alert('删除失败: ' + response.data);
                }
            },
            error: function() {
                alert('删除失败，请重试');
            }
        });
    }
    
    // 清除所有区域
    function clearAllZones() {
        if (zones.length === 0) return;
        
        // 如果正在绘制，先取消绘制
        if (isDrawing) {
            cancelDrawing();
        }
        
        var deletePromises = zones.map(function(zone) {
            return $.ajax({
                url: iim_ajax.ajax_url,
                type: 'POST',
                data: {
                    action: 'iim_delete_zone',
                    zone_id: zone.id,
                    nonce: iim_ajax.nonce
                }
            });
        });
        
        $.when.apply($, deletePromises).then(function() {
            alert('所有区域已清除');
            loadZones();
        }, function() {
            alert('清除过程中出现错误');
        });
    }
    
    // 复制Shortcode功能
    $('#iim-copy-shortcode').click(function() {
        var shortcode = $(this).data('shortcode');
        
        // 创建临时文本区域
        var $temp = $('<textarea>');
        $('body').append($temp);
        $temp.val(shortcode).select();
        document.execCommand('copy');
        $temp.remove();
        
        // 显示复制成功提示
        var $button = $(this);
        var originalText = $button.text();
        $button.text('已复制!');
        setTimeout(function() {
            $button.text(originalText);
        }, 2000);
    });

});