const fs = require('fs').promises;
const path = require('path');

class DirectoryStructureGenerator {
    constructor(themePath) {
        this.themePath = themePath;
    }

    async createDirectoryStructure() {
        console.log('📁 Creating directory structure...');
        
        const directories = [
            '',
            'template-parts',
            'template-parts/header',
            'template-parts/footer',
            'template-parts/navigation',
            'blocks',
            'blocks/hero-section',
            'blocks/testimonial',
            'blocks/feature-grid',
            'src',
            'src/blocks',
            'src/blocks/call-to-action',
            'src/blocks/image-text',
            'src/blocks/pricing-card',
            'assets',
            'assets/css',
            'assets/js',
            'assets/scss',
            'assets/scss/components',
            'assets/scss/blocks',
            'assets/images',
            'inc'
        ];

        for (const dir of directories) {
            const fullPath = path.join(this.themePath, dir);
            await fs.mkdir(fullPath, { recursive: true });
        }
    }
}

module.exports = DirectoryStructureGenerator;
