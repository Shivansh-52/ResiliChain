const fs = require('fs');
const path = require('path');

const frontendDir = path.resolve(__dirname, 'frontend/src');

function replaceAPI(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let needsSave = false;

    // Remove any hardcoded const API_BASE = 'http://localhost:3000/api';
    if (content.includes("const API_BASE = 'http://localhost:3000/api';")) {
        content = content.replace(/const API_BASE = 'http:\/\/localhost:3000\/api';\s*/g, '');
        needsSave = true;
    }

    // Replace inline http://localhost:3000/api with ${API_BASE} if using backticks
    if (content.includes('http://localhost:3000/api')) {
        content = content.replace(/http:\/\/localhost:3000\/api/g, '${API_BASE}');
        needsSave = true;
    }

    if (needsSave) {
        // Only add import if it uses API_BASE
        if (content.includes('API_BASE') && !content.includes('import API_BASE')) {
            // Count depth for import path
            const depth = filePath.split(path.sep).length - frontendDir.split(path.sep).length;
            const prefix = depth === 1 ? './' : '../'.repeat(depth - 1);
            content = `import API_BASE from '${prefix}config';\n` + content;
            
            // Fix any single quotes containing API_BASE interpolation
            content = content.replace(/'\$\{API_BASE\}([^']+)'/g, '`${API_BASE}$1`');
        }
        fs.writeFileSync(filePath, content);
        console.log('Updated', filePath);
    }
}

function scanDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            scanDir(fullPath);
        } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
            if (!fullPath.endsWith('config.js')) {
                replaceAPI(fullPath);
            }
        }
    }
}

scanDir(frontendDir);
console.log('Done.');
