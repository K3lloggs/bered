// Default Expo Metro config, with the owner dashboard excluded.
//
// The dashboard/ folder is a separate Vite + React app with its own node_modules
// (its own copy of react, react-dom, firebase, …). Without this exclusion, Metro
// scans those files and throws "jest-haste-map: Haste module naming collision"
// when running `npx expo start`.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.blockList = [/[/\\]dashboard[/\\].*/];

module.exports = config;
