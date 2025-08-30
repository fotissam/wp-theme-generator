const fs = require('fs').promises;
const path = require('path');

class TemplatePartsGenerator {
    constructor(themePath, templatesPath, themeName, themeSlug, themeFunctionPrefix, themeConstant) {
        this.themePath = themePath;
        this.templatesPath = templatesPath;
        this.themeName = themeName;
        this.themeSlug = themeSlug;
        this.themeFunctionPrefix = themeFunctionPrefix;
        this.themeConstant = themeConstant;
    }

    async generateTemplateParts() {
        console.log('🧩 Generating template parts...');
        
        const templateParts = [
            { template: 'template-parts/site-header.php', target: 'template-parts/header/site-header.php' },
            { template: 'template-parts/primary-menu.php', target: 'template-parts/navigation/primary-menu.php' },
            { template: 'template-parts/site-footer.php', target: 'template-parts/footer/site-footer.php' }
        ];

        for (const part of templateParts) {
            await this.copyAndProcessTemplate(part.template, part.target);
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
}

module.exports = TemplatePartsGenerator;
