<?php
/**
 * 示例页面 - 展示如何使用交互式图片shortcode
 */

// 获取头部
get_header(); ?>

<div id="primary" class="content-area">
    <main id="main" class="site-main">
        <article class="page type-page status-publish hentry">
            <header class="entry-header">
                <h1 class="entry-title">交互式图片示例</h1>
            </header><!-- .entry-header -->
            
            <div class="entry-content">
                <h2>什么是交互式图片？</h2>
                <p>交互式图片是一种可以让用户点击图片上不同区域，查看相关内容的图片。通过我们的插件，您可以轻松创建这种交互式体验。</p>
                
                <h2>如何使用</h2>
                <p>使用以下shortcode在您的页面或文章中嵌入交互式图片：</p>
                <pre><code>[interactive_image id="图片ID"]</code></pre>
                
                <p>您还可以指定图片的尺寸：</p>
                <pre><code>[interactive_image id="图片ID" width="600" height="400"]</code></pre>
                
                <h2>示例</h2>
                <p>下面是一个交互式图片的示例（请确保已创建交互区域）：</p>
                
                <?php
                // 获取第一张已上传的图片作为示例
                $args = array(
                    'post_type' => 'attachment',
                    'post_mime_type' => 'image',
                    'post_status' => 'inherit',
                    'posts_per_page' => 1,
                    'orderby' => 'date',
                    'order' => 'DESC'
                );
                
                $images = get_posts($args);
                
                if ($images) {
                    $first_image = $images[0];
                    echo do_shortcode('[interactive_image id="' . $first_image->ID . '" width="100%"]');
                    echo '<p><small>示例图片ID: ' . $first_image->ID . '</small></p>';
                } else {
                    echo '<p>尚未上传任何图片。请先上传图片，然后创建交互区域。</p>';
                }
                ?>
                
                <h2>创建交互式图片文章</h2>
                <p>您也可以创建一个专门的交互式图片文章：</p>
                <ol>
                    <li>在WordPress后台，点击"交互式图片" -> "添加新项"</li>
                    <li>设置标题</li>
                    <li>设置特色图片（这将是您的交互式图片）</li>
                    <li>在"交互区域设置"中，点击图片上的不同区域，创建可点击的区域</li>
                    <li>为每个区域关联相应的文章</li>
                    <li>发布文章</li>
                </ol>
                
                <p>发布后，您可以直接访问这篇文章，它将显示为交互式图片。</p>
            </div><!-- .entry-content -->
        </article><!-- #post-<?php the_ID(); ?> -->
    </main><!-- #main -->
</div><!-- #primary -->

<?php
get_sidebar();
get_footer();