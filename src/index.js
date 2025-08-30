// Generator module exports
const DirectoryStructureGenerator = require('./generators/directoryStructure');
const ThemeFilesGenerator = require('./generators/themeFiles');
const TemplatePartsGenerator = require('./generators/templateParts');
const ACFBlocksGenerator = require('./generators/acfBlocks');
const GutenbergBlocksGenerator = require('./generators/gutenbergBlocks');
const PluginManager = require('./generators/pluginManager');
const SCSSGenerator = require('./generators/scssGenerator');

module.exports = {
    DirectoryStructureGenerator,
    ThemeFilesGenerator,
    TemplatePartsGenerator,
    ACFBlocksGenerator,
    GutenbergBlocksGenerator,
    PluginManager,
    SCSSGenerator
};
