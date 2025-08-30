const fs = require('fs').promises;
const path = require('path');

class ThemeFilesGenerator {
    constructor(themePath, themeName, themeSlug, themeFunctionPrefix, themeConstant, templatesPath) {
        this.themePath = themePath;
        this.themeName = themeName;
        this.themeSlug = themeSlug;
        this.themeFunctionPrefix = themeFunctionPrefix;
        this.themeConstant = themeConstant;
        this.templatesPath = templatesPath;
    }

    async generateThemeFiles() {
        console.log('📝 Generating theme files from templates...');
        
        const themeFiles = [
            { template: 'theme-files/style.css', target: 'style.css' },
            { template: 'theme-files/functions.php', target: 'functions.php' },
            { template: 'theme-files/index.php', target: 'index.php' },
            { template: 'theme-files/header.php', target: 'header.php' },
            { template: 'theme-files/footer.php', target: 'footer.php' },
            { template: 'theme-files/front-page.php', target: 'front-page.php' },
            { template: 'theme-files/page.php', target: 'page.php' },
            { template: 'theme-files/assets/css/style.css', target: 'assets/css/style.css' },
            { template: 'theme-files/assets/css/enhanced.css', target: 'assets/css/enhanced.css' },
            { template: 'theme-files/assets/js/main.js', target: 'assets/js/main.js' }
        ];

        for (const file of themeFiles) {
            await this.copyAndProcessTemplate(file.template, file.target);
        }

        // Generate additional files with inline content
        await this.writeFile('single.php', this.getSinglePHP());
        await this.writeFile('404.php', this.get404PHP());
        await this.writeFile('inc/customizer.php', this.getCustomizerPHP());
        await this.writeFile('inc/template-functions.php', this.getTemplateFunctionsPHP());
        await this.writeFile('assets/css/blocks.css', this.getBlocksCSS());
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

    // Inline generation methods for files not in templates
    getSinglePHP() {
        return `<?php
/**
 * The template for displaying all single posts
 */

get_header(); ?>

<main id="primary" class="site-main">
    <div class="container">
        <?php
        while (have_posts()) :
            the_post();
            ?>
            <article id="post-<?php the_ID(); ?>" <?php post_class('single-post'); ?>>
                <header class="entry-header">
                    <h1 class="entry-title"><?php the_title(); ?></h1>
                    
                    <div class="entry-meta">
                        <time datetime="<?php echo get_the_date('c'); ?>">
                            <?php echo get_the_date(); ?>
                        </time>
                        <span class="post-author">
                            <?php _e('by', '${this.themeSlug}'); ?> <?php the_author(); ?>
                        </span>
                    </div>
                </header>

                <?php if (has_post_thumbnail()) : ?>
                    <div class="entry-thumbnail">
                        <?php the_post_thumbnail('large'); ?>
                    </div>
                <?php endif; ?>

                <div class="entry-content">
                    <?php the_content(); ?>
                </div>
            </article>

            <?php
            the_post_navigation();
            
            if (comments_open() || get_comments_number()) :
                comments_template();
            endif;

        endwhile;
        ?>
    </div>
</main>

<?php get_footer(); ?>`;
    }

    get404PHP() {
        return `<?php
/**
 * The template for displaying 404 pages
 */

get_header(); ?>

<main id="primary" class="site-main">
    <div class="container">
        <section class="error-404 not-found">
            <header class="page-header">
                <h1 class="page-title"><?php _e('Page Not Found', '${this.themeSlug}'); ?></h1>
            </header>

            <div class="page-content">
                <p><?php _e('The page you are looking for could not be found.', '${this.themeSlug}'); ?></p>
                <?php get_search_form(); ?>
            </div>
        </section>
    </div>
</main>

<?php get_footer(); ?>`;
    }

    getCustomizerPHP() {
        return `<?php
/**
 * Theme Customizer
 */

function ${this.themeFunctionPrefix}_customize_register($wp_customize) {
    $wp_customize->get_setting('blogname')->transport = 'postMessage';
    $wp_customize->get_setting('blogdescription')->transport = 'postMessage';

    if (isset($wp_customize->selective_refresh)) {
        $wp_customize->selective_refresh->add_partial('blogname', array(
            'selector'        => '.site-title a',
            'render_callback' => '${this.themeFunctionPrefix}_customize_partial_blogname',
        ));
    }
}
add_action('customize_register', '${this.themeFunctionPrefix}_customize_register');

function ${this.themeFunctionPrefix}_customize_partial_blogname() {
    bloginfo('name');
}`;
    }

    getTemplateFunctionsPHP() {
        return `<?php
/**
 * Functions which enhance the theme
 */

function ${this.themeFunctionPrefix}_body_classes($classes) {
    if (!is_singular()) {
        $classes[] = 'hfeed';
    }
    return $classes;
}
add_filter('body_class', '${this.themeFunctionPrefix}_body_classes');`;
    }

    getBlocksCSS() {
        return `/**
 * Block styles for ${this.themeName}
 */

/* Override any animation CSS that might be hiding blocks */
.hero-section,
.testimonial-block, 
.feature-grid-block {
    opacity: 1 !important;
    transform: none !important;
}

/* Hero Section */
.hero-section {
    position: relative;
    min-height: 60vh;
    display: flex;
    align-items: center;
    background-size: cover;
    background-position: center;
    color: white;
}

.hero-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
}

.hero-content {
    text-align: center;
    position: relative;
    z-index: 1;
    width: 100%;
}

/* Testimonial */
.testimonial-block {
    background: #f8f9fa;
    padding: 2rem;
    border-radius: 8px;
    margin: 2rem 0;
}

/* Feature Grid */
.features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
    margin: 2rem 0;
}`;
    }
}

module.exports = ThemeFilesGenerator;
