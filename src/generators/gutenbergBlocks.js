const fs = require('fs').promises;
const path = require('path');

class GutenbergBlocksGenerator {
    constructor(themePath, themeName, themeSlug, themeFunctionPrefix, themeConstant, templatesPath) {
        this.themePath = themePath;
        this.themeName = themeName;
        this.themeSlug = themeSlug;
        this.themeFunctionPrefix = themeFunctionPrefix;
        this.themeConstant = themeConstant;
        this.templatesPath = templatesPath;
    }

    async generateGutenbergBlocks() {
        console.log('🧱 Generating Gutenberg blocks...');
        
        const blocks = [
            {
                name: 'call-to-action',
                title: 'Call to Action',
                icon: 'megaphone',
                category: this.themeSlug,
                description: 'A customizable call-to-action block with button.',
                keywords: ['cta', 'button', 'action'],
                attributes: {
                    title: { type: 'string', default: '' },
                    content: { type: 'string', default: '' },
                    buttonText: { type: 'string', default: 'Learn More' },
                    buttonUrl: { type: 'string', default: '' },
                    backgroundColor: { type: 'string', default: '#007cba' },
                    textColor: { type: 'string', default: '#ffffff' }
                }
            },
            {
                name: 'image-text',
                title: 'Image with Text',
                icon: 'align-left',
                category: this.themeSlug,
                description: 'Display an image alongside text content.',
                keywords: ['image', 'text', 'content'],
                attributes: {
                    imageUrl: { type: 'string', default: '' },
                    imageAlt: { type: 'string', default: '' },
                    title: { type: 'string', default: '' },
                    content: { type: 'string', default: '' },
                    imagePosition: { type: 'string', default: 'left' }
                }
            },
            {
                name: 'pricing-card',
                title: 'Pricing Card',
                icon: 'money-alt',
                category: this.themeSlug,
                description: 'Display pricing information in a card format.',
                keywords: ['pricing', 'price', 'card'],
                attributes: {
                    title: { type: 'string', default: '' },
                    price: { type: 'string', default: '' },
                    period: { type: 'string', default: 'month' },
                    features: { type: 'array', default: [] },
                    buttonText: { type: 'string', default: 'Get Started' },
                    buttonUrl: { type: 'string', default: '' },
                    featured: { type: 'boolean', default: false }
                }
            }
        ];

        // Create blocks directory in theme
        const blocksPath = 'src/blocks';
        await fs.mkdir(path.join(this.themePath, blocksPath), { recursive: true });

        for (const block of blocks) {
            await this.generateBlock(block);
        }

        // Generate blocks registration file
        await this.generateBlocksRegistration(blocks);
    }

    async generateBlock(blockConfig) {
        const blockPath = `src/blocks/${blockConfig.name}`;
        
        // Create block directory
        await fs.mkdir(path.join(this.themePath, blockPath), { recursive: true });
        
        // Generate block.json
        const blockJson = {
            "$schema": "https://schemas.wp.org/trunk/block.json",
            "apiVersion": 3,
            "name": `${this.themeSlug}/${blockConfig.name}`,
            "version": "1.0.0",
            "title": blockConfig.title,
            "category": blockConfig.category,
            "icon": blockConfig.icon,
            "description": blockConfig.description,
            "keywords": blockConfig.keywords,
            "attributes": blockConfig.attributes,
            "textdomain": this.themeSlug,
            "editorScript": `file:./${blockConfig.name}.js`,
            "editorStyle": `file:./${blockConfig.name}-editor.css`,
            "style": `file:./${blockConfig.name}.css`,
            "render": `file:./${blockConfig.name}.php`
        };

        await this.writeFile(`${blockPath}/block.json`, JSON.stringify(blockJson, null, 2));

        // Generate PHP render template
        await this.writeFile(`${blockPath}/${blockConfig.name}.php`, this.getBlockPHP(blockConfig));

        // Generate CSS styles
        await this.writeFile(`${blockPath}/${blockConfig.name}.css`, this.getBlockCSS(blockConfig));
        await this.writeFile(`${blockPath}/${blockConfig.name}-editor.css`, this.getBlockEditorCSS(blockConfig));

        // Generate JavaScript for editor
        await this.writeFile(`${blockPath}/${blockConfig.name}.js`, this.getBlockJS(blockConfig));
    }

    async generateBlocksRegistration(blocks) {
        const registrationCode = `<?php
/**
 * Register Gutenberg Blocks
 */

function ${this.themeFunctionPrefix}_register_blocks() {
    // Register block categories
    add_filter('block_categories_all', '${this.themeFunctionPrefix}_block_categories');
    
${blocks.map(block => `    // Register ${block.title} block
    register_block_type(get_template_directory() . '/src/blocks/${block.name}');`).join('\n')}
}
add_action('init', '${this.themeFunctionPrefix}_register_blocks');

/**
 * Add custom block categories
 */
function ${this.themeFunctionPrefix}_block_categories($categories) {
    return array_merge(
        array(
            array(
                'slug'  => '${this.themeSlug}',
                'title' => __('${this.themeName} Blocks', '${this.themeSlug}'),
                'icon'  => 'admin-customizer',
            ),
        ),
        $categories
    );
}

/**
 * Enqueue block assets
 */
function ${this.themeFunctionPrefix}_enqueue_block_assets() {
    $blocks_dir = get_template_directory() . '/src/blocks/';
    $blocks_uri = get_template_directory_uri() . '/src/blocks/';
    
    if (is_dir($blocks_dir)) {
        $blocks = array_diff(scandir($blocks_dir), array('..', '.'));

        foreach ($blocks as $block) {
            if (is_dir($blocks_dir . $block)) {
                // Enqueue block CSS
                $css_file = $blocks_dir . $block . '/' . $block . '.css';
                if (file_exists($css_file)) {
                    wp_enqueue_style(
                        '${this.themeSlug}-block-' . $block,
                        $blocks_uri . $block . '/' . $block . '.css',
                        array(),
                        time()
                    );
                }
                
                // Enqueue block editor CSS
                $editor_css_file = $blocks_dir . $block . '/' . $block . '-editor.css';
                if (file_exists($editor_css_file)) {
                    wp_enqueue_style(
                        '${this.themeSlug}-block-' . $block . '-editor',
                        $blocks_uri . $block . '/' . $block . '-editor.css',
                        array('wp-edit-blocks'),
                        time()
                    );
                }
            }
        }
    }
}
add_action('enqueue_block_assets', '${this.themeFunctionPrefix}_enqueue_block_assets');

/**
 * Disable theme.json and full site editing features
 */
function ${this.themeFunctionPrefix}_disable_fse_features() {
    // Remove theme.json support
    remove_theme_support('block-templates');
    remove_theme_support('block-template-parts');
    
    // Disable site editor
    remove_action('admin_menu', '_wp_admin_bar_edit_site_menu');
}
add_action('after_setup_theme', '${this.themeFunctionPrefix}_disable_fse_features', 20);
`;

        await this.writeFile('inc/blocks.php', registrationCode);
    }

    getBlockPHP(blockConfig) {
        switch (blockConfig.name) {
            case 'call-to-action':
                return `<?php
/**
 * Call to Action Block Template
 *
 * @param array $attributes Block attributes
 * @param string $content Block content
 * @param WP_Block $block Block instance
 */

$title = $attributes['title'] ?? '';
$content_text = $attributes['content'] ?? '';
$button_text = $attributes['buttonText'] ?? 'Learn More';
$button_url = $attributes['buttonUrl'] ?? '';
$bg_color = $attributes['backgroundColor'] ?? '#007cba';
$text_color = $attributes['textColor'] ?? '#ffffff';

$block_classes = 'wp-block-${this.themeSlug}-call-to-action';
if (!empty($block['className'])) {
    $block_classes .= ' ' . $block['className'];
}
?>

<div class="<?php echo esc_attr($block_classes); ?>" style="background-color: <?php echo esc_attr($bg_color); ?>; color: <?php echo esc_attr($text_color); ?>;">
    <div class="cta-content">
        <?php if (!empty($title)): ?>
            <h2 class="cta-title"><?php echo esc_html($title); ?></h2>
        <?php endif; ?>
        
        <?php if (!empty($content_text)): ?>
            <div class="cta-text">
                <?php echo wp_kses_post(wpautop($content_text)); ?>
            </div>
        <?php endif; ?>
        
        <?php if (!empty($button_text) && !empty($button_url)): ?>
            <div class="cta-button-wrapper">
                <a href="<?php echo esc_url($button_url); ?>" class="cta-button">
                    <?php echo esc_html($button_text); ?>
                </a>
            </div>
        <?php endif; ?>
    </div>
</div>`;

            case 'image-text':
                return `<?php
/**
 * Image with Text Block Template
 *
 * @param array $attributes Block attributes
 * @param string $content Block content
 * @param WP_Block $block Block instance
 */

$image_url = $attributes['imageUrl'] ?? '';
$image_alt = $attributes['imageAlt'] ?? '';
$title = $attributes['title'] ?? '';
$content_text = $attributes['content'] ?? '';
$image_position = $attributes['imagePosition'] ?? 'left';

$block_classes = 'wp-block-${this.themeSlug}-image-text image-position-' . $image_position;
if (!empty($block['className'])) {
    $block_classes .= ' ' . $block['className'];
}
?>

<div class="<?php echo esc_attr($block_classes); ?>">
    <?php if (!empty($image_url)): ?>
        <div class="image-wrapper">
            <img src="<?php echo esc_url($image_url); ?>" alt="<?php echo esc_attr($image_alt); ?>" />
        </div>
    <?php endif; ?>
    
    <div class="text-wrapper">
        <?php if (!empty($title)): ?>
            <h3 class="block-title"><?php echo esc_html($title); ?></h3>
        <?php endif; ?>
        
        <?php if (!empty($content_text)): ?>
            <div class="block-content">
                <?php echo wp_kses_post(wpautop($content_text)); ?>
            </div>
        <?php endif; ?>
    </div>
</div>`;

            case 'pricing-card':
                return `<?php
/**
 * Pricing Card Block Template
 *
 * @param array $attributes Block attributes
 * @param string $content Block content
 * @param WP_Block $block Block instance
 */

$title = $attributes['title'] ?? '';
$price = $attributes['price'] ?? '';
$period = $attributes['period'] ?? 'month';
$features = $attributes['features'] ?? array();
$button_text = $attributes['buttonText'] ?? 'Get Started';
$button_url = $attributes['buttonUrl'] ?? '';
$featured = $attributes['featured'] ?? false;

$block_classes = 'wp-block-${this.themeSlug}-pricing-card';
if ($featured) {
    $block_classes .= ' featured';
}
if (!empty($block['className'])) {
    $block_classes .= ' ' . $block['className'];
}
?>

<div class="<?php echo esc_attr($block_classes); ?>">
    <?php if ($featured): ?>
        <div class="featured-badge">
            <?php _e('Most Popular', '${this.themeSlug}'); ?>
        </div>
    <?php endif; ?>
    
    <div class="pricing-header">
        <?php if (!empty($title)): ?>
            <h3 class="pricing-title"><?php echo esc_html($title); ?></h3>
        <?php endif; ?>
        
        <?php if (!empty($price)): ?>
            <div class="pricing-price">
                <span class="price-amount"><?php echo esc_html($price); ?></span>
                <span class="price-period">/ <?php echo esc_html($period); ?></span>
            </div>
        <?php endif; ?>
    </div>
    
    <?php if (!empty($features)): ?>
        <ul class="pricing-features">
            <?php foreach ($features as $feature): ?>
                <li><?php echo esc_html($feature); ?></li>
            <?php endforeach; ?>
        </ul>
    <?php endif; ?>
    
    <?php if (!empty($button_text) && !empty($button_url)): ?>
        <div class="pricing-button-wrapper">
            <a href="<?php echo esc_url($button_url); ?>" class="pricing-button">
                <?php echo esc_html($button_text); ?>
            </a>
        </div>
    <?php endif; ?>
</div>`;

            default:
                return `<?php
/**
 * ${blockConfig.title} Block Template
 *
 * @param array $attributes Block attributes
 * @param string $content Block content
 * @param WP_Block $block Block instance
 */

$block_classes = 'wp-block-${this.themeSlug}-${blockConfig.name}';
if (!empty($block['className'])) {
    $block_classes .= ' ' . $block['className'];
}
?>

<div class="<?php echo esc_attr($block_classes); ?>">
    <p>This is a ${blockConfig.title} block. Customize this template.</p>
</div>`;
        }
    }

    getBlockCSS(blockConfig) {
        switch (blockConfig.name) {
            case 'call-to-action':
                return `/* Call to Action Block */
.wp-block-${this.themeSlug}-call-to-action {
    padding: 3rem 2rem;
    text-align: center;
    border-radius: 8px;
    margin: 2rem 0;
}

.wp-block-${this.themeSlug}-call-to-action .cta-title {
    font-size: 2rem;
    margin-bottom: 1rem;
    font-weight: bold;
}

.wp-block-${this.themeSlug}-call-to-action .cta-text {
    font-size: 1.1rem;
    margin-bottom: 2rem;
    opacity: 0.9;
}

.wp-block-${this.themeSlug}-call-to-action .cta-button {
    display: inline-block;
    padding: 12px 30px;
    background: rgba(255, 255, 255, 0.2);
    color: inherit;
    text-decoration: none;
    border-radius: 25px;
    font-weight: 600;
    transition: all 0.3s ease;
    border: 2px solid currentColor;
}

.wp-block-${this.themeSlug}-call-to-action .cta-button:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-2px);
}`;

            case 'image-text':
                return `/* Image with Text Block */
.wp-block-${this.themeSlug}-image-text {
    display: flex;
    align-items: center;
    gap: 2rem;
    margin: 2rem 0;
}

.wp-block-${this.themeSlug}-image-text.image-position-right {
    flex-direction: row-reverse;
}

.wp-block-${this.themeSlug}-image-text .image-wrapper {
    flex: 1;
}

.wp-block-${this.themeSlug}-image-text .image-wrapper img {
    width: 100%;
    height: auto;
    border-radius: 8px;
}

.wp-block-${this.themeSlug}-image-text .text-wrapper {
    flex: 1;
}

.wp-block-${this.themeSlug}-image-text .block-title {
    font-size: 1.5rem;
    margin-bottom: 1rem;
    color: #2c3e50;
}

@media (max-width: 768px) {
    .wp-block-${this.themeSlug}-image-text,
    .wp-block-${this.themeSlug}-image-text.image-position-right {
        flex-direction: column;
    }
}`;

            case 'pricing-card':
                return `/* Pricing Card Block */
.wp-block-${this.themeSlug}-pricing-card {
    position: relative;
    background: #ffffff;
    border: 2px solid #e1e5e9;
    border-radius: 12px;
    padding: 2rem;
    text-align: center;
    margin: 1rem;
    transition: all 0.3s ease;
}

.wp-block-${this.themeSlug}-pricing-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.wp-block-${this.themeSlug}-pricing-card.featured {
    border-color: #007cba;
    transform: scale(1.05);
}

.wp-block-${this.themeSlug}-pricing-card .featured-badge {
    position: absolute;
    top: -10px;
    left: 50%;
    transform: translateX(-50%);
    background: #007cba;
    color: white;
    padding: 5px 20px;
    border-radius: 15px;
    font-size: 0.8rem;
    font-weight: bold;
}

.wp-block-${this.themeSlug}-pricing-card .pricing-title {
    font-size: 1.5rem;
    margin-bottom: 1rem;
    color: #2c3e50;
}

.wp-block-${this.themeSlug}-pricing-card .pricing-price {
    margin-bottom: 2rem;
}

.wp-block-${this.themeSlug}-pricing-card .price-amount {
    font-size: 3rem;
    font-weight: bold;
    color: #007cba;
}

.wp-block-${this.themeSlug}-pricing-card .price-period {
    color: #666;
    font-size: 1rem;
}

.wp-block-${this.themeSlug}-pricing-card .pricing-features {
    list-style: none;
    margin-bottom: 2rem;
}

.wp-block-${this.themeSlug}-pricing-card .pricing-features li {
    padding: 0.5rem 0;
    border-bottom: 1px solid #f0f0f0;
}

.wp-block-${this.themeSlug}-pricing-card .pricing-features li:last-child {
    border-bottom: none;
}

.wp-block-${this.themeSlug}-pricing-card .pricing-button {
    display: inline-block;
    padding: 12px 30px;
    background: #007cba;
    color: white;
    text-decoration: none;
    border-radius: 25px;
    font-weight: 600;
    transition: all 0.3s ease;
}

.wp-block-${this.themeSlug}-pricing-card .pricing-button:hover {
    background: #005a87;
    transform: translateY(-2px);
}`;

            default:
                return `/* ${blockConfig.title} Block */
.wp-block-${this.themeSlug}-${blockConfig.name} {
    padding: 2rem;
    margin: 2rem 0;
    border: 1px solid #e1e5e9;
    border-radius: 8px;
}`;
        }
    }

    getBlockEditorCSS(blockConfig) {
        return `/* ${blockConfig.title} Block - Editor Styles */
.wp-block-${this.themeSlug}-${blockConfig.name} {
    border: 2px dashed #ddd;
    padding: 1rem;
    margin: 1rem 0;
}

.wp-block-${this.themeSlug}-${blockConfig.name}:hover {
    border-color: #007cba;
}`;
    }

    getBlockJS(blockConfig) {
        const attributesJS = Object.entries(blockConfig.attributes)
            .map(([key, config]) => `                ${key}: {
                    type: '${config.type}',
                    default: ${JSON.stringify(config.default)}
                }`)
            .join(',\n');

        return `/**
 * ${blockConfig.title} Block Editor JavaScript
 */

(function() {
    const { registerBlockType } = wp.blocks;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, TextareaControl, ToggleControl, SelectControl } = wp.components;
    const { useState } = wp.element;

    registerBlockType('${this.themeSlug}/${blockConfig.name}', {
        title: '${blockConfig.title}',
        icon: '${blockConfig.icon}',
        category: '${this.themeSlug}',
        attributes: {
${attributesJS}
        },
        
        edit: function(props) {
            const { attributes, setAttributes } = props;
            const blockProps = useBlockProps();
            
            return wp.element.createElement(
                'div',
                blockProps,
                [
                    wp.element.createElement(
                        InspectorControls,
                        { key: 'inspector' },
                        wp.element.createElement(
                            PanelBody,
                            { title: '${blockConfig.title} Settings', initialOpen: true },
                            ${this.getBlockControls(blockConfig)}
                        )
                    ),
                    wp.element.createElement(
                        'div',
                        { 
                            key: 'preview',
                            className: 'block-preview',
                            style: { 
                                padding: '20px', 
                                border: '2px dashed #ddd',
                                textAlign: 'center'
                            }
                        },
                        wp.element.createElement(
                            'h3',
                            null,
                            '${blockConfig.title} Block'
                        ),
                        wp.element.createElement(
                            'p',
                            null,
                            'This block will render on the frontend. Use the sidebar to configure settings.'
                        )
                    )
                ]
            );
        },
        
        save: function() {
            // Return null since we're using PHP render
            return null;
        }
    });
})();`;
    }

    getBlockControls(blockConfig) {
        const controls = [];
        
        Object.entries(blockConfig.attributes).forEach(([key, config]) => {
            switch (config.type) {
                case 'string':
                    if (key.includes('content') || key.includes('description')) {
                        controls.push(`wp.element.createElement(
                            TextareaControl,
                            {
                                label: '${this.capitalize(key.replace(/([A-Z])/g, ' $1'))}',
                                value: attributes.${key},
                                onChange: function(value) { setAttributes({ ${key}: value }); }
                            }
                        )`);
                    } else {
                        controls.push(`wp.element.createElement(
                            TextControl,
                            {
                                label: '${this.capitalize(key.replace(/([A-Z])/g, ' $1'))}',
                                value: attributes.${key},
                                onChange: function(value) { setAttributes({ ${key}: value }); }
                            }
                        )`);
                    }
                    break;
                case 'boolean':
                    controls.push(`wp.element.createElement(
                        ToggleControl,
                        {
                            label: '${this.capitalize(key.replace(/([A-Z])/g, ' $1'))}',
                            checked: attributes.${key},
                            onChange: function(value) { setAttributes({ ${key}: value }); }
                        }
                    )`);
                    break;
            }
        });

        return '[' + controls.join(',\n                            ') + ']';
    }

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    async writeFile(relativePath, content) {
        const fullPath = path.join(this.themePath, relativePath);
        await fs.writeFile(fullPath, content, 'utf8');
    }
}

module.exports = GutenbergBlocksGenerator;
