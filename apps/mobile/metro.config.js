const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

// Ensure drive letter casing compatibility on Windows (C:\ vs c:\)
const driveUpper = workspaceRoot.charAt(0).toUpperCase() + workspaceRoot.slice(1);
const driveLower = workspaceRoot.charAt(0).toLowerCase() + workspaceRoot.slice(1);

const config = getDefaultConfig(projectRoot);

config.watchFolders = Array.from(new Set([
  workspaceRoot,
  driveUpper,
  driveLower,
  path.resolve(workspaceRoot, 'node_modules'),
  path.resolve(driveLower, 'node_modules'),
]));

config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

module.exports = config;
