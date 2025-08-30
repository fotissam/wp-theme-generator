# WordPress Theme Generator

A comprehensive WordPress theme generator featuring modular architecture, advanced block support, intelligent plugin management, and performance optimizations.

## 🚀 Features

### Core Generation
- **Modular Architecture** - Clean separation of concerns with specialized generators
- **Interactive CLI** - Enhanced prompts with manual theme slug input option
- **Dynamic Dependencies** - ES module compatibility with runtime import resolution
- **Template Processing** - Advanced placeholder replacement and file organization

### Block Systems
- **Dual Block Support** - Both ACF blocks and native Gutenberg blocks
- **ACF Block Generation** - Hero sections, testimonials, feature grids with JSON field definitions
- **Gutenberg Block Support** - Native WordPress blocks with PHP templates and editor controls
- **CSS Consolidation** - Performance-optimized single CSS file for all block styles

### Development Tools
- **SCSS Build System** - Complete compilation with components, mixins, and responsive utilities
- **Plugin Management** - Intelligent detection, extraction, and installation of WordPress plugins
- **Template Plugin Support** - Automatic detection and extraction of template-bundled plugins
- **Performance Optimization** - Consolidated CSS loading and efficient asset management

## 📦 Installation

1. Clone or download this project
2. Install dependencies:
```bash
npm install
```

## 🎯 Usage

Run the theme generator:
```bash
npm run theme
```
or
```bash
node wp-theme-generator.js
```

### Interactive Configuration

The generator provides enhanced prompts for:

1. **Theme Path** - Full path where you want to create the theme
   - Example: `C:\xampp\htdocs\mysite\wp-content\themes\mytheme`

2. **Theme Name** - Display name for your theme
   - Example: `My Custom Theme`

3. **Theme Slug** (Enhanced)
   - **Auto-generated** from theme name (default)
   - **Manual input** option for custom slug control
   - Used for CSS classes, function prefixes, and file naming

4. **Block Type Selection**
   - **ACF Blocks** - Advanced Custom Fields powered blocks with JSON field definitions
   - **Gutenberg Blocks** - Native WordPress blocks with editor integration
   - **Both** - Complete block system with dual support

5. **Plugin Management** - Intelligent plugin handling:
   - Advanced Custom Fields (Auto-selected for ACF blocks)
   - Contact Form 7
   - SVG Support
   - Yoast SEO
   - Elementor
   - WooCommerce
   - Wordfence Security

### Enhanced Plugin System

The generator features intelligent plugin management:

- **Template Plugin Detection** - Automatically finds and extracts plugins from templates/plugins/ directory
- **Existing Plugin Scanning** - Detects already installed plugins to avoid duplicates
- **ZIP File Extraction** - Uses adm-zip for reliable, cross-platform extraction
- **Dependency Resolution** - Auto-installs required plugins (e.g., ACF for ACF blocks)
- **Installation Feedback** - Clear status reporting for all plugin operations

## 📁 Generated Theme Structure

```
your-theme/
├── style.css                    # Theme header with metadata
├── functions.php               # Enhanced theme functions with block registration
├── index.php                   # Main template
├── header.php, footer.php     # Layout files with modern HTML5
├── front-page.php             # Custom front page template
├── page.php                   # Page template
├── template-parts/            # Modular components
│   ├── site-header.php        # Header component
│   ├── site-footer.php        # Footer component
│   └── primary-menu.php       # Navigation component
├── blocks/                    # Block system (based on selection)
│   ├── hero-section/          # ACF/Gutenberg blocks
│   │   ├── block.json         # Block configuration
│   │   ├── hero-section.php   # PHP render template
│   │   └── hero-section.css   # Block-specific styles
│   ├── testimonial/
│   └── feature-grid/
├── assets/
│   ├── css/
│   │   ├── style.css          # Main compiled stylesheet
│   │   ├── blocks.css         # Consolidated block styles (performance optimized)
│   │   └── enhanced.css       # Additional enhancements
│   ├── js/
│   │   └── main.js           # JavaScript functionality (syntax-error free)
│   └── scss/                  # SCSS source files
│       ├── style.scss         # Main SCSS entry point
│       ├── components/        # Component styles
│       ├── layouts/           # Layout styles
│       └── utilities/         # Utility classes
├── inc/                       # Theme functions and includes
└── package.json               # SCSS build tools and dependencies
```

## 🎨 SCSS Development

After theme generation, navigate to your theme folder and:

```bash
cd path/to/your-theme
npm install
npm run watch    # Watch for SCSS changes
npm run build    # Compile SCSS once
```

## 🧱 Block Systems

### ACF Blocks (Advanced Custom Fields)
Complete blocks with JSON field definitions for easy field management:

1. **Hero Section** - Full-width banner with background image, title, subtitle, and call-to-action button
2. **Testimonial** - Customer testimonial with author photo, quote, name, and company details
3. **Feature Grid** - Responsive grid layout showcasing features with icons and descriptions

Each ACF block includes:
- `block.json` - Block configuration and metadata
- `{block-name}.php` - PHP render template with field integration
- `{block-name}.css` - Block-specific styling (consolidated for performance)
- `acf-fields.json` - Complete field group configuration for ACF import

### Gutenberg Blocks (Native WordPress)
Modern WordPress blocks with editor integration:

1. **Hero Section** - Native Gutenberg block with editor controls
2. **Testimonial** - Block editor integration with live preview
3. **Feature Grid** - Responsive grid with editor-friendly interface

Each Gutenberg block includes:
- `block.json` - Block registration and editor configuration
- `{block-name}.php` - PHP render template
- `{block-name}.css` - Styling integrated with WordPress block system

### Performance Optimizations
- **CSS Consolidation** - All block styles combined into single `blocks.css` file
- **Efficient Loading** - Conditional CSS loading based on block usage
- **Optimized Registration** - Streamlined block registration process

## 📋 Next Steps After Generation

### Immediate Setup
1. **Activate theme** in WordPress admin dashboard
2. **Activate plugins** that were installed by the generator
3. **Import ACF fields** (if using ACF blocks):
   - Go to Custom Fields > Tools > Import Field Groups
   - Import the JSON files from each block's folder

### Development Environment
4. **Install SCSS development tools**:
   ```bash
   cd path/to/your-theme
   npm install
   ```
5. **Start SCSS development**:
   ```bash
   npm run watch    # Watch for changes and auto-compile
   npm run build    # One-time compilation
   ```

### Customization
6. **Configure blocks** in the WordPress block editor
7. **Customize styles** by editing SCSS files in `assets/scss/`
8. **Add custom functionality** in `functions.php`
9. **Extend blocks** by modifying block templates and CSS

### Performance Validation
10. **Test CSS consolidation** - Verify efficient loading of block styles
11. **Check JavaScript functionality** - Ensure all interactive features work correctly
12. **Validate responsive design** - Test across different devices and screen sizes

## 🏗️ Architecture Overview

### Modular Generator System
The theme generator uses a modular architecture with specialized components:

- **Main Orchestrator** (`wp-theme-generator.js`) - Coordinates all generation processes
- **Theme Files Generator** (`src/generators/themeFilesGenerator.js`) - Handles core theme files
- **ACF Blocks Generator** (`src/generators/acfBlocksGenerator.js`) - Manages ACF block creation
- **Gutenberg Blocks Generator** (`src/generators/gutenbergBlocksGenerator.js`) - Handles native WordPress blocks  
- **Plugin Manager** (`src/generators/pluginManager.js`) - Intelligent plugin handling with ZIP extraction
- **SCSS Generator** (`src/generators/scssGenerator.js`) - Complete SCSS build system setup

## 🔧 Technical Requirements

### System Requirements
- **Node.js** 14+ with ES module support
- **WordPress** 5.0+ installation
- **PHP** 7.4+ (for WordPress compatibility)

### Development Dependencies
- **inquirer** 9.x (ES modules) - Interactive CLI prompts
- **adm-zip** - Cross-platform ZIP file extraction
- **Node.js built-in modules** - File system operations and path handling

### WordPress Plugin Dependencies
- **Advanced Custom Fields** (Auto-installed for ACF blocks) - Required for ACF block functionality
- **Selected plugins** - Based on user choices during generation

### Platform Compatibility
- **Windows** - Full support with PowerShell integration
- **macOS/Linux** - Cross-platform compatibility with unified extraction methods

## 🚀 Recent Updates & Improvements

### Version 2.0 Features
- ✅ **Modular architecture** with specialized generators
- ✅ **Manual theme slug input** option for precise control
- ✅ **Dual block system** supporting both ACF and Gutenberg blocks
- ✅ **CSS performance optimization** with consolidated block styles
- ✅ **Enhanced plugin management** with template plugin detection
- ✅ **JavaScript error resolution** - Fixed regex syntax issues in main.js
- ✅ **Cross-platform ZIP extraction** using adm-zip library
- ✅ **ES module compatibility** with dynamic inquirer imports

### Bug Fixes
- ✅ Fixed JavaScript syntax error in smooth scrolling functionality
- ✅ Resolved ACF block visibility issues with proper category registration
- ✅ Corrected CSS specificity problems with consolidated stylesheets
- ✅ Enhanced plugin detection and extraction reliability

## 📝 License

MIT License - Feel free to use for personal and commercial projects.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues, feature requests, or pull requests to help improve the WordPress Theme Generator.
