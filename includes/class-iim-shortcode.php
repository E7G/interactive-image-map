<?php
/**
 * Shortcode类
 */

class IIM_Shortcode {
    /**
     * 注册shortcode
     */
    public function register() {
        add_shortcode('interactive_image', array($this, 'render_interactive_image'));
        // 确保前台脚本和样式已加载
        add_action('wp_enqueue_scripts', array($this, 'enqueue_scripts'));
    }
    
    /**
     * 加载前台脚本和样式
     */
    public function enqueue_scripts() {
        // 检查页面是否包含交互式图片
        global $post;
        
        // 只在需要的页面加载脚本
        $load_scripts = false;
        
        if ($post && has_shortcode($post->post_content, 'interactive_image')) {
            $load_scripts = true;
        }
        
        // 如果没有找到shortcode，检查是否是交互式图片文章类型
        if (!$load_scripts && is_singular('iim_image')) {
            $load_scripts = true;
        }
        
        if ($load_scripts) {
            // 加载jQuery
            wp_enqueue_script('jquery');
            
            // 加载自定义脚本
            wp_enqueue_script(
                'iim-public-script',
                IIM_PLUGIN_URL . 'assets/js/public-leaflet.js',
                array('jquery'),
                IIM_VERSION,
                true
            );
            
            // 加载自定义样式
            wp_enqueue_style(
                'iim-public-style',
                IIM_PLUGIN_URL . 'assets/css/public-leaflet.css',
                array(),
                IIM_VERSION
            );
        }
    }
    
    /**
     * 渲染交互式图片
     * 
     * @param array $atts Shortcode属性
     * @return string HTML输出
     */
    public function render_interactive_image($atts) {
        // 默认属性
        $atts = shortcode_atts(array(
            'id' => 0,
            'width' => '100%',
            'height' => 'auto',
        ), $atts, 'interactive_image');
        
        // 获取图片ID
        $image_id = intval($atts['id']);
        
        if (!$image_id) {
            return '<p>' . __('请指定有效的图片ID', 'interactive-image-map') . '</p>';
        }
        
        // 获取图片URL
        $image_url = wp_get_attachment_url($image_id);
        
        if (!$image_url) {
            return '<p>' . __('未找到指定的图片', 'interactive-image-map') . '</p>';
        }
        
        // 获取图片信息
        $image_meta = wp_get_attachment_metadata($image_id);
        $image_width = isset($image_meta['width']) ? $image_meta['width'] : 800;
        $image_height = isset($image_meta['height']) ? $image_meta['height'] : 600;
        
        // 获取所有关联的区域
        global $wpdb;
        $table_name = $wpdb->prefix . 'iim_zones';
        $zones = $wpdb->get_results($wpdb->prepare(
            "SELECT * FROM $table_name WHERE image_id = %d",
            $image_id
        ));
        
        // 生成唯一的图片ID
        $image_id_attr = 'iim-image-' . uniqid();
        
        // 将区域数据编码为JSON，供JavaScript使用
        $zones_data = array();
        if (!empty($zones)) {
            foreach ($zones as $zone) {
                $post_url = '';
                if (!empty($zone->post_id)) {
                    $post_url = get_permalink($zone->post_id);
                }
                
                $zones_data[] = array(
                    'id' => $zone->id,
                    'coordinates' => $zone->coordinates,
                    'post_id' => $zone->post_id,
                    'post_url' => $post_url,
                    'zone_name' => $zone->zone_name,
                    'shape_type' => $zone->shape_type
                );
            }
        }
        
        // 开始输出缓冲
        ob_start();
        ?>
        <img src="<?php echo esc_url($image_url); ?>" alt="Interactive Image" class="iim-image" 
             id="<?php echo esc_attr($image_id_attr); ?>"
             width="<?php echo esc_attr($image_width); ?>" height="<?php echo esc_attr($image_height); ?>"
             style="max-width: 100%; height: auto; width: <?php echo esc_attr($atts['width']); ?>; cursor: pointer;"
             data-zones="<?php echo esc_attr(json_encode($zones_data)); ?>"
             data-no-zones-message="<?php esc_attr_e('此图片尚未定义交互区域', 'interactive-image-map'); ?>"
             data-no-link-message="<?php esc_attr_e('此区域未关联文章', 'interactive-image-map'); ?>" />
        <?php
        return ob_get_clean();
    }
}