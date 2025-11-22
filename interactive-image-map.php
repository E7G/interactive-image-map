<?php
/**
 * Plugin Name: Interactive Image Map
 * Plugin URI: https://github.com/E7G/interactive-image-map
 * Description: 创建可交互的图片，通过绘制区域来指定点击后跳转的文章，支持shortcode嵌入
 * Version: 1.0.0
 * Author: E7G
 * License: MIT
 * Text Domain: interactive-image-map
 */

// 防止直接访问
if (!defined('ABSPATH')) {
    exit;
}

// 定义插件常量
define('IIM_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('IIM_PLUGIN_URL', plugin_dir_url(__FILE__));
define('IIM_VERSION', '1.0.0');

// 包含必要的文件
require_once IIM_PLUGIN_DIR . 'includes/class-iim-activator.php';
require_once IIM_PLUGIN_DIR . 'includes/class-iim-deactivator.php';
require_once IIM_PLUGIN_DIR . 'includes/class-iim-post-types.php';
require_once IIM_PLUGIN_DIR . 'includes/class-iim-shortcode.php';
require_once IIM_PLUGIN_DIR . 'includes/class-iim-updater.php';
require_once IIM_PLUGIN_DIR . 'admin/class-iim-admin.php';
require_once IIM_PLUGIN_DIR . 'public/class-iim-public.php';

// 激活插件
register_activation_hook(__FILE__, array('IIM_Activator', 'activate'));

// 停用插件
register_deactivation_hook(__FILE__, array('IIM_Deactivator', 'deactivate'));

// 初始化插件
function iim_init() {
    // 检查并更新数据库
    iim_update_database();
    
    $shortcode = new IIM_Shortcode();
    $shortcode->register();
    
    if (is_admin()) {
        $admin = new IIM_Admin();
        $admin->init();
    } else {
        $public = new IIM_Public();
        $public->init();
    }
}
add_action('plugins_loaded', 'iim_init');

// 在init钩子中注册自定义文章类型
function iim_register_post_types() {
    $post_types = new IIM_Post_Types();
    $post_types->register();
}
add_action('init', 'iim_register_post_types');

// 添加模板过滤器
function iim_template_include($template) {
    if (get_post_type() == 'iim_image') {
        // 检查主题目录中是否有自定义模板
        $theme_template = locate_template(array('single-iim_image.php'));
        
        if ($theme_template) {
            return $theme_template;
        } else {
            // 使用插件默认模板
            return IIM_PLUGIN_DIR . 'templates/single-iim_image.php';
        }
    }
    
    return $template;
}
add_filter('template_include', 'iim_template_include');