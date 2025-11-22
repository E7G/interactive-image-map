jQuery(document).ready(function($) {
    // 全局变量
    var map = null; // Leaflet地图实例
    var imageOverlay = null; // 图片覆盖层
    var currentZoneId = null;
    var zones = [];
    var drawnItems = null; // 绘制项图层组
    var drawControl = null; // 绘制控制器
    
    // 初始化
    function init() {
        // 初始化地图
        setupMap();
        
        // 设置事件处理器
        setupEventHandlers();
        
        // 如果有图片，加载区域
        if (iim_data.image_id) {
            loadZones();
        }
    }
    
    // 设置地图
    function setupMap() {
        var imageElement = $('#iim-source-image');
        if (!imageElement.length) return;
        
        var imageUrl = imageElement.attr('src');
        var imageWidth = parseInt(imageElement.attr('width'));
        var imageHeight = parseInt(imageElement.attr('height'));
        
        // 创建地图容器
        // 计算合适的地图高度，最大不超过600px，同时保持图片比例
        var maxMapHeight = 600;
        var mapWidth = imageElement.parent().width();
        var mapHeight = Math.min(imageHeight, maxMapHeight);
        
        // 如果图片宽度超过容器宽度，按比例缩小高度
        if (imageWidth > mapWidth) {
            var ratio = mapWidth / imageWidth;
            mapHeight = imageHeight * ratio;
            mapHeight = Math.min(mapHeight, maxMapHeight);
        }
        
        var mapContainer = $('<div id="iim-leaflet-map" style="height: ' + mapHeight + 'px; width: 100%;"></div>');
        imageElement.parent().append(mapContainer);
        
        // 初始化Leaflet地图
        map = L.map('iim-leaflet-map', {
            crs: L.CRS.Simple,
            minZoom: -5,
            maxZoom: 5,
            zoomControl: true,
            attributionControl: false
        });
        
        // 设置图片边界
        var bounds = [[0, 0], [imageHeight, imageWidth]];
        map.fitBounds(bounds);
        
        // 添加图片覆盖层
        imageOverlay = L.imageOverlay(imageUrl, bounds).addTo(map);
        
        // 创建绘制项图层组
        drawnItems = new L.FeatureGroup();
        map.addLayer(drawnItems);
        
        // 添加绘制控制器
        drawControl = new L.Control.Draw({
            position: 'topright',
            draw: {
                polygon: {
                    allowIntersection: false,
                    drawError: {
                        color: '#e1e100',
                        message: '<strong>错误:</strong> 形状边缘不能相交!'
                    },
                    shapeOptions: {
                        color: '#3388ff',
                        weight: 2,
                        opacity: 0.7,
                        fillOpacity: 0.2
                    }
                },
                polyline: {
                    shapeOptions: {
                        color: '#3388ff',
                        weight: 3,
                        opacity: 0.7
                    }
                },
                circle: {
                    shapeOptions: {
                        color: '#3388ff',
                        weight: 2,
                        opacity: 0.7,
                        fillOpacity: 0.2
                    }
                },
                rectangle: {
                    shapeOptions: {
                        color: '#3388ff',
                        weight: 2,
                        opacity: 0.7,
                        fillOpacity: 0.2
                    }
                },
                marker: false,
                circlemarker: false
            },
            edit: {
                featureGroup: drawnItems,
                remove: true,
                edit: true
            }
        });
        map.addControl(drawControl);
        
        // 隐藏原始图片和canvas
        imageElement.hide();
        $('#iim-image-canvas').hide();
    }
    
    // 设置事件处理器
    function setupEventHandlers() {
        // 取消绘制按钮
        $('#iim-cancel-drawing').click(function(e) {
            e.preventDefault();
            // 取消当前绘制
            if (map && drawControl) {
                // 获取当前绘制工具
                var currentHandler = map._toolbars.draw._activeMode;
                if (currentHandler) {
                    currentHandler.handler.disable();
                }
            }
        });
        
        // 保存区域按钮
        $('#iim-save-zone').click(function(e) {
            e.preventDefault();
            saveCurrentZone();
        });
        
        // 取消编辑按钮
        $('#iim-cancel-edit').click(function(e) {
            e.preventDefault();
            cancelEditing();
        });
        
        // 删除区域按钮
        $('#iim-delete-zone').click(function(e) {
            e.preventDefault();
            if (confirm('确定要删除此区域吗？')) {
                deleteCurrentZone();
            }
        });
        
        // 设置特色图片按钮
        $('.iim-set-featured-image').click(function(e) {
            e.preventDefault();
            setFeaturedImage();
        });
        
        // 区域编辑器标题栏点击
        $('#iim-zone-editor-toggle').click(function(e) {
            e.preventDefault();
            $('.iim-zone-editor-content').slideToggle();
            $('#iim-zone-editor-toggle .iim-toggle-icon').toggleClass('dashicons-arrow-down-alt2 dashicons-arrow-up-alt2');
        });
        
        // 复制Shortcode按钮
        $('#iim-copy-shortcode').click(function(e) {
            e.preventDefault();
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
        
        // 监听绘制事件
        if (map) {
            map.on(L.Draw.Event.CREATED, function(e) {
                var layer = e.layer;
                var type = e.layerType;
                
                // 添加到绘制项图层组
                drawnItems.addLayer(layer);
                
                // 显示编辑器
                currentZoneId = null;
                showZoneEditor(type, layer);
                
                // 隐藏取消绘制按钮
                $('#iim-cancel-drawing').hide();
            });
            
            map.on(L.Draw.Event.EDITED, function(e) {
                var layers = e.layers;
                layers.eachLayer(function(layer) {
                    // 更新区域数据
                    updateZoneData(layer);
                });
            });
            
            map.on(L.Draw.Event.DELETED, function(e) {
                var layers = e.layers;
                layers.eachLayer(function(layer) {
                    // 从数据库中删除区域
                    deleteZoneByLayer(layer);
                });
            });
            
            // 监听绘制开始事件
            map.on(L.Draw.Event.DRAWSTART, function(e) {
                // 显示取消绘制按钮
                $('#iim-cancel-drawing').show();
            });
            
            // 监听绘制停止事件
            map.on(L.Draw.Event.DRAWSTOP, function(e) {
                // 隐藏取消绘制按钮
                $('#iim-cancel-drawing').hide();
            });
        }
    }
    
    // 渲染区域
    function renderZones() {
        if (!map || !drawnItems) return;
        
        // 清除所有现有图层
        drawnItems.clearLayers();
        
        // 渲染每个区域
        zones.forEach(function(zone) {
            var layer = null;
            var coords = parseCoordinates(zone.coordinates, zone.shape_type);
            
            switch (zone.shape_type) {
                case 'polygon':
                    layer = L.polygon(coords, {
                        color: '#3388ff',
                        weight: 2,
                        opacity: 0.7,
                        fillColor: '#3388ff',
                        fillOpacity: 0.2
                    });
                    break;
                    
                case 'polyline':
                    layer = L.polyline(coords, {
                        color: '#3388ff',
                        weight: 3,
                        opacity: 0.7
                    });
                    break;
                    
                case 'circle':
                    layer = L.circle(coords[0], {
                        radius: coords[1],
                        color: '#3388ff',
                        weight: 2,
                        opacity: 0.7,
                        fillColor: '#3388ff',
                        fillOpacity: 0.2
                    });
                    break;
                    
                case 'rectangle':
                    layer = L.rectangle(coords, {
                        color: '#3388ff',
                        weight: 2,
                        opacity: 0.7,
                        fillColor: '#3388ff',
                        fillOpacity: 0.2
                    });
                    break;
                    
                default:
                    // 默认为多边形
                    layer = L.polygon(coords, {
                        color: '#3388ff',
                        weight: 2,
                        opacity: 0.7,
                        fillColor: '#3388ff',
                        fillOpacity: 0.2
                    });
            }
            
            if (layer) {
                // 存储区域ID
                layer.zoneId = zone.id;
                
                // 添加点击事件
                layer.on('click', function(e) {
                    e.originalEvent.preventDefault();
                    e.originalEvent.stopPropagation();
                    editZone(zone.id);
                });
                
                // 添加悬停效果
                layer.on('mouseover', function() {
                    this.setStyle({
                        weight: 3,
                        fillOpacity: 0.3
                    });
                });
                
                layer.on('mouseout', function() {
                    this.setStyle({
                        weight: 2,
                        fillOpacity: 0.2
                    });
                });
                
                // 添加到图层组
                drawnItems.addLayer(layer);
                
                // 添加标签
                if (zone.shape_type === 'polygon' || zone.shape_type === 'rectangle') {
                    var center = layer.getBounds().getCenter();
                    var marker = L.marker(center, {
                        icon: L.divIcon({
                            className: 'iim-zone-label',
                            html: '<div style="background: rgba(255,255,255,0.8); padding: 2px 5px; border-radius: 3px; font-size: 12px; white-space: nowrap;">' + zone.zone_name + '</div>',
                            iconSize: [100, 20],
                            iconAnchor: [50, 10]
                        })
                    }).addTo(drawnItems);
                } else if (zone.shape_type === 'circle') {
                    var marker = L.marker(layer.getLatLng(), {
                        icon: L.divIcon({
                            className: 'iim-zone-label',
                            html: '<div style="background: rgba(255,255,255,0.8); padding: 2px 5px; border-radius: 3px; font-size: 12px; white-space: nowrap;">' + zone.zone_name + '</div>',
                            iconSize: [100, 20],
                            iconAnchor: [50, 10]
                        })
                    }).addTo(drawnItems);
                } else if (zone.shape_type === 'polyline' && coords.length > 0) {
                    // 对于折线，在中间点添加标签
                    var midIndex = Math.floor(coords.length / 2);
                    var marker = L.marker(coords[midIndex], {
                        icon: L.divIcon({
                            className: 'iim-zone-label',
                            html: '<div style="background: rgba(255,255,255,0.8); padding: 2px 5px; border-radius: 3px; font-size: 12px; white-space: nowrap;">' + zone.zone_name + '</div>',
                            iconSize: [100, 20],
                            iconAnchor: [50, 10]
                        })
                    }).addTo(drawnItems);
                }
            }
        });
    }
    
    // 解析坐标字符串
    function parseCoordinates(coordString, shapeType) {
        var coords = [];
        var parts = coordString.split(',');
        
        switch (shapeType) {
            case 'circle':
                // 圆形格式: lat,lng,radius
                if (parts.length >= 3) {
                    coords.push([
                        parseFloat(parts[1]),
                        parseFloat(parts[0])
                    ]);
                    coords.push(parseFloat(parts[2])); // 半径
                }
                break;
                
            case 'polyline':
            case 'polygon':
            default:
                // 多边形和折线格式: x1,y1,x2,y2,...
                for (var i = 0; i < parts.length; i += 2) {
                    if (i + 1 < parts.length) {
                        coords.push([
                            parseFloat(parts[i + 1]),
                            parseFloat(parts[i])
                        ]);
                    }
                }
                break;
        }
        
        return coords;
    }
    
    // 将图层转换为坐标字符串
    function layerToCoordinates(layer, shapeType) {
        var coords = '';
        
        switch (shapeType) {
            case 'circle':
                var latlng = layer.getLatLng();
                var radius = layer.getRadius();
                coords = latlng.lng + ',' + latlng.lat + ',' + radius;
                break;
                
            case 'polyline':
                var latlngs = layer.getLatLngs();
                coords = latlngs.map(function(latlng) {
                    return latlng.lng + ',' + latlng.lat;
                }).join(',');
                break;
                
            case 'rectangle':
                var bounds = layer.getBounds();
                var sw = bounds.getSouthWest();
                var ne = bounds.getNorthEast();
                coords = [
                    sw.lng, sw.lat,
                    ne.lng, sw.lat,
                    ne.lng, ne.lat,
                    sw.lng, ne.lat
                ].join(',');
                break;
                
            case 'polygon':
            default:
                var latlngs = layer.getLatLngs()[0]; // 多边形的第一组坐标
                coords = latlngs.map(function(latlng) {
                    return latlng.lng + ',' + latlng.lat;
                }).join(',');
                break;
        }
        
        return coords;
    }
    
    // 渲染区域列表
    function renderZonesList() {
        var listContainer = $('#iim-zones-list');
        listContainer.empty();
        
        if (zones.length === 0) {
            listContainer.append('<div class="iim-empty-list"><div class="iim-empty-list-icon"><span class="dashicons dashicons-location-alt"></span></div><div class="iim-empty-list-text">暂无区域</div><div class="iim-empty-list-hint">请在地图上绘制区域</div></div>');
            return;
        }
        
        zones.forEach(function(zone) {
            // 获取关联文章标题
            var postTitle = zone.post_title || '未关联文章';
            
            // 创建区域项
            var zoneItem = $('<div>')
                .attr({
                    'class': 'iim-zone-item',
                    'data-zone-id': zone.id
                });
            
            // 创建区域信息部分
            var zoneInfo = $('<div class="iim-zone-item-info"></div>');
            
            // 添加区域名称
            zoneInfo.append('<div class="iim-zone-item-name">' + zone.zone_name + '</div>');
            
            // 添加区域详情
            var zoneDetails = $('<div class="iim-zone-item-details"></div>');
            zoneDetails.append('<span class="iim-zone-item-shape">' + getShapeTypeName(zone.shape_type) + '</span>');
            zoneDetails.append('<span>ID: ' + zone.id + '</span>');
            zoneDetails.append('<span>文章: ' + postTitle + '</span>');
            
            zoneInfo.append(zoneDetails);
            
            // 创建操作按钮部分
            var zoneActions = $('<div class="iim-zone-item-actions"></div>');
            
            // 添加编辑按钮
            var editButton = $('<button class="iim-zone-item-action edit" title="编辑区域">')
                .html('<span class="dashicons dashicons-edit"></span>')
                .click(function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    editZone(zone.id);
                });
            
            // 添加定位按钮
            var locateButton = $('<button class="iim-zone-item-action locate" title="定位到区域">')
                .html('<span class="dashicons dashicons-marker"></span>')
                .click(function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    locateZone(zone.id);
                });
            
            // 添加删除按钮
            var deleteButton = $('<button class="iim-zone-item-action delete" title="删除区域">')
                .html('<span class="dashicons dashicons-trash"></span>')
                .click(function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    if (confirm('确定要删除区域 "' + zone.zone_name + '" 吗？')) {
                        deleteZone(zone.id);
                    }
                });
            
            zoneActions.append(editButton);
            zoneActions.append(locateButton);
            zoneActions.append(deleteButton);
            
            // 组装区域项
            zoneItem.append(zoneInfo);
            zoneItem.append(zoneActions);
            
            // 添加点击事件
            zoneItem.click(function(e) {
                e.preventDefault();
                e.stopPropagation();
                editZone(zone.id);
            });
            
            // 添加到列表
            listContainer.append(zoneItem);
        });
    }
    
    // 获取形状类型名称
    function getShapeTypeName(shapeType) {
        switch (shapeType) {
            case 'polygon': return '多边形';
            case 'polyline': return '折线';
            case 'circle': return '圆形';
            case 'rectangle': return '矩形';
            default: return '多边形';
        }
    }
    
    // 显示区域编辑器
    function showZoneEditor(shapeType, layer) {
        $('#iim-zone-editor').show();
        $('.iim-zone-editor-content').show();
        $('#iim-zone-editor-toggle').removeClass('collapsed');
        
        // 显示形状类型
        $('#iim-shape-type').val(shapeType).prop('disabled', true);
        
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
        
        // 存储当前编辑的图层
        $('#iim-zone-editor').data('layer', layer);
    }
    
    // 保存当前区域
    function saveCurrentZone() {
        var zoneName = $('#iim-zone-name').val();
        var zonePost = $('#iim-zone-post').val();
        var shapeType = $('#iim-shape-type').val();
        
        if (!zoneName) {
            alert('请输入区域名称');
            return;
        }
        
        // 获取当前编辑的图层
        var layer = $('#iim-zone-editor').data('layer');
        if (!layer) {
            alert('没有找到要保存的区域');
            return;
        }
        
        // 将图层转换为坐标字符串
        var coordinates = layerToCoordinates(layer, shapeType);
        
        $.ajax({
            url: iim_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'iim_save_zone',
                image_id: iim_data.image_id,
                zone_id: currentZoneId,
                zone_name: zoneName,
                coordinates: coordinates,
                shape_type: shapeType,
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
        currentZoneId = null;
        
        // 隐藏编辑器
        $('#iim-zone-editor').hide();
        
        // 如果有未保存的新图层，移除它
        var layer = $('#iim-zone-editor').data('layer');
        if (layer && !layer.zoneId) {
            drawnItems.removeLayer(layer);
        }
        
        $('#iim-zone-editor').removeData('layer');
    }
    
    // 编辑区域
    function editZone(zoneId) {
        var zone = zones.find(function(z) {
            return z.id == zoneId;
        });
        
        if (!zone) return;
        
        currentZoneId = zoneId;
        
        // 找到对应的图层
        var layer = null;
        drawnItems.eachLayer(function(l) {
            if (l.zoneId == zoneId) {
                layer = l;
            }
        });
        
        if (layer) {
            // 显示编辑器
            showZoneEditor(zone.shape_type, layer);
        }
    }
    
    // 定位到区域
    function locateZone(zoneId) {
        var zone = zones.find(function(z) {
            return z.id == zoneId;
        });
        
        if (!zone) return;
        
        // 找到对应的图层
        var layer = null;
        drawnItems.eachLayer(function(l) {
            if (l.zoneId == zoneId) {
                layer = l;
            }
        });
        
        if (!layer) return;
        
        // 获取图层边界
        var bounds;
        if (zone.shape_type === 'circle') {
            // 圆形特殊处理
            var center = layer.getLatLng();
            var radius = layer.getRadius();
            bounds = L.latLngBounds([
                [center.lat - radius / 111000, center.lng - radius / 111000],
                [center.lat + radius / 111000, center.lng + radius / 111000]
            ]);
        } else if (zone.shape_type === 'polyline') {
            // 折线特殊处理
            bounds = layer.getBounds();
            if (!bounds) {
                // 如果getBounds不可用，使用点集计算边界
                var latlngs = layer.getLatLngs();
                if (latlngs && latlngs.length > 0) {
                    bounds = L.latLngBounds(latlngs);
                }
            }
        } else {
            // 多边形和矩形
            bounds = layer.getBounds();
        }
        
        if (bounds) {
            // 适应地图视图到区域边界，添加一些边距
            map.fitBounds(bounds, { padding: [20, 20] });
            
            // 高亮显示区域
            highlightZone(zoneId);
        }
    }
    
    // 高亮显示区域
    function highlightZone(zoneId) {
        // 重置所有区域的样式
        drawnItems.eachLayer(function(layer) {
            if (layer.options.color) {
                layer.setStyle({
                    color: '#3388ff',
                    weight: 2,
                    opacity: 0.7,
                    fillOpacity: 0.2
                });
            }
        });
        
        // 找到并高亮目标区域
        drawnItems.eachLayer(function(layer) {
            if (layer.zoneId == zoneId) {
                layer.setStyle({
                    color: '#ff7800',
                    weight: 3,
                    opacity: 0.9,
                    fillOpacity: 0.3
                });
                
                // 3秒后恢复原样式
                setTimeout(function() {
                    layer.setStyle({
                        color: '#3388ff',
                        weight: 2,
                        opacity: 0.7,
                        fillOpacity: 0.2
                    });
                }, 3000);
            }
        });
        
        // 高亮列表中的区域项
        $('.iim-zone-item').removeClass('active');
        $('.iim-zone-item[data-zone-id="' + zoneId + '"]').addClass('active');
    }
    
    // 删除区域
    function deleteZone(zoneId) {
        if (!confirm('确定要删除此区域吗？此操作不可撤销。')) {
            return;
        }
        
        $.ajax({
            url: iim_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'iim_delete_zone',
                zone_id: zoneId,
                nonce: iim_ajax.nonce
            },
            success: function(response) {
                if (response.success) {
                    // 从地图上移除图层
                    drawnItems.eachLayer(function(layer) {
                        if (layer.zoneId == zoneId) {
                            drawnItems.removeLayer(layer);
                        }
                    });
                    
                    // 从数组中移除区域
                    zones = zones.filter(function(zone) {
                        return zone.id != zoneId;
                    });
                    
                    // 重新渲染区域列表
                    renderZonesList();
                    
                    // 显示成功消息
                    showNotification('区域已成功删除', 'success');
                } else {
                    showNotification('删除失败: ' + response.data, 'error');
                }
            },
            error: function() {
                showNotification('删除失败，请重试', 'error');
            }
        });
    }
    
    // 显示通知消息
    function showNotification(message, type) {
        // 创建通知元素
        var notification = $('<div class="iim-notification iim-notification-' + type + '">' + message + '</div>');
        
        // 添加到页面
        $('body').append(notification);
        
        // 显示通知
        setTimeout(function() {
            notification.addClass('show');
        }, 10);
        
        // 3秒后自动隐藏
        setTimeout(function() {
            notification.removeClass('show');
            setTimeout(function() {
                notification.remove();
            }, 300);
        }, 3000);
    }
    
    // 更新区域数据
    function updateZoneData(layer) {
        if (!layer.zoneId) return;
        
        var zone = zones.find(function(z) {
            return z.id == layer.zoneId;
        });
        
        if (!zone) return;
        
        // 将图层转换为坐标字符串
        var coordinates = layerToCoordinates(layer, zone.shape_type);
        
        $.ajax({
            url: iim_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'iim_save_zone',
                image_id: iim_data.image_id,
                zone_id: zone.id,
                zone_name: zone.zone_name,
                coordinates: coordinates,
                shape_type: zone.shape_type,
                post_id: zone.post_id,
                nonce: iim_ajax.nonce
            },
            success: function(response) {
                if (response.success) {
                    // 重新加载区域
                    loadZones();
                } else {
                    alert('更新失败: ' + response.data);
                }
            },
            error: function() {
                alert('更新失败，请重试');
            }
        });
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
    
    // 根据图层删除区域
    function deleteZoneByLayer(layer) {
        if (!layer.zoneId) return;
        
        $.ajax({
            url: iim_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'iim_delete_zone',
                zone_id: layer.zoneId,
                nonce: iim_ajax.nonce
            },
            success: function(response) {
                if (response.success) {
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
    
    // 设置特色图片
    function setFeaturedImage() {
        var frame = wp.media({
            title: '选择或上传图片',
            button: {
                text: '使用此图片'
            },
            multiple: false
        });
        
        frame.on('select', function() {
            var attachment = frame.state().get('selection').first().toJSON();
            
            // 更新图片
            $('#iim-source-image').attr({
                'src': attachment.url,
                'width': attachment.width,
                'height': attachment.height
            });
            
            // 更新image_id
            iim_data.image_id = attachment.id;
            
            // 显示图片编辑器，隐藏无图片提示
            $('#iim-image-editor').show();
            $('#iim-no-image-message').hide();
            $('#iim-zones-manager').show();
            
            // 设置为特色图片
            wp.media.post('set-post-thumbnail', {
                post_id: iim_data.post_id,
                thumbnail_id: attachment.id,
                _wpnonce: $('#_wpnonce').val()
            }).done(function(html) {
                $('.inside', '#postimagediv').html(html);
                updateImageInterface();
            });
            
            // 重新初始化地图
            if (map) {
                map.remove();
                map = null;
            }
            setupMap();
            loadZones();
        });
        
        frame.open();
    }
    
    // 更新图片界面
    function updateImageInterface() {
        var imageId = $('#postimagediv input[name="thumbnail_id"]').val();
        
        if (imageId > 0) {
            $('#iim-image-editor').show();
            $('#iim-no-image-message').hide();
            $('#iim-zones-manager').show();
            
            // 更新image_id
            iim_data.image_id = imageId;
            
            // 重新初始化地图
            if (map) {
                map.remove();
                map = null;
            }
            setupMap();
            loadZones();
        } else {
            $('#iim-image-editor').hide();
            $('#iim-no-image-message').show();
            $('#iim-zones-manager').hide();
        }
    }
    
    // 监听特色图片变化
    function setupFeaturedImageWatcher() {
        if ($('#postimagediv').length) {
            // 使用MutationObserver监听DOM变化
            var observer = new MutationObserver(function(mutations) {
                mutations.forEach(function(mutation) {
                    if (mutation.type === 'childList') {
                        updateImageInterface();
                    }
                });
            });
            
            observer.observe($('#postimagediv .inside')[0], {
                childList: true,
                subtree: true
            });
        }
    }
    
    // 加载区域
    function loadZones() {
        if (!iim_data.image_id) return;
        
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
                } else {
                    console.error('IIM Admin Leaflet: 加载区域失败', response.data);
                    zones = [];
                    renderZones();
                    renderZonesList();
                }
            },
            error: function(xhr, status, error) {
                console.error('IIM Admin Leaflet: 加载区域AJAX错误', status, error);
                zones = [];
                renderZones();
                renderZonesList();
            }
        });
    }
    
    // 初始化
    init();
    setupFeaturedImageWatcher();
});