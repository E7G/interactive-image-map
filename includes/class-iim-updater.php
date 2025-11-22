<?php
/**
 * 数据库更新脚本
 * 用于为现有的区域添加shape_type字段
 */

// 防止直接访问
if (!defined('ABSPATH')) {
    exit;
}

// 检查是否需要更新数据库
function iim_update_database() {
    global $wpdb;
    
    $table_name = $wpdb->prefix . 'iim_zones';
    
    // 检查shape_type字段是否存在
    $column_exists = $wpdb->get_results($wpdb->prepare(
        "SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = %s AND TABLE_NAME = %s AND COLUMN_NAME = 'shape_type'",
        DB_NAME,
        $table_name
    ));
    
    // 如果字段不存在，添加它
    if (empty($column_exists)) {
        $wpdb->query(
            "ALTER TABLE $table_name ADD COLUMN shape_type varchar(20) NOT NULL DEFAULT 'polygon'"
        );
        
        // 更新现有记录的shape_type为polygon
        $wpdb->query(
            "UPDATE $table_name SET shape_type = 'polygon' WHERE shape_type IS NULL OR shape_type = ''"
        );
        
        return true;
    }
    
    return false;
}

// 执行更新
if (isset($_GET['iim_update_db']) && $_GET['iim_update_db'] == '1') {
    $updated = iim_update_database();
    
    if ($updated) {
        echo '<div class="notice notice-success"><p>数据库更新成功！已添加shape_type字段。</p></div>';
    } else {
        echo '<div class="notice notice-info"><p>数据库已是最新版本，无需更新。</p></div>';
    }
}
?>