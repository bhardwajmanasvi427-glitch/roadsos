const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

config.resolver.blockList = [
  /.*_tmp_\d+.*/,
  /.*\/android\/gradle\/.*/,
];

module.exports = config;
