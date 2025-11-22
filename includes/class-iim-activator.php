<?php
/**
 * 激活插件类
 */

class IIM_Activator {
    /**
     * 激活插件时执行的操作
     */
    public static function activate() {
        // 创建必要的数据库表
        global $wpdb;
        
        $table_name = $wpdb->prefix . 'iim_zones';
        
        $charset_collate = $wpdb->get_charset_collate();
        
        $sql = "CREATE TABLE $table_name (
            id mediumint(9) NOT NULL AUTO_INCREMENT,
            image_id bigint(20) UNSIGNED NOT NULL,
            zone_name varchar(100) NOT NULL,
            coordinates text NOT NULL,
            shape_type varchar(20) NOT NULL DEFAULT 'polygon',
            post_id bigint(20) UNSIGNED NOT NULL,
            created_at datetime DEFAULT '0000-00-00 00:00:00' NOT NULL,
            updated_at datetime DEFAULT '0000-00-00 00:00:00' NOT NULL,
            PRIMARY KEY  (id),
            KEY image_id (image_id),
            KEY post_id (post_id)
        ) $charset_collate;";
        
        require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
        dbDelta($sql);
        
        // 设置默认选项
        add_option('iim_version', IIM_VERSION);
        
        // 刷新重写规则
        flush_rewrite_rules();
    }
}