const fs = require('fs').promises;
const path = require('path');

class ACFBlocksGenerator {
    constructor(themePath, themeName, themeSlug, themeFunctionPrefix, themeConstant, templatesPath) {
        this.themePath = themePath;
        this.themeName = themeName;
        this.themeSlug = themeSlug;
        this.themeFunctionPrefix = themeFunctionPrefix;
        this.themeConstant = themeConstant;
        this.templatesPath = templatesPath;
    }

    async generateACFBlocks() {
        console.log('🧱 Generating ACF blocks...');
        
        const blocks = [
            {
                name: 'hero-section',
                title: 'Hero Section',
                icon: 'cover-image',
                category: this.themeSlug,
                description: 'A customizable hero section with background image, title, and CTA button.',
                keywords: ['hero', 'banner', 'cta'],
                fields: [
                    { key: 'hero_title', label: 'Hero Title', type: 'text', required: true },
                    { key: 'hero_subtitle', label: 'Hero Subtitle', type: 'textarea' },
                    { key: 'hero_background', label: 'Background Image', type: 'image', return_format: 'array' },
                    { key: 'hero_cta_text', label: 'CTA Button Text', type: 'text' },
                    { key: 'hero_cta_link', label: 'CTA Button Link', type: 'link' }
                ]
            },
            {
                name: 'testimonial',
                title: 'Testimonial',
                icon: 'format-quote',
                category: this.themeSlug,
                description: 'Display customer testimonials with photo and details.',
                keywords: ['testimonial', 'quote', 'review'],
                fields: [
                    { key: 'testimonial_quote', label: 'Testimonial Quote', type: 'textarea', required: true },
                    { key: 'testimonial_author', label: 'Author Name', type: 'text', required: true },
                    { key: 'testimonial_position', label: 'Author Position', type: 'text' },
                    { key: 'testimonial_company', label: 'Company', type: 'text' },
                    { key: 'testimonial_photo', label: 'Author Photo', type: 'image', return_format: 'array' }
                ]
            },
            {
                name: 'feature-grid',
                title: 'Feature Grid',
                icon: 'grid-view',
                category: this.themeSlug,
                description: 'Display features in a responsive grid layout.',
                keywords: ['features', 'grid', 'services'],
                fields: [
                    {
                        key: 'features',
                        label: 'Features',
                        type: 'repeater',
                        sub_fields: [
                            { key: 'feature_icon', label: 'Feature Icon', type: 'image', return_format: 'array' },
                            { key: 'feature_title', label: 'Feature Title', type: 'text', required: true },
                            { key: 'feature_description', label: 'Feature Description', type: 'textarea' }
                        ],
                        min: 1,
                        layout: 'table'
                    }
                ]
            }
        ];

        for (const block of blocks) {
            await this.generateBlock(block);
        }
    }

    async generateBlock(blockConfig) {
        const blockPath = `blocks/${blockConfig.name}`;
        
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
            "style": `${this.themeSlug}-${blockConfig.name}-css`,
            "acf": {
                "mode": "preview",
                "renderTemplate": `${blockConfig.name}.php`
            },
            "supports": {
                "align": ["full", "wide"],
                "jsx": true
            },
            "textdomain": this.themeSlug
        };

        await this.writeFile(`${blockPath}/block.json`, JSON.stringify(blockJson, null, 2));

        // Generate ACF fields JSON
        const fieldsJson = {
            "key": `group_${blockConfig.name}`,
            "title": `${blockConfig.title} Fields`,
            "fields": blockConfig.fields.map(field => ({
                "key": `field_${field.key}`,
                "label": field.label,
                "name": field.key,
                "type": field.type,
                ...(field.required && { "required": 1 }),
                ...(field.return_format && { "return_format": field.return_format }),
                ...(field.sub_fields && { 
                    "sub_fields": field.sub_fields.map(subField => ({
                        "key": `field_${subField.key}`,
                        "label": subField.label,
                        "name": subField.key,
                        "type": subField.type,
                        ...(subField.required && { "required": 1 }),
                        ...(subField.return_format && { "return_format": subField.return_format })
                    })),
                    "min": field.min,
                    "layout": field.layout
                })
            })),
            "location": [
                [
                    {
                        "param": "block",
                        "operator": "==",
                        "value": `acf/${blockConfig.name}`
                    }
                ]
            ]
        };

        await this.writeFile(`${blockPath}/acf-fields.json`, JSON.stringify(fieldsJson, null, 2));

        // Copy block PHP and CSS from templates or generate inline
        if (blockConfig.name === 'hero-section') {
            await this.copyAndProcessTemplate('blocks/hero-section/hero-section.php', `${blockPath}/${blockConfig.name}.php`);
            await this.copyAndProcessTemplate('blocks/hero-section/hero-section.css', `${blockPath}/${blockConfig.name}.css`);
        } else {
            // Generate other blocks inline for now
            await this.writeFile(`${blockPath}/${blockConfig.name}.php`, this.getGenericBlockPHP(blockConfig));
            await this.writeFile(`${blockPath}/${blockConfig.name}.css`, this.getGenericBlockCSS(blockConfig));
        }
    }

    async copyAndProcessTemplate(templatePath, targetPath) {
        try {
            const fullTemplatePath = path.join(this.templatesPath, templatePath);
            const content = await fs.readFile(fullTemplatePath, 'utf8');
            
            // Replace placeholders
            const processedContent = this.processTemplate(content);
            
            await this.writeFile(targetPath, processedContent);
        } catch (error) {
            console.warn(`⚠️  Template ${templatePath} not found, generating inline...`);
            // Fallback to inline generation if template not found
        }
    }

    processTemplate(content) {
        return content
            .replace(/\{\{THEME_NAME\}\}/g, this.themeName)
            .replace(/\{\{THEME_SLUG\}\}/g, this.themeSlug)
            .replace(/\{\{THEME_FUNCTION_PREFIX\}\}/g, this.themeFunctionPrefix)
            .replace(/\{\{THEME_CONSTANT\}\}/g, this.themeConstant);
    }

    async writeFile(relativePath, content) {
        const fullPath = path.join(this.themePath, relativePath);
        await fs.writeFile(fullPath, content, 'utf8');
    }

    getGenericBlockPHP(blockConfig) {
        const fieldsList = blockConfig.fields.map(field => `$${field.key} = get_field('${field.key}');`).join('\n');
        
        return `<?php
/**
 * ${blockConfig.title} Block Template
 *
 * @param array $block The block settings and attributes.
 * @param string $content The block inner HTML (empty).
 * @param bool $is_preview True during AJAX preview.
 * @param int $post_id The post ID this block is saved to.
 */

// Get block fields
${fieldsList}

// Create id attribute for potential CSS/JS targeting
$id = '${blockConfig.name}-' . $block['id'];
if (!empty($block['anchor'])) {
    $id = $block['anchor'];
}

// Create class attribute allowing for custom CSS classes
$classes = '${blockConfig.name}-block';
if (!empty($block['className'])) {
    $classes .= ' ' . $block['className'];
}
if (!empty($block['align'])) {
    $classes .= ' align' . $block['align'];
}
?>

<div id="<?php echo esc_attr($id); ?>" class="<?php echo esc_attr($classes); ?>">
    <div class="block-content">
        <h3>${blockConfig.title} Block</h3>
        <p>This is a ${blockConfig.title} block. Customize this template in blocks/${blockConfig.name}/${blockConfig.name}.php</p>
        
        <?php if ($is_preview): ?>
            <div class="acf-block-preview">
                <small>This is how your ${blockConfig.title} block will appear. Add your custom HTML here.</small>
            </div>
        <?php endif; ?>
    </div>
</div>`;
    }

    getGenericBlockCSS(blockConfig) {
        return `/* ${blockConfig.title} Block */
.${blockConfig.name}-block {
    padding: 2rem;
    margin: 2rem 0;
}`;
    }
}

module.exports = ACFBlocksGenerator;
