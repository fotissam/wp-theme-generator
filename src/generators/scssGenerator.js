const fs = require('fs').promises;
const path = require('path');

class SCSSGenerator {
    constructor(themePath, themeName, themeSlug) {
        this.themePath = themePath;
        this.themeName = themeName;
        this.themeSlug = themeSlug;
    }

    async createSCSSSupport() {
        console.log('🎨 Creating SCSS support...');
        
        // package.json for the theme
        const packageJson = {
            "name": this.themeSlug,
            "version": "1.0.0",
            "description": `${this.themeName} WordPress theme`,
            "scripts": {
                "build-css": "sass assets/scss/main.scss assets/css/style.css --watch",
                "build": "sass assets/scss/main.scss assets/css/style.css",
                "watch": "sass assets/scss/main.scss assets/css/style.css --watch"
            },
            "devDependencies": {
                "sass": "^1.69.0"
            }
        };
        
        await this.writeFile('package.json', JSON.stringify(packageJson, null, 2));
        
        // SCSS files
        await this.writeFile('assets/scss/main.scss', this.getMainSCSS());
        await this.writeFile('assets/scss/components/_variables.scss', this.getSCSSVariables());
        await this.writeFile('assets/scss/components/_mixins.scss', this.getSCSSMixins());
        await this.writeFile('assets/scss/components/_base.scss', this.getSCSSBase());
        await this.writeFile('assets/scss/components/_layout.scss', this.getSCSSLayout());
        
        // Block SCSS files
        await this.writeFile('assets/scss/blocks/_hero-section.scss', this.getHeroSCSS());
        await this.writeFile('assets/scss/blocks/_testimonial.scss', this.getTestimonialSCSS());
        await this.writeFile('assets/scss/blocks/_feature-grid.scss', this.getFeatureGridSCSS());
    }

    async writeFile(relativePath, content) {
        const fullPath = path.join(this.themePath, relativePath);
        await fs.writeFile(fullPath, content, 'utf8');
    }

    // SCSS Content methods
    getMainSCSS() {
        return `// Main SCSS file for ${this.themeName}
@import 'components/variables';
@import 'components/mixins';
@import 'components/base';
@import 'components/layout';

@import 'blocks/hero-section';
@import 'blocks/testimonial';
@import 'blocks/feature-grid';`;
    }

    getSCSSVariables() {
        return `// Variables
$primary-color: #007cba;
$secondary-color: #2c3e50;
$text-color: #333;
$light-gray: #f8f9fa;
$white: #ffffff;

$font-primary: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
$mobile: 768px;
$tablet: 1024px;
$desktop: 1200px;

$spacing-sm: 1rem;
$spacing-md: 2rem;
$spacing-lg: 3rem;`;
    }

    getSCSSMixins() {
        return `// Mixins
@mixin mobile {
    @media (max-width: #{$mobile}) {
        @content;
    }
}

@mixin button-style($bg-color: $primary-color) {
    display: inline-block;
    padding: 12px 24px;
    background: $bg-color;
    color: white;
    text-decoration: none;
    border-radius: 4px;
    transition: all 0.3s ease;
}`;
    }

    getSCSSBase() {
        return `// Base styles
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: $font-primary;
    color: $text-color;
}

.container {
    max-width: $desktop;
    margin: 0 auto;
    padding: 0 $spacing-md;
}`;
    }

    getSCSSLayout() {
        return `// Layout styles
.site-header {
    background: $white;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    position: sticky;
    top: 0;
    z-index: 1000;
}

.site-footer {
    background: $secondary-color;
    color: $white;
    padding: $spacing-lg 0;
}`;
    }

    getHeroSCSS() {
        return `// Hero Section
.hero-section {
    position: relative;
    min-height: 60vh;
    display: flex;
    align-items: center;
    background-size: cover;
    background-position: center;
    color: $white;
}`;
    }

    getTestimonialSCSS() {
        return `// Testimonial Block
.testimonial-block {
    background: $light-gray;
    padding: $spacing-md;
    border-radius: 8px;
}`;
    }

    getFeatureGridSCSS() {
        return `// Feature Grid
.features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: $spacing-md;
}`;
    }
}

module.exports = SCSSGenerator;
