const fs = require('fs');
const path = require('path');

const modelsDir = path.join(__dirname, 'backend', 'models');

const modelsToUpdate = [
    'Product.js', 'Material.js', 'Facility.js', 'Supplier.js',
    'Inventory.js', 'Shipment.js', 'ProductionOrder.js', 'Batch.js',
    'PurchaseOrder.js', 'LogisticsRoute.js', 'Demand.js'
];

for (const model of modelsToUpdate) {
    const filePath = path.join(modelsDir, model);
    if (!fs.existsSync(filePath)) {
        continue;
    }
    
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Fix missing comma after data_mode field if it was added
    const regex = /(data_mode:\s*\{[^}]+\})(?!\s*,)\s*\n\s*dataset_id:/g;
    if (regex.test(content)) {
        content = content.replace(regex, `$1,\n  dataset_id:`);
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Fixed missing comma in ${model}`);
    }
}
