<?php
/**
 * Hero Section Block Template
 */

$hero_title = get_field('hero_title');
$hero_subtitle = get_field('hero_subtitle');
$hero_background = get_field('hero_background');
$hero_cta_text = get_field('hero_cta_text');
$hero_cta_link = get_field('hero_cta_link');

$bg_style = '';
if ($hero_background) {
    $bg_style = 'background-image: url(' . esc_url($hero_background['url']) . ');';
}

$block_classes = 'hero-section';
if (!empty($block['className'])) {
    $block_classes .= ' ' . $block['className'];
}
if (!empty($block['align'])) {
    $block_classes .= ' align' . $block['align'];
}
?>

<section class="<?php echo esc_attr($block_classes); ?>" style="<?php echo $bg_style; ?>">
    <div class="hero-overlay">
        <div class="container">
            <div class="hero-content">
                <?php if ($hero_title) : ?>
                    <h1 class="hero-title"><?php echo esc_html($hero_title); ?></h1>
                <?php endif; ?>
                
                <?php if ($hero_subtitle) : ?>
                    <p class="hero-subtitle"><?php echo esc_html($hero_subtitle); ?></p>
                <?php endif; ?>
                
                <?php if ($hero_cta_text && $hero_cta_link) : ?>
                    <div class="hero-cta">
                        <a href="<?php echo esc_url($hero_cta_link['url']); ?>" 
                           class="hero-button"
                           <?php if (!empty($hero_cta_link['target'])) echo 'target="' . esc_attr($hero_cta_link['target']) . '"'; ?>>
                            <?php echo esc_html($hero_cta_text); ?>
                        </a>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </div>
</section>
