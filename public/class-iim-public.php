<?php
/**
 * 前台显示类
 */

class IIM_Public {
    /**
     * 初始化前台功能
     */
    public function init() {
        add_action('wp_enqueue_scripts', array($this, 'enqueue_scripts'));
        add_action('wp_ajax_iim_get_post_content', array($this, 'ajax_get_post_content'));
        add_action('wp_ajax_nopriv_iim_get_post_content', array($this, 'ajax_get_post_content'));
        add_action('wp_ajax_iim_get_image_metadata', array($this, 'ajax_get_image_metadata'));
        add_action('wp_ajax_nopriv_iim_get_image_metadata', array($this, 'ajax_get_image_metadata'));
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
            
            // 加载Leaflet库
            wp_enqueue_style(
                'leaflet-style',
                IIM_PLUGIN_URL . 'assets/lib/leaflet/css/leaflet.css',
                array(),
                '1.9.4'
            );
            
            wp_enqueue_script(
                'leaflet-script',
                IIM_PLUGIN_URL . 'assets/lib/leaflet/js/leaflet.js',
                array(),
                '1.9.4',
                true
            );
            
            // 加载自定义脚本
            wp_enqueue_script(
                'iim-public-script',
                IIM_PLUGIN_URL . 'assets/js/public-leaflet.js',
                array('jquery', 'leaflet-script'),
                IIM_VERSION,
                true
            );
            
            // 加载自定义样式
            wp_enqueue_style(
                'iim-public-style',
                IIM_PLUGIN_URL . 'assets/css/public-leaflet.css',
                array('leaflet-style'),
                IIM_VERSION
            );
            
            // 传递变量到JavaScript
            wp_localize_script('iim-public-script', 'iim_ajax', array(
                'ajax_url' => admin_url('admin-ajax.php'),
                'nonce' => wp_create_nonce('iim_nonce'),
            ));
        }
    }
    
    /**
     * AJAX: 获取文章内容（前台版本）
     */
    public function ajax_get_post_content() {
        // 验证nonce
        if (!wp_verify_nonce($_POST['nonce'], 'iim_nonce')) {
            wp_die(__('安全验证失败', 'interactive-image-map'));
        }
        
        $post_id = intval($_POST['post_id']);
        $post = get_post($post_id);
        
        if (!$post) {
            wp_send_json_error(__('未找到文章', 'interactive-image-map'));
        }
        
        $response = array(
            'title' => get_the_title($post),
            'content' => apply_filters('the_content', $post->post_content),
            'permalink' => get_permalink($post),
            'thumbnail' => get_the_post_thumbnail_url($post, 'medium'),
        );
        
        wp_send_json_success($response);
    }
    
    /**
     * AJAX: 获取图片元数据
     */
    public function ajax_get_image_metadata() {
        // 验证nonce
        if (!wp_verify_nonce($_POST['nonce'], 'iim_nonce')) {
            wp_die(__('安全验证失败', 'interactive-image-map'));
        }
        
        $image_id = intval($_POST['image_id']);
        
        if (!$image_id) {
            wp_send_json_error(__('无效的图片ID', 'interactive-image-map'));
        }
        
        $image_metadata = wp_get_attachment_metadata($image_id);
        
        if (!$image_metadata) {
            // 如果没有元数据，尝试从附件URL获取
            $image_url = wp_get_attachment_url($image_id);
            if ($image_url) {
                // 尝试获取图片尺寸
                $size = @getimagesize($image_url);
                if ($size) {
                    $image_metadata = array(
                        'width' => $size[0],
                        'height' => $size[1],
                    );
                }
            }
        }
        
        if (!$image_metadata) {
            wp_send_json_error(__('无法获取图片元数据', 'interactive-image-map'));
        }
        
        $response = array(
            'width' => $image_metadata['width'],
            'height' => $image_metadata['height'],
        );
        
        wp_send_json_success($response);
    }
}