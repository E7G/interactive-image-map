<?php
/**
 * 管理界面类
 */

class IIM_Admin {
    /**
     * 初始化管理界面
     */
    public function init() {
        add_action('admin_enqueue_scripts', array($this, 'enqueue_scripts'));
        add_action('add_meta_boxes', array($this, 'add_meta_boxes'));
        add_action('save_post', array($this, 'save_post'));
        add_action('wp_ajax_iim_get_post_content', array($this, 'ajax_get_post_content'));
        add_action('wp_ajax_iim_save_zone', array($this, 'ajax_save_zone'));
        add_action('wp_ajax_iim_delete_zone', array($this, 'ajax_delete_zone'));
        add_action('wp_ajax_iim_get_zones', array($this, 'ajax_get_zones'));
        add_action('wp_ajax_iim_get_attachment_info', array($this, 'ajax_get_attachment_info'));

    }
    
    /**
     * 加载管理界面脚本和样式
     */
    public function enqueue_scripts($hook) {
        global $post_type;
        
        if (($post_type === 'iim_image' && ($hook === 'post.php' || $hook === 'post-new.php')) || $hook === 'iim_image_page_iim-zones') {
            wp_enqueue_script('jquery');
            wp_enqueue_script('jquery-ui-core');
            wp_enqueue_script('jquery-ui-sortable');
            
            // 加载WordPress媒体库
            wp_enqueue_media();
            
            // 加载Leaflet库
            wp_enqueue_style(
                'leaflet-style',
                IIM_PLUGIN_URL . 'assets/lib/leaflet/css/leaflet.css',
                array(),
                '1.9.4'
            );
            
            // 加载Leaflet.Draw插件样式
            wp_enqueue_style(
                'leaflet-draw-style',
                IIM_PLUGIN_URL . 'assets/lib/leaflet/css/leaflet.draw.css',
                array('leaflet-style'),
                '1.0.4'
            );
            
            wp_enqueue_script(
                'leaflet-script',
                IIM_PLUGIN_URL . 'assets/lib/leaflet/js/leaflet.js',
                array(),
                '1.9.4',
                true
            );
            
            // 加载Leaflet.Draw插件脚本
            wp_enqueue_script(
                'leaflet-draw-script',
                IIM_PLUGIN_URL . 'assets/lib/leaflet/js/leaflet.draw.js',
                array('leaflet-script'),
                '1.0.4',
                true
            );
            
            // 加载自定义脚本
            wp_enqueue_script(
                'iim-admin-script',
                IIM_PLUGIN_URL . 'assets/js/admin-leaflet.js',
                array('jquery', 'jquery-ui-core', 'jquery-ui-sortable', 'leaflet-script'),
                IIM_VERSION,
                true
            );
            
            // 加载自定义样式
            wp_enqueue_style(
                'iim-admin-style',
                IIM_PLUGIN_URL . 'assets/css/admin-leaflet.css',
                array('leaflet-style'),
                IIM_VERSION
            );
            
            // 传递变量到JavaScript
            wp_localize_script('iim-admin-script', 'iim_ajax', array(
                'ajax_url' => admin_url('admin-ajax.php'),
                'nonce' => wp_create_nonce('iim_nonce'),
            ));
        }
    }
    
    /**
     * 添加自定义字段框
     */
    public function add_meta_boxes() {
        add_meta_box(
            'iim_image_zones',
            __('交互式区域', 'interactive-image-map'),
            array($this, 'render_zones_meta_box'),
            'iim_image',
            'normal',
            'high'
        );
        
        // 添加shortcode信息侧边栏
        add_meta_box(
            'iim_shortcode_info',
            __('Shortcode使用方法', 'interactive-image-map'),
            array($this, 'render_shortcode_meta_box'),
            'iim_image',
            'side',
            'default'
        );
    }
    
    /**
     * 渲染区域管理界面
     */
    public function render_zones_meta_box($post) {
        // 添加nonce验证
        wp_nonce_field('iim_save_zones', 'iim_zones_nonce');
        
        // 获取特色图片ID
        $image_id = get_post_thumbnail_id($post->ID);
        
        ?>
        <div class="iim-admin-container">
            <div class="iim-image-editor" id="iim-image-editor" style="<?php echo $image_id ? '' : 'display: none;'; ?>">
                <div class="iim-image-wrapper" style="position: relative;">
                    <img src="<?php echo $image_id ? esc_url(wp_get_attachment_url($image_id)) : ''; ?>" alt="Interactive Image" id="iim-source-image" 
                         width="<?php echo $image_id && ($image_meta = wp_get_attachment_metadata($image_id)) && isset($image_meta['width']) ? esc_attr($image_meta['width']) : '800'; ?>" 
                         height="<?php echo $image_id && ($image_meta = wp_get_attachment_metadata($image_id)) && isset($image_meta['height']) ? esc_attr($image_meta['height']) : '600'; ?>"
                         usemap="#iim-zones-map">
                    
                    <canvas id="iim-image-canvas" style="position: absolute; top: 0; left: 0; cursor: crosshair; z-index: 10;"></canvas>
                    
                    <map name="iim-zones-map" id="iim-zones-map">
                        <!-- 区域将通过JavaScript动态加载 -->
                    </map>
                </div>
            </div>
            
            <div id="iim-no-image-message" style="<?php echo $image_id ? 'display: none;' : ''; ?> padding: 20px; background: #f9f9f9; border: 1px dashed #ddd; text-align: center;">
                <p><?php _e('请先设置特色图片', 'interactive-image-map'); ?></p>
                <p><button type="button" class="button iim-set-featured-image"><?php _e('设置特色图片', 'interactive-image-map'); ?></button></p>
            </div>
            
            <div class="iim-zones-manager" id="iim-zones-manager" style="<?php echo $image_id ? '' : 'display: none;'; ?>">
                <h3><?php _e('区域管理', 'interactive-image-map'); ?></h3>
                <div class="iim-zone-tools">
                    <button type="button" id="iim-cancel-drawing" class="button" style="display: none;"><?php _e('取消绘制', 'interactive-image-map'); ?></button>
                </div>
                
                <div id="iim-zones-list">
                    <!-- 区域列表将通过JavaScript动态加载 -->
                </div>
            </div>
            
            <div class="iim-zone-editor" id="iim-zone-editor" style="display: none;">
                <div class="iim-zone-editor-header" id="iim-zone-editor-toggle">
                    <h3 style="margin: 0;"><?php _e('编辑区域', 'interactive-image-map'); ?></h3>
                    <span class="iim-toggle-icon dashicons dashicons-arrow-down-alt2"></span>
                </div>
                <div class="iim-zone-editor-content">
                    <div class="iim-form-field">
                        <label for="iim-zone-name"><?php _e('区域名称', 'interactive-image-map'); ?>:</label>
                        <input type="text" id="iim-zone-name" class="widefat">
                    </div>
                    
                    <div class="iim-form-field">
                        <label for="iim-shape-type"><?php _e('形状类型', 'interactive-image-map'); ?>:</label>
                        <select id="iim-shape-type" class="widefat" disabled>
                            <option value="polygon"><?php _e('多边形', 'interactive-image-map'); ?></option>
                            <option value="polyline"><?php _e('折线', 'interactive-image-map'); ?></option>
                            <option value="circle"><?php _e('圆形', 'interactive-image-map'); ?></option>
                            <option value="rectangle"><?php _e('矩形', 'interactive-image-map'); ?></option>
                        </select>
                    </div>
                    
                    <div class="iim-form-field">
                        <label for="iim-zone-post"><?php _e('关联文章', 'interactive-image-map'); ?>:</label>
                        <select id="iim-zone-post" class="widefat">
                            <option value="0"><?php _e('选择文章...', 'interactive-image-map'); ?></option>
                            <?php
                            $posts = get_posts(array(
                                'post_type' => 'post',
                                'post_status' => 'publish',
                                'numberposts' => -1
                            ));
                            
                            foreach ($posts as $p) {
                                echo '<option value="' . esc_attr($p->ID) . '">' . esc_html($p->post_title) . '</option>';
                            }
                            ?>
                        </select>
                    </div>
                    
                    <div class="iim-form-actions">
                        <button type="button" id="iim-save-zone" class="button button-primary"><?php _e('保存区域', 'interactive-image-map'); ?></button>
                        <button type="button" id="iim-cancel-edit" class="button"><?php _e('取消', 'interactive-image-map'); ?></button>
                        <button type="button" id="iim-delete-zone" class="button"><?php _e('删除区域', 'interactive-image-map'); ?></button>
                    </div>
                </div>
            </div>
        </div>
        

        
        <script>
            // 传递变量到JavaScript
            var iim_data = {
                image_id: <?php echo json_encode($image_id); ?>,
                post_id: <?php echo json_encode($post->ID); ?>
            };
        </script>
        <?php
    }
    
    /**
     * 渲染Shortcode信息侧边栏
     */
    public function render_shortcode_meta_box($post) {
        // 获取特色图片ID
        $image_id = get_post_thumbnail_id($post->ID);
        ?>
        <?php if ($image_id): ?>
            <div style="margin-top: 10px;">
                <input type="text" value="[interactive_image id=<?php echo $image_id; ?>]" readonly="readonly" class="iim-shortcode-field" style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-family: monospace; margin-bottom: 10px;">
                <button type="button" id="iim-copy-shortcode" class="button" data-shortcode="[interactive_image id=<?php echo $image_id; ?>]" style="width: 100%;"><?php _e('复制Shortcode', 'interactive-image-map'); ?></button>
            </div>
            
            <p style="margin-top: 15px;"><?php _e('您可以使用以下shortcode将此交互式图片嵌入到任何页面或文章中：', 'interactive-image-map'); ?></p>
            
            <div style="background: #fff; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-family: monospace; margin-bottom: 10px;">
                [interactive_image id="<?php echo $image_id; ?>"]
            </div>
            
            <p><?php _e('或者指定尺寸：', 'interactive-image-map'); ?></p>
            
            <div style="background: #fff; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-family: monospace; margin-bottom: 10px;">
                [interactive_image id="<?php echo $image_id; ?>" width="100%" height="auto"]
            </div>
        <?php else: ?>
            <p><em><?php _e('请先设置特色图片', 'interactive-image-map'); ?></em></p>
        <?php endif; ?>
        <?php
    }
    
    /**
     * 保存文章时保存区域数据
     */
    public function save_post($post_id) {
        // 验证nonce
        if (!isset($_POST['iim_zones_nonce']) || !wp_verify_nonce($_POST['iim_zones_nonce'], 'iim_save_zones')) {
            return;
        }
        
        // 检查用户权限
        if (!current_user_can('edit_post', $post_id)) {
            return;
        }
        
        // 检查是否是自动保存
        if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
            return;
        }
        
        // 区域数据通过AJAX保存，这里不需要额外处理
    }
    

    
    /**
     * AJAX: 保存区域
     */
    public function ajax_save_zone() {
        // 验证nonce
        if (!wp_verify_nonce($_POST['nonce'], 'iim_nonce')) {
            wp_die(__('安全验证失败', 'interactive-image-map'));
        }
        
        $image_id = intval($_POST['image_id']);
        $zone_id = isset($_POST['zone_id']) ? intval($_POST['zone_id']) : 0;
        $zone_name = sanitize_text_field($_POST['zone_name']);
        $coordinates = sanitize_text_field($_POST['coordinates']);
        $shape_type = isset($_POST['shape_type']) ? sanitize_text_field($_POST['shape_type']) : 'polygon';
        $post_id = intval($_POST['post_id']);
        
        global $wpdb;
        $table_name = $wpdb->prefix . 'iim_zones';
        
        $data = array(
            'image_id' => $image_id,
            'zone_name' => $zone_name,
            'coordinates' => $coordinates,
            'shape_type' => $shape_type,
            'post_id' => $post_id,
            'updated_at' => current_time('mysql'),
        );
        
        if ($zone_id > 0) {
            // 更新现有区域
            $where = array('id' => $zone_id);
            $result = $wpdb->update($table_name, $data, $where);
            
            if ($result === false) {
                wp_send_json_error(__('更新区域失败', 'interactive-image-map'));
            }
            
            wp_send_json_success(array(
                'zone_id' => $zone_id,
                'message' => __('区域已更新', 'interactive-image-map')
            ));
        } else {
            // 添加新区域
            $data['created_at'] = current_time('mysql');
            $result = $wpdb->insert($table_name, $data);
            
            if ($result === false) {
                wp_send_json_error(__('添加区域失败', 'interactive-image-map'));
            }
            
            wp_send_json_success(array(
                'zone_id' => $wpdb->insert_id,
                'message' => __('区域已添加', 'interactive-image-map')
            ));
        }
    }
    
    /**
     * AJAX: 删除区域
     */
    public function ajax_delete_zone() {
        // 验证nonce
        if (!wp_verify_nonce($_POST['nonce'], 'iim_nonce')) {
            wp_die(__('安全验证失败', 'interactive-image-map'));
        }
        
        $zone_id = intval($_POST['zone_id']);
        
        global $wpdb;
        $table_name = $wpdb->prefix . 'iim_zones';
        
        $result = $wpdb->delete($table_name, array('id' => $zone_id));
        
        if ($result === false) {
            wp_send_json_error(__('删除区域失败', 'interactive-image-map'));
        }
        
        wp_send_json_success(array('message' => __('区域已删除', 'interactive-image-map')));
    }
    
    /**
     * AJAX: 获取所有区域
     */
    public function ajax_get_zones() {
        // 验证nonce
        if (!wp_verify_nonce($_POST['nonce'], 'iim_nonce')) {
            wp_die(__('安全验证失败', 'interactive-image-map'));
        }
        
        $image_id = intval($_POST['image_id']);
        
        global $wpdb;
        $table_name = $wpdb->prefix . 'iim_zones';
        
        $zones = $wpdb->get_results($wpdb->prepare(
            "SELECT * FROM $table_name WHERE image_id = %d ORDER BY zone_name",
            $image_id
        ));
        
        // 为每个区域添加关联文章的标题
        foreach ($zones as $zone) {
            if ($zone->post_id) {
                $post = get_post($zone->post_id);
                $zone->post_title = $post ? $post->post_title : '文章不存在';
            } else {
                $zone->post_title = '未关联文章';
            }
        }
        
        wp_send_json_success($zones);
    }
    
    /**
         * AJAX: 获取附件信息
         */
        public function ajax_get_attachment_info() {
            check_ajax_referer('iim_nonce', 'nonce');
            
            $attachment_id = isset($_POST['attachment_id']) ? intval($_POST['attachment_id']) : 0;
            
            if (!$attachment_id) {
                wp_send_json_error('无效的附件ID');
            }
            
            $attachment = get_post($attachment_id);
            if (!$attachment || $attachment->post_type !== 'attachment') {
                wp_send_json_error('附件不存在');
            }
            
            $image_url = wp_get_attachment_url($attachment_id);
            $image_meta = wp_get_attachment_metadata($attachment_id);
            
            wp_send_json_success(array(
                'url' => $image_url,
                'width' => isset($image_meta['width']) ? $image_meta['width'] : 0,
                'height' => isset($image_meta['height']) ? $image_meta['height'] : 0
            ));
        }
    
    /**
     * AJAX: 获取文章内容（用于编辑器）
     */
    public function ajax_get_post_content() {
        check_ajax_referer('iim_nonce', 'nonce');
        
        $post_id = isset($_POST['post_id']) ? intval($_POST['post_id']) : 0;
        
        if (!$post_id) {
            wp_send_json_error('无效的文章ID');
        }
        
        $post = get_post($post_id);
        if (!$post) {
            wp_send_json_error('文章不存在');
        }
        
        // 获取文章内容，用于编辑器
        $content = apply_filters('the_content', $post->post_content);
        
        wp_send_json_success(array(
            'title' => get_the_title($post_id),
            'content' => $content,
            'link' => get_permalink($post_id)
        ));
    }
    

}