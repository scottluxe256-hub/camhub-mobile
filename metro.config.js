const fs = require('fs');
const { EventEmitter } = require('events');
const { getDefaultConfig } = require('expo/metro-config');

// Hemat jatah inotify Android/Termux: skip fs.watch di dalam node_modules
// agar live reload pada src/ dan assets/ tetap jalan mulus tanpa ENOSPC
const originalWatch = fs.watch;
fs.watch = function patchedWatch(filename, ...args) {
  const targetPath =
    typeof filename === 'string' ? filename : filename?.toString?.() ?? '';

  if (targetPath.includes('node_modules')) {
    const dummyWatcher = new EventEmitter();
    dummyWatcher.close = () => {};
    dummyWatcher.ref = () => dummyWatcher;
    dummyWatcher.unref = () => dummyWatcher;
    return dummyWatcher;
  }

  return originalWatch.call(fs, filename, ...args);
};

const config = getDefaultConfig(__dirname);

if (!config.resolver.assetExts.includes('avif')) {
  config.resolver.assetExts.push('avif');
}

// Batasi worker agar pemakaian RAM di Termux tetap ringan
config.maxWorkers = 2;

module.exports = config;
