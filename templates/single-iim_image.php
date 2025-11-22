<?php
/**
 * 单个交互式图片文章模板
 */

get_header(); ?>

<div id="primary" class="content-area">
    <main id="main" class="site-main">
        <?php while (have_posts()) : the_post(); ?>
            <article id="post-<?php the_ID(); ?>" <?php post_class('iim-article'); ?>>
                <header class="entry-header">
                    <?php the_title('<h1 class="entry-title">', '</h1>'); ?>
                </header><!-- .entry-header -->
                
                <div class="entry-content">
                    <?php
                    // 获取特色图片ID
                    $image_id = get_post_thumbnail_id(get_the_ID());
                    
                    if ($image_id) {
                        // 使用shortcode显示交互式图片
                        echo do_shortcode('[interactive_image id="' . $image_id . '"]');
                    } else {
                        echo '<p>' . __('请设置特色图片以显示交互式图片', 'interactive-image-map') . '</p>';
                    }
                    
                    // 显示文章内容（如果有）
                    the_content();
                    ?>
                </div><!-- .entry-content -->
                
                <footer class="entry-footer">
                    <?php
                    // 显示文章元信息
                    iim_posted_on();
                    iim_posted_by();
                    ?>
                </footer><!-- .entry-footer -->
            </article><!-- #post-<?php the_ID(); ?> -->
            
            <?php
            // 如果启用了评论，显示评论部分
            if (comments_open() || get_comments_number()) :
                comments_template();
            endif;
            ?>
            
        <?php endwhile; // End of the loop. ?>
    </main><!-- #main -->
</div><!-- #primary -->

<?php
get_sidebar();
get_footer();

/**
 * 显示文章发布日期
 */
function iim_posted_on() {
    $time_string = '<time class="entry-date published updated" datetime="%1$s">%2$s</time>';
    if (get_the_time('U') !== get_the_modified_time('U')) {
        $time_string = '<time class="entry-date published" datetime="%1$s">%2$s</time><time class="updated" datetime="%3$s">%4$s</time>';
    }
    
    $time_string = sprintf(
        $time_string,
        esc_attr(get_the_date(DATE_W3C)),
        esc_html(get_the_date()),
        esc_attr(get_the_modified_date(DATE_W3C)),
        esc_html(get_the_modified_date())
    );
    
    $posted_on = sprintf(
        /* translators: %s: post date. */
        esc_html_x('Posted on %s', 'post date', 'interactive-image-map'),
        '<a href="' . esc_url(get_permalink()) . '" rel="bookmark">' . $time_string . '</a>'
    );
    
    echo '<span class="posted-on">' . $posted_on . '</span>';
}

/**
 * 显示文章作者
 */
function iim_posted_by() {
    $byline = sprintf(
        /* translators: %s: post author. */
        esc_html_x('by %s', 'post author', 'interactive-image-map'),
        '<span class="author vcard"><a class="url fn n" href="' . esc_url(get_author_posts_url(get_the_author_meta('ID'))) . '">' . esc_html(get_the_author()) . '</a></span>'
    );
    
    echo '<span class="byline"> ' . $byline . '</span>';
}