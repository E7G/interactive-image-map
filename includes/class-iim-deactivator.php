<?php
/**
 * 停用插件类
 */

class IIM_Deactivator {
    /**
     * 停用插件时执行的操作
     */
    public static function deactivate() {
        // 刷新重写规则
        flush_rewrite_rules();
    }
}