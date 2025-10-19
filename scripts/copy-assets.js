/**
 * Build script to copy assets to dist
 */

const fs = require('fs');
const path = require('path');

const copyFile = (src, dest) => {
  const destDir = path.dirname(dest);
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }
  fs.copyFileSync(src, dest);
  console.log(`Copied: ${src} -> ${dest}`);
};

const copyDir = (src, dest) => {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      copyFile(srcPath, destPath);
    }
  }
};

// Main copy logic
console.log('Copying assets...');

// Copy manifest
copyFile('manifest.json', 'dist/manifest.json');

// Copy UI files
if (fs.existsSync('src/ui')) {
  copyDir('src/ui', 'dist/ui');
}

// Copy content scripts (if compiled separately)
if (fs.existsSync('src/content')) {
  if (!fs.existsSync('dist/content')) {
    fs.mkdirSync('dist/content', { recursive: true });
  }
}

// Create icons directory (placeholder)
if (!fs.existsSync('dist/icons')) {
  fs.mkdirSync('dist/icons', { recursive: true });
  
  // Create placeholder icon files
  ['16', '48', '128'].forEach(size => {
    const iconPath = `dist/icons/icon${size}.png`;
    if (!fs.existsSync(iconPath)) {
      // Create empty file as placeholder
      fs.writeFileSync(iconPath, '');
      console.log(`Created placeholder: ${iconPath}`);
    }
  });
}

console.log('Assets copied successfully!');
