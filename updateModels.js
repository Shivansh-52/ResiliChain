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
        console.log(`Skipping ${model} - not found`);
        continue;
    }
    
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Check if already modified
    if (content.includes('dataset_id')) {
        console.log(`Skipping ${model} - already has dataset_id`);
        continue;
    }

    const regex = /(data_mode:\s*\{[^}]+\},?)/;
    if (regex.test(content)) {
        content = content.replace(regex, `$1\n  dataset_id: { type: String },\n  seed_version: { type: String },`);
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${model}`);
    } else {
        console.log(`Could not find data_mode in ${model}`);
    }
}
