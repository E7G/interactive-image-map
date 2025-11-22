jQuery(document).ready(function($) {
    console.log('IIM Public: 初始化交互式图片');
    
    // 为每个交互式图片容器初始化
    $('.iim-container').each(function() {
        console.log('IIM Public: 找到交互式图片容器');
        initInteractiveImage($(this));
    });
    
    // 初始化交互式图片
    function initInteractiveImage($container) {
        var containerId = $container.attr('id');
        var popupId = 'iim-popup-' + containerId.replace('iim-container-', '');
        
        console.log('IIM Public: 初始化容器 ' + containerId);
        
        // 初始化区域缩放功能
        initAreaScaling($container);
        
        // 区域点击事件 - 使用图像映射的area元素
        $container.find('area').on('click', function(e) {
            console.log('IIM Public: 区域被点击');
            e.preventDefault();
            e.stopPropagation();
            
            var $zone = $(this);
            var postId = $zone.data('post-id');
            var zoneName = $zone.data('zone-name');
            
            console.log('IIM Public: 区域信息 - ID: ' + postId + ', 名称: ' + zoneName);
            
            if (!postId || postId === '0') {
                alert('此区域未关联文章');
                return;
            }
            
            // 显示加载状态
            showPopup(popupId, zoneName, '<div class="iim-loading">加载中...</div>');
            
            // 加载文章内容
            $.ajax({
                url: iim_ajax.ajax_url,
                type: 'POST',
                data: {
                    action: 'iim_get_post_content',
                    post_id: postId,
                    nonce: iim_ajax.nonce
                },
                success: function(response) {
                    console.log('IIM Public: AJAX响应', response);
                    if (response.success) {
                        var content = '<div class="iim-post-content">' +
                            '<h2>' + response.data.title + '</h2>' +
                            (response.data.thumbnail ? '<div class="iim-post-thumbnail"><img src="' + response.data.thumbnail + '" alt="' + response.data.title + '"></div>' : '') +
                            '<div class="iim-post-body">' + response.data.content + '</div>' +
                            '<div class="iim-post-actions">' +
                                '<a href="' + response.data.permalink + '" class="iim-read-more" target="_blank">阅读全文</a>' +
                            '</div>' +
                        '</div>';
                        
                        showPopup(popupId, zoneName, content);
                    } else {
                        showPopup(popupId, zoneName, '<div class="iim-error">加载失败: ' + response.data + '</div>');
                    }
                },
                error: function(xhr, status, error) {
                    console.log('IIM Public: AJAX错误', status, error);
                    showPopup(popupId, zoneName, '<div class="iim-error">加载失败，请重试</div>');
                }
            });
        });
        
        // 关闭弹窗事件
        $container.find('.iim-close-popup').on('click', function() {
            console.log('IIM Public: 关闭按钮被点击');
            hidePopup(popupId);
        });
        
        // 点击弹窗背景关闭
        $container.find('.iim-popup').on('click', function(e) {
            if (e.target === this) {
                console.log('IIM Public: 弹窗背景被点击');
                hidePopup(popupId);
            }
        });
        
        // ESC键关闭弹窗
        $(document).on('keydown', function(e) {
            if (e.keyCode === 27) { // ESC键
                console.log('IIM Public: ESC键被按下');
                hidePopup(popupId);
            }
        });
    }
    
    // 初始化区域缩放功能
    function initAreaScaling($container) {
        var $image = $container.find('.iim-image');
        var $areas = $container.find('area');
        
        // 存储原始尺寸和坐标
        var originalWidth = $image.attr('data-original-width') || $image.attr('width');
        var originalHeight = $image.attr('data-original-height') || $image.attr('height');
        
        // 如果没有原始尺寸，从元数据获取
        if (!originalWidth || !originalHeight) {
            var imageId = $container.data('image-id');
            if (imageId) {
                // 通过AJAX获取图片元数据
                $.ajax({
                    url: iim_ajax.ajax_url,
                    type: 'POST',
                    data: {
                        action: 'iim_get_image_metadata',
                        image_id: imageId,
                        nonce: iim_ajax.nonce
                    },
                    success: function(response) {
                        if (response.success) {
                            originalWidth = response.data.width;
                            originalHeight = response.data.height;
                            $image.attr('data-original-width', originalWidth);
                            $image.attr('data-original-height', originalHeight);
                            updateAreasScale();
                        }
                    }
                });
            }
        }
        
        // 存储原始坐标
        $areas.each(function() {
            var $area = $(this);
            var originalCoords = $area.attr('coords');
            $area.attr('data-original-coords', originalCoords);
        });
        
        // 更新区域缩放
        function updateAreasScale() {
            var currentWidth = $image.width();
            var currentHeight = $image.height();
            var origWidth = $image.attr('data-original-width');
            var origHeight = $image.attr('data-original-height');
            
            if (!origWidth || !origHeight) return;
            
            var scaleX = currentWidth / origWidth;
            var scaleY = currentHeight / origHeight;
            
            $areas.each(function() {
                var $area = $(this);
                var originalCoords = $area.attr('data-original-coords').split(',');
                var scaledCoords = [];
                
                for (var i = 0; i < originalCoords.length; i++) {
                    var coord = parseInt(originalCoords[i]);
                    if (i % 2 === 0) {
                        // X坐标
                        scaledCoords.push(Math.round(coord * scaleX));
                    } else {
                        // Y坐标
                        scaledCoords.push(Math.round(coord * scaleY));
                    }
                }
                
                $area.attr('coords', scaledCoords.join(','));
            });
        }
        
        // 初始更新
        updateAreasScale();
        
        // 窗口大小改变时更新
        $(window).on('resize', function() {
            updateAreasScale();
        });
        
        // 图片加载完成后更新
        $image.on('load', function() {
            updateAreasScale();
        });
        
        // 使用MutationObserver监听图片尺寸变化
        if (window.MutationObserver) {
            var observer = new MutationObserver(function(mutations) {
                updateAreasScale();
            });
            
            observer.observe($image[0], {
                attributes: true,
                attributeFilter: ['style', 'width', 'height']
            });
        }
    }
    
    // 显示弹窗
    function showPopup(popupId, title, content) {
        console.log('IIM Public: 显示弹窗 ' + popupId);
        var $popup = $('#' + popupId);
        var $popupBody = $popup.find('.iim-popup-body');
        
        // 设置标题和内容
        $popupBody.html(content);
        
        // 显示弹窗
        $popup.addClass('active');
        
        // 禁止背景滚动
        $('body').addClass('iim-popup-open');
        
        // 聚焦到弹窗（提高可访问性）
        $popup.attr('tabindex', '-1').focus();
    }
    
    // 隐藏弹窗
    function hidePopup(popupId) {
        console.log('IIM Public: 隐藏弹窗 ' + popupId);
        var $popup = $('#' + popupId);
        
        // 隐藏弹窗
        $popup.removeClass('active');
        
        // 恢复背景滚动
        $('body').removeClass('iim-popup-open');
    }
});