<?php
/**
 * {{THEME_NAME}} functions and definitions
 */

if (!defined('ABSPATH')) {
    exit;
}

// Theme version
define('{{THEME_CONSTANT}}_VERSION', '1.0.0');

/**
 * Theme setup
 */
function {{THEME_FUNCTION_PREFIX}}_setup() {
    // Make theme available for translation
    load_theme_textdomain('{{THEME_SLUG}}', get_template_directory() . '/languages');

    // Add theme support
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('html5', array(
        'search-form',
        'comment-form', 
        'comment-list',
        'gallery',
        'caption',
        'style',
        'script'
    ));
    add_theme_support('customize-selective-refresh-widgets');
    add_theme_support('align-wide');
    add_theme_support('responsive-embeds');
    add_theme_support('editor-styles');
    add_theme_support('wp-block-styles');

    // Register navigation menus
    register_nav_menus(array(
        'primary' => __('Primary Menu', '{{THEME_SLUG}}'),
        'footer'  => __('Footer Menu', '{{THEME_SLUG}}'),
    ));

    // Add custom image sizes
    add_image_size('hero-image', 1920, 800, true);
    add_image_size('feature-thumb', 400, 300, true);
    add_image_size('testimonial-thumb', 120, 120, true);
}
add_action('after_setup_theme', '{{THEME_FUNCTION_PREFIX}}_setup');

/**
 * Enqueue scripts and styles
 */
function {{THEME_FUNCTION_PREFIX}}_scripts() {
    // Main stylesheet
    wp_enqueue_style('{{THEME_SLUG}}-style', get_stylesheet_uri(), array(), time());
    
    // Compiled SCSS styles
    wp_enqueue_style('{{THEME_SLUG}}-compiled', get_template_directory_uri() . '/assets/css/style.css', array(), time());
    
    // Enhanced functionality styles
    wp_enqueue_style('{{THEME_SLUG}}-enhanced', get_template_directory_uri() . '/assets/css/enhanced.css', array(), time());
    
    // Block styles
    wp_enqueue_style('{{THEME_SLUG}}-blocks', get_template_directory_uri() . '/assets/css/blocks.css', array(), time());
    
    // Main JavaScript
    wp_enqueue_script('{{THEME_SLUG}}-script', get_template_directory_uri() . '/assets/js/main.js', array('jquery'), time(), true);
    
    // Localize script
    wp_localize_script('{{THEME_SLUG}}-script', '{{THEME_FUNCTION_PREFIX}}_ajax', array(
        'ajax_url' => admin_url('admin-ajax.php'),
        'nonce'    => wp_create_nonce('{{THEME_SLUG}}_nonce'),
    ));
    
    // Comment reply script
    if (is_singular() && comments_open() && get_option('thread_comments')) {
        wp_enqueue_script('comment-reply');
    }
}
add_action('wp_enqueue_scripts', '{{THEME_FUNCTION_PREFIX}}_scripts');

/**
 * Register ACF Blocks
 */
function {{THEME_FUNCTION_PREFIX}}_register_acf_blocks() {
    if (!function_exists('acf_register_block_type')) {
        return;
    }

    // Get all ACF blocks from blocks directory
    $blocks_dir = get_template_directory() . '/blocks/';
    $blocks_uri = get_template_directory_uri() . '/blocks/';
    
    if (is_dir($blocks_dir)) {
        $blocks = array_diff(scandir($blocks_dir), array('..', '.'));

        foreach ($blocks as $block) {
            if (is_dir($blocks_dir . $block)) {
                $block_json_file = $blocks_dir . $block . '/block.json';
                if (file_exists($block_json_file)) {
                    $block_json = json_decode(file_get_contents($block_json_file), true);
                    
                    // Register block CSS first
                    $css_file = $blocks_dir . $block . '/' . $block . '.css';
                    if (file_exists($css_file)) {
                        wp_register_style(
                            '{{THEME_SLUG}}-' . $block . '-css',
                            $blocks_uri . $block . '/' . $block . '.css',
                            array(),
                            time()
                        );
                    }
                    
                    $block_json = json_decode(file_get_contents($block_json_file), true);
                    
                    // Register ACF block type
                    acf_register_block_type(array(
                        'name'              => str_replace('{{THEME_SLUG}}/', '', $block_json['name']),
                        'title'             => $block_json['title'],
                        'description'       => $block_json['description'],
                        'category'          => $block_json['category'],
                        'icon'              => $block_json['icon'],
                        'keywords'          => $block_json['keywords'],
                        'render_template'   => $blocks_dir . $block . '/' . $block . '.php',
                        'mode'              => 'preview',
                        'supports'          => $block_json['supports'] ?? array(
                            'align' => array('full', 'wide'),
                            'jsx' => true
                        )
                    ));
                }
            }
        }
    }
}
add_action('acf/init', '{{THEME_FUNCTION_PREFIX}}_register_acf_blocks');

/**
 * Add custom block categories
 */
function {{THEME_FUNCTION_PREFIX}}_block_categories($categories) {
    return array_merge(
        array(
            array(
                'slug'  => '{{THEME_SLUG}}',
                'title' => __('{{THEME_NAME}} Blocks', '{{THEME_SLUG}}'),
            ),
        ),
        $categories
    );
}
add_filter('block_categories_all', '{{THEME_FUNCTION_PREFIX}}_block_categories');

// Include additional files
require get_template_directory() . '/inc/customizer.php';
require get_template_directory() . '/inc/template-functions.php';

// Include blocks.php only if it exists (for Gutenberg blocks)
$blocks_file = get_template_directory() . '/inc/blocks.php';
if (file_exists($blocks_file)) {
    require $blocks_file;
}
