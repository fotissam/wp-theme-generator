const fs = require('fs').promises;
const path = require('path');
const https = require('https');
const { createWriteStream } = require('fs');
const { exec } = require('child_process');
const { promisify } = require('util');
const AdmZip = require('adm-zip');
const execAsync = promisify(exec);

// Dynamic import for inquirer (ES module)
let inquirer;
async function loadInquirer() {
    if (!inquirer) {
        inquirer = await import('inquirer');
        inquirer = inquirer.default;
    }
    return inquirer;
}

class PluginManager {
    constructor(pluginsPath, templatesPath, themePath) {
        this.pluginsPath = pluginsPath;
        this.templatesPath = templatesPath;
        this.themePath = themePath;
    }

    async downloadPlugins() {
        console.log('📦 Plugin Management');
        
        // Check for template plugins first
        const templatePlugins = await this.scanTemplatePlugins();
        
        // Scan for existing plugins
        const existingPlugins = await this.scanExistingPlugins();
        
        // Get WordPress installed plugins if possible
        const installedPlugins = await this.getWordPressInstalledPlugins();
        
        if (templatePlugins.length > 0) {
            await this.handleTemplatePlugins(templatePlugins, installedPlugins);
        }
        
        // Available plugins to download
        const availablePlugins = [
            {
                name: 'Advanced Custom Fields',
                value: 'acf',
                url: 'https://downloads.wordpress.org/plugin/advanced-custom-fields.zip',
                filename: 'advanced-custom-fields.zip',
                description: 'Required for ACF blocks functionality'
            },
            {
                name: 'Contact Form 7',
                value: 'cf7',
                url: 'https://downloads.wordpress.org/plugin/contact-form-7.zip',
                filename: 'contact-form-7.zip',
                description: 'Popular contact form plugin'
            },
            {
                name: 'SVG Support',
                value: 'svg-support',
                url: 'https://downloads.wordpress.org/plugin/svg-support.zip',
                filename: 'svg-support.zip',
                description: 'Enable SVG file uploads'
            },
            {
                name: 'Yoast SEO',
                value: 'yoast',
                url: 'https://downloads.wordpress.org/plugin/wordpress-seo.zip',
                filename: 'wordpress-seo.zip',
                description: 'Complete SEO solution'
            },
            {
                name: 'Elementor',
                value: 'elementor',
                url: 'https://downloads.wordpress.org/plugin/elementor.zip',
                filename: 'elementor.zip',
                description: 'Page builder plugin'
            },
            {
                name: 'WooCommerce',
                value: 'woocommerce',
                url: 'https://downloads.wordpress.org/plugin/woocommerce.zip',
                filename: 'woocommerce.zip',
                description: 'E-commerce functionality'
            },
            {
                name: 'Wordfence Security',
                value: 'wordfence',
                url: 'https://downloads.wordpress.org/plugin/wordfence.zip',
                filename: 'wordfence.zip',
                description: 'Website security protection'
            }
        ];

        // Show existing plugins
        if (existingPlugins.length > 0) {
            console.log('\n📋 Found existing plugins:');
            existingPlugins.forEach(plugin => {
                console.log(`   ${plugin.type === 'zip' ? '📦' : '📁'} ${plugin.name}`);
            });
        }

        // Interactive plugin selection
        const selectedPlugins = await this.selectPlugins(availablePlugins, existingPlugins);
        
        if (selectedPlugins.length === 0) {
            console.log('⏭️  Skipping plugin downloads...');
            return;
        }

        // Create plugins directory if it doesn't exist
        await fs.mkdir(this.pluginsPath, { recursive: true });

        // Download and extract selected plugins
        for (const pluginValue of selectedPlugins) {
            const plugin = availablePlugins.find(p => p.value === pluginValue);
            if (plugin) {
                try {
                    console.log(`📥 Downloading ${plugin.name}...`);
                    const zipPath = path.join(this.pluginsPath, plugin.filename);
                    await this.downloadFile(plugin.url, zipPath);
                    console.log(`✅ Downloaded ${plugin.name}`);
                    
                    console.log(`📂 Extracting ${plugin.name}...`);
                    await this.unzipPlugin(zipPath, this.pluginsPath);
                    console.log(`✅ Extracted ${plugin.name}`);
                    
                    // Clean up zip file
                    try {
                        await fs.unlink(zipPath);
                        console.log(`🗑️  Cleaned up ${plugin.filename}`);
                    } catch (error) {
                        console.warn(`⚠️  Could not delete ${plugin.filename}: ${error.message}`);
                    }
                    
                } catch (error) {
                    console.warn(`⚠️  Failed to download ${plugin.name}: ${error.message}`);
                }
            }
        }

        // Process existing ZIP files if any
        await this.processExistingZips(existingPlugins);
    }

    async scanExistingPlugins() {
        const existingPlugins = [];
        
        try {
            const items = await fs.readdir(this.pluginsPath, { withFileTypes: true });
            
            for (const item of items) {
                if (item.isFile() && item.name.endsWith('.zip')) {
                    existingPlugins.push({
                        name: item.name,
                        type: 'zip',
                        path: path.join(this.pluginsPath, item.name)
                    });
                } else if (item.isDirectory() && item.name !== 'index.php') {
                    existingPlugins.push({
                        name: item.name,
                        type: 'folder',
                        path: path.join(this.pluginsPath, item.name)
                    });
                }
            }
        } catch (error) {
            console.log('📁 Plugins directory not found, will be created...');
        }
        
        return existingPlugins;
    }

    async scanTemplatePlugins() {
        const templatePluginsPath = path.join(this.templatesPath, 'plugins');
        const templatePlugins = [];
        
        try {
            const items = await fs.readdir(templatePluginsPath, { withFileTypes: true });
            
            for (const item of items) {
                if (item.isFile() && item.name.endsWith('.zip')) {
                    const pluginName = item.name.replace('.zip', '');
                    templatePlugins.push({
                        name: pluginName,
                        filename: item.name,
                        path: path.join(templatePluginsPath, item.name)
                    });
                }
            }
        } catch (error) {
            console.log('📁 No template plugins folder found...');
        }
        
        return templatePlugins;
    }

    async getWordPressInstalledPlugins() {
        const installedPlugins = [];
        
        try {
            // Try to get WordPress plugins via WP-CLI if available
            const { stdout } = await execAsync('wp plugin list --format=json', { 
                cwd: this.themePath.replace('/wp-content/themes/' + path.basename(this.themePath), '')
            });
            const plugins = JSON.parse(stdout);
            
            plugins.forEach(plugin => {
                installedPlugins.push({
                    name: plugin.name,
                    status: plugin.status,
                    version: plugin.version
                });
            });
            
            console.log(`\n📋 Found ${installedPlugins.length} WordPress plugins installed`);
        } catch (error) {
            console.log('⚠️  Could not retrieve WordPress plugins (WP-CLI not available or not in WordPress directory)');
        }
        
        return installedPlugins;
    }

    async handleTemplatePlugins(templatePlugins, installedPlugins) {
        const inquirer = await loadInquirer();
        
        // Filter out plugins that are already installed
        const availableTemplatePlugins = templatePlugins.filter(templatePlugin => {
            const isInstalled = installedPlugins.some(installed => {
                // Check various name matching patterns
                const templateName = templatePlugin.name.toLowerCase();
                const installedName = installed.name.toLowerCase();
                
                return installedName === templateName ||
                       installedName.includes(templateName) ||
                       templateName.includes(installedName) ||
                       // Specific mappings
                       (templateName === 'advanced-custom-fields' && installedName === 'advanced-custom-fields') ||
                       (templateName === 'contact-form-7' && installedName === 'contact-form-7');
            });
            
            return !isInstalled;
        });

        if (availableTemplatePlugins.length === 0) {
            console.log('✅ All template plugins are already installed in WordPress');
            return;
        }

        console.log(`\n📦 Found ${availableTemplatePlugins.length} template plugins that can be installed:`);
        availableTemplatePlugins.forEach(plugin => {
            console.log(`   📦 ${plugin.name}`);
        });

        const choices = availableTemplatePlugins.map(plugin => ({
            name: plugin.name,
            value: plugin,
            checked: true // Default to installing all template plugins
        }));

        // Add "None of them" option
        choices.push({
            name: '❌ None of them (skip plugin installation)',
            value: 'none',
            checked: false
        });

        const answers = await inquirer.prompt([
            {
                type: 'checkbox',
                name: 'pluginsToInstall',
                message: 'Select template plugins to copy to your WordPress plugins directory:',
                choices: choices,
                default: availableTemplatePlugins,
                validate: function(answer) {
                    // If "none" is selected, make sure no other options are selected
                    if (answer.includes('none') && answer.length > 1) {
                        return 'Cannot select "None of them" with other plugins. Please choose either plugins or "None of them".';
                    }
                    return true;
                }
            }
        ]);

        // Handle "none" selection
        if (answers.pluginsToInstall.includes('none')) {
            console.log('⏭️  Skipping template plugin installation...');
            return;
        }

        if (answers.pluginsToInstall.length > 0) {
            await this.copyTemplatePlugins(answers.pluginsToInstall);
        }
    }

    async copyTemplatePlugins(selectedPlugins) {
        const targetDir = path.join(this.pluginsPath, '../plugins'); // wp-content/plugins
        
        try {
            await fs.mkdir(targetDir, { recursive: true });
            
            for (const plugin of selectedPlugins) {
                console.log(`📦 Copying and extracting ${plugin.filename}...`);
                
                const sourcePath = plugin.path;
                const targetPath = path.join(targetDir, plugin.filename);
                
                // Copy the ZIP file
                await fs.copyFile(sourcePath, targetPath);
                console.log(`✅ ${plugin.filename} copied to plugins directory`);
                
                // Extract the ZIP file
                try {
                    const zip = new AdmZip(targetPath);
                    zip.extractAllTo(targetDir, true);
                    console.log(`📂 ${plugin.filename} extracted successfully`);
                    
                    // Remove the ZIP file after extraction
                    await fs.unlink(targetPath);
                    console.log(`🗑️  ${plugin.filename} ZIP file removed (plugin extracted)`);
                    
                } catch (extractError) {
                    console.error(`❌ Error extracting ${plugin.filename}:`, extractError.message);
                    console.log(`💡 ZIP file left in plugins directory for manual extraction`);
                }
            }
            
            console.log('\n🎉 Template plugins copied and extracted successfully!');
            console.log('💡 You can now activate them from WordPress admin.');
            
        } catch (error) {
            console.error('❌ Error copying template plugins:', error.message);
        }
    }

    async selectPlugins(availablePlugins, existingPlugins) {
        const inquirer = await loadInquirer();
        
        // Filter out plugins that already exist as folders
        const existingFolders = existingPlugins
            .filter(p => p.type === 'folder')
            .map(p => p.name);
        
        const pluginChoices = availablePlugins.map(plugin => {
            const isInstalled = existingFolders.some(folder => 
                folder.includes(plugin.value) || 
                folder.includes(plugin.filename.replace('.zip', '')) ||
                folder === 'advanced-custom-fields' && plugin.value === 'acf' ||
                folder === 'wordpress-seo' && plugin.value === 'yoast' ||
                folder === 'svg-support' && plugin.value === 'svg-support' ||
                folder === 'contact-form-7' && plugin.value === 'cf7'
            );
            
            return {
                name: `${plugin.name} - ${plugin.description}${isInstalled ? ' (Already installed)' : ''}`,
                value: plugin.value,
                disabled: isInstalled,
                short: plugin.name
            };
        });

        const answers = await inquirer.prompt([
            {
                type: 'checkbox',
                name: 'plugins',
                message: 'Select plugins to download and install:',
                choices: pluginChoices,
                default: ['acf'], // ACF is recommended for theme functionality
                pageSize: 10
            }
        ]);

        return answers.plugins;
    }

    async processExistingZips(existingPlugins) {
        const inquirer = await loadInquirer();
        
        const zipFiles = existingPlugins.filter(p => p.type === 'zip');
        
        if (zipFiles.length > 0) {
            console.log(`\n📦 Found ${zipFiles.length} ZIP file(s) in plugins folder`);
            
            const zipChoices = zipFiles.map(zip => ({
                name: zip.name,
                value: zip.path,
                short: zip.name
            }));

            const answers = await inquirer.prompt([
                {
                    type: 'checkbox',
                    name: 'zipsToExtract',
                    message: 'Select ZIP files to extract:',
                    choices: zipChoices,
                    pageSize: 10
                }
            ]);

            if (answers.zipsToExtract.length > 0) {
                const deleteAfterExtraction = await inquirer.prompt([
                    {
                        type: 'confirm',
                        name: 'deleteZips',
                        message: 'Delete ZIP files after extraction?',
                        default: true
                    }
                ]);

                for (const zipPath of answers.zipsToExtract) {
                    try {
                        const zipName = path.basename(zipPath);
                        console.log(`📂 Extracting ${zipName}...`);
                        await this.unzipPlugin(zipPath, this.pluginsPath);
                        console.log(`✅ Extracted ${zipName}`);

                        if (deleteAfterExtraction.deleteZips) {
                            try {
                                await fs.unlink(zipPath);
                                console.log(`🗑️  Deleted ${zipName}`);
                            } catch (error) {
                                console.warn(`⚠️  Could not delete ${zipName}: ${error.message}`);
                            }
                        }
                        
                    } catch (error) {
                        console.warn(`⚠️  Failed to extract ${path.basename(zipPath)}: ${error.message}`);
                    }
                }
            }
        }
    }

    async downloadFile(url, filepath) {
        return new Promise((resolve, reject) => {
            https.get(url, (response) => {
                if (response.statusCode === 302 || response.statusCode === 301) {
                    return this.downloadFile(response.headers.location, filepath)
                        .then(resolve)
                        .catch(reject);
                }
                
                if (response.statusCode !== 200) {
                    reject(new Error(`HTTP ${response.statusCode}`));
                    return;
                }
                
                const fileStream = createWriteStream(filepath);
                response.pipe(fileStream);
                
                fileStream.on('finish', () => {
                    fileStream.close();
                    resolve();
                });
                
                fileStream.on('error', reject);
            }).on('error', reject);
        });
    }

    async unzipPlugin(zipPath, extractPath) {
        try {
            console.log(`📂 Extracting ${path.basename(zipPath)}...`);
            
            // Use PowerShell's built-in Expand-Archive command on Windows
            if (process.platform === 'win32') {
                const command = `powershell.exe -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractPath}' -Force"`;
                await execAsync(command);
            } else {
                // Use unzip command on Unix-like systems
                const command = `unzip -o "${zipPath}" -d "${extractPath}"`;
                await execAsync(command);
            }
            
            console.log(`✅ Successfully extracted ${path.basename(zipPath)}`);
            
        } catch (error) {
            console.warn(`⚠️  Could not extract ${path.basename(zipPath)}: ${error.message}`);
            console.log(`💡 ZIP file is available at: ${zipPath}`);
            console.log(`   You can extract it manually or install through WordPress admin.`);
        }
    }
}

module.exports = PluginManager;
