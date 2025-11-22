<?php
/**
 * 自定义文章类型类
 */

class IIM_Post_Types {
    /**
     * 注册自定义文章类型
     */
    public function register() {
        // 注册交互式图片文章类型
        register_post_type('iim_image', array(
            'labels' => array(
                'name' => __('交互式图片', 'interactive-image-map'),
                'singular_name' => __('交互式图片', 'interactive-image-map'),
                'menu_name' => __('交互式图片', 'interactive-image-map'),
                'name_admin_bar' => __('交互式图片', 'interactive-image-map'),
                'add_new' => __('添加新图片', 'interactive-image-map'),
                'add_new_item' => __('添加新交互式图片', 'interactive-image-map'),
                'new_item' => __('新交互式图片', 'interactive-image-map'),
                'edit_item' => __('编辑交互式图片', 'interactive-image-map'),
                'view_item' => __('查看交互式图片', 'interactive-image-map'),
                'all_items' => __('所有交互式图片', 'interactive-image-map'),
                'search_items' => __('搜索交互式图片', 'interactive-image-map'),
                'not_found' => __('未找到交互式图片', 'interactive-image-map'),
                'not_found_in_trash' => __('回收站中未找到交互式图片', 'interactive-image-map'),
            ),
            'public' => true,
            'has_archive' => true,
            'supports' => array('title', 'thumbnail'),
            'menu_icon' => 'dashicons-format-image',
            'rewrite' => array('slug' => 'interactive-image'),
            'show_in_rest' => true,
        ));
    }
}