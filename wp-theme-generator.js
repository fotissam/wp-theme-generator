#!/usr/bin/env node

const fs = require('fs').promises;
const { createWriteStream } = require('fs');
const path = require('path');
const https = require('https');
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

// Import modular generators
const {
    DirectoryStructureGenerator,
    ThemeFilesGenerator,
    TemplatePartsGenerator,
    ACFBlocksGenerator,
    GutenbergBlocksGenerator,
    PluginManager,
    SCSSGenerator
} = require('./src');

// Dynamic import for inquirer (ES module)
let inquirer;
async function loadInquirer() {
    if (!inquirer) {
        inquirer = await import('inquirer');
        inquirer = inquirer.default;
    }
    return inquirer;
}

class WordPressThemeGenerator {
    constructor(themePath, themeName, customSlug = null) {
        this.themePath = themePath;
        this.themeName = themeName;
        this.themeSlug = customSlug || themeName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        this.themeFunctionPrefix = this.themeSlug.replace(/-/g, '_');
        this.themeConstant = this.themeSlug.toUpperCase().replace(/-/g, '_');
        this.pluginsPath = this.findPluginsPath(themePath);
        this.templatesPath = path.join(__dirname, 'templates');
    }

    findPluginsPath(themePath) {
        // Navigate up from themes folder to wp-content, then to plugins
        // Example: C:\xampp\htdocs\fosphotography\wp-content\themes\fostheme
        // Result:  C:\xampp\htdocs\fosphotography\wp-content\plugins
        
        // Go up from theme folder to themes folder
        const themesFolder = path.dirname(themePath);
        // Go up from themes folder to wp-content folder
        const wpContentPath = path.dirname(themesFolder);
        // Navigate to plugins folder
        return path.join(wpContentPath, 'plugins');
    }

    async generateTheme(blockType = 'acf') {
        console.log(`🚀 Generating WordPress theme: ${this.themeName}`);
        console.log(`📁 Theme path: ${this.themePath}`);
        console.log(`📁 Plugins path: ${this.pluginsPath}`);
        console.log(`🧱 Block type: ${blockType.toUpperCase()}`);

        try {
            // Initialize generators
            const directoryGenerator = new DirectoryStructureGenerator(this.themePath);
            const themeFilesGenerator = new ThemeFilesGenerator(
                this.themePath, 
                this.themeName, 
                this.themeSlug, 
                this.themeFunctionPrefix, 
                this.themeConstant, 
                this.templatesPath
            );
            const templatePartsGenerator = new TemplatePartsGenerator(
                this.themePath, 
                this.templatesPath, 
                this.themeName, 
                this.themeSlug, 
                this.themeFunctionPrefix, 
                this.themeConstant
            );
            const acfBlocksGenerator = new ACFBlocksGenerator(
                this.themePath, 
                this.themeName, 
                this.themeSlug, 
                this.themeFunctionPrefix, 
                this.themeConstant, 
                this.templatesPath
            );
            const gutenbergBlocksGenerator = new GutenbergBlocksGenerator(
                this.themePath, 
                this.themeName, 
                this.themeSlug, 
                this.themeFunctionPrefix, 
                this.themeConstant, 
                this.templatesPath
            );
            const pluginManager = new PluginManager(this.pluginsPath, this.templatesPath, this.themePath);
            const scssGenerator = new SCSSGenerator(this.themePath, this.themeName, this.themeSlug);

            // Create theme directory structure
            await directoryGenerator.createDirectoryStructure();
            
            // Generate theme files from templates
            await themeFilesGenerator.generateThemeFiles();
            
            // Create template parts
            await templatePartsGenerator.generateTemplateParts();
            
            // Create blocks based on selected type
            if (blockType === 'acf') {
                await acfBlocksGenerator.generateACFBlocks();
            } else if (blockType === 'gutenberg') {
                await gutenbergBlocksGenerator.generateGutenbergBlocks();
            }
            
            // Download and install plugins
            await pluginManager.downloadPlugins();
            
            // Create SCSS support files
            await scssGenerator.createSCSSSupport();
            
            console.log('✅ Theme generation completed successfully!');
            console.log(`\n📋 Next steps:`);
            console.log(`1. Activate the "${this.themeName}" theme in WordPress admin`);
            console.log(`2. Activate the downloaded and extracted plugins in WordPress admin`);
            if (blockType === 'acf') {
                console.log(`3. Import the ACF block fields using the JSON files in blocks/*/acf-fields.json`);
                console.log(`4. ACF blocks will appear in the block editor under "${this.themeName} Blocks" category`);
            } else {
                console.log(`3. Native Gutenberg blocks are automatically available in the "${this.themeName} Blocks" category`);
                console.log(`4. Customize block templates in src/blocks/*/[block-name].php`);
            }
            console.log(`5. Run 'npm install' in theme directory for SCSS compilation`);
            console.log(`6. Start customizing your theme!`);
            
        } catch (error) {
            console.error('❌ Error generating theme:', error.message);
            throw error;
        }
    }
}

// CLI functionality with inquirer prompts
async function promptUser() {
    try {
        // Load inquirer dynamically
        const inquirer = await loadInquirer();
        
        console.log('🎨 WordPress Theme Generator');
        console.log('============================\n');
        
        const answers = await inquirer.prompt([
            {
                type: 'input',
                name: 'themePath',
                message: '📁 Enter the full path where you want to create your theme:',
                validate: function(input) {
                    if (!input.trim()) {
                        return 'Theme path is required!';
                    }
                    return true;
                }
            },
            {
                type: 'input',
                name: 'themeName',
                message: '✏️  Enter your theme name:',
                validate: function(input) {
                    if (!input.trim()) {
                        return 'Theme name is required!';
                    }
                    return true;
                }
            },
            {
                type: 'input',
                name: 'themeSlug',
                message: '🏷️  Enter your theme slug (leave empty for auto-generated):',
                validate: function(input) {
                    // Allow empty input for auto-generation
                    if (input.trim() && !/^[a-z0-9-]+$/.test(input.trim())) {
                        return 'Theme slug can only contain lowercase letters, numbers, and hyphens!';
                    }
                    return true;
                }
            },
            {
                type: 'list',
                name: 'blockType',
                message: '🧱 Choose block type for your theme:',
                choices: [
                    {
                        name: 'ACF Blocks (requires ACF plugin, easier to customize)',
                        value: 'acf',
                        short: 'ACF Blocks'
                    },
                    {
                        name: 'Gutenberg Blocks (native WordPress, more complex)',
                        value: 'gutenberg',
                        short: 'Gutenberg Blocks'
                    }
                ],
                default: 'acf'
            },
            {
                type: 'confirm',
                name: 'confirmGeneration',
                message: 'Generate theme with these settings?',
                default: true
            }
        ]);
        
        if (!answers.confirmGeneration) {
            console.log('❌ Theme generation cancelled.');
            process.exit(0);
        }
        
        // Use custom slug if provided, otherwise auto-generate
        const themeSlug = answers.themeSlug?.trim() || answers.themeName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        
        console.log('\n📋 Configuration:');
        console.log(`   Theme Path: ${answers.themePath}`);
        console.log(`   Theme Name: ${answers.themeName}`);
        console.log(`   Theme Slug: ${themeSlug}`);
        console.log(`   Block Type: ${answers.blockType.toUpperCase()}`);
        console.log('');
        
        const generator = new WordPressThemeGenerator(answers.themePath, answers.themeName, themeSlug);
        await generator.generateTheme(answers.blockType);
        
    } catch (error) {
        if (error.isTtyError) {
            console.error('❌ Prompt couldn\'t be rendered in the current environment');
        } else {
            console.error('❌ Failed to generate theme:', error);
        }
        process.exit(1);
    }
}

if (require.main === module) {
    promptUser();
}

module.exports = WordPressThemeGenerator;
