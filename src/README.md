# WordPress Theme Generator - Modular Structure

This folder contains the modular generators that handle specific aspects of WordPress theme generation.

## Structure

```
src/
├── index.js                           # Main module exports
└── generators/
    ├── directoryStructure.js          # Handles theme folder structure creation
    ├── themeFiles.js                  # Generates core theme files
    ├── templateParts.js               # Creates template parts (header, footer, navigation)
    ├── acfBlocks.js                   # Generates ACF custom blocks
    ├── pluginManager.js               # Handles plugin downloads and management
    └── scssGenerator.js               # Creates SCSS support files and structure
```

## Generators Overview

### DirectoryStructureGenerator
- Creates the complete folder structure for the WordPress theme
- Sets up asset directories, block folders, and include directories

### ThemeFilesGenerator
- Generates core theme files (style.css, functions.php, index.php, etc.)
- Processes templates with theme-specific placeholders
- Creates additional PHP files (single.php, 404.php, customizer.php)

### TemplatePartsGenerator
- Creates modular template parts for header, footer, and navigation
- Processes template files with theme-specific variables

### ACFBlocksGenerator
- Generates Advanced Custom Fields custom blocks
- Creates block.json files and ACF field configurations
- Sets up block PHP templates and CSS styles

### PluginManager
- Handles interactive plugin selection using inquirer
- Downloads plugins from WordPress.org repository
- Extracts plugin ZIP files and manages existing plugins

### SCSSGenerator
- Sets up SCSS compilation structure
- Creates SCSS variables, mixins, and component files
- Generates package.json with Sass build scripts

## Usage

Each generator is imported and instantiated in the main WordPressThemeGenerator class, allowing for better separation of concerns and easier maintenance.
