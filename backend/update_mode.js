const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.js')) {
      results.push(file);
    }
  });
  return results;
}

const files = walk(path.join(__dirname, 'adapters'));
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  if (content.includes("mode: 'LIVE'")) {
    content = content.replace(/mode:\s*'LIVE'/g, "data_mode: 'LIVE'");
    fs.writeFileSync(file, content);
    console.log(`Updated ${file}`);
  }
});
console.log('Done!');
