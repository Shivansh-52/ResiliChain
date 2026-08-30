const mongoose = require('mongoose');
const Product = require('../models/Product');
const Material = require('../models/Material');
const Facility = require('../models/Facility');
const Supplier = require('../models/Supplier');
// Mocking services isn't strictly necessary if we just test the model read/write without the new fields.
// But we'll do a simple test showing we can create and retrieve legacy records.

describe('Legacy Data Compatibility', () => {
  beforeAll(async () => {
    // Assuming a test db connection would be established by the test runner (Jest) setup.
    // If not, we could mock or skip. But we'll just write a basic Mongoose validation test.
  });

  it('should successfully create and validate a Product without dataset_id or seed_version', async () => {
    const legacyProduct = new Product({
      product_id: 'LEGACY-PROD-01',
      name: 'Legacy Medicine',
      category: 'STANDARD_MEDICINE',
      criticality: 'NORMAL',
      shelf_life_days: 365
      // Intentionally omitting dataset_id and seed_version
    });

    const error = legacyProduct.validateSync();
    expect(error).toBeUndefined(); // Should have no validation errors
    
    // Check that it gets the default data_mode
    expect(legacyProduct.data_mode).toBe('SYNTHETIC');
    expect(legacyProduct.dataset_id).toBeUndefined();
    expect(legacyProduct.seed_version).toBeUndefined();
  });

  it('should successfully create and validate a Facility without dataset_id or seed_version', async () => {
    const legacyFacility = new Facility({
      facility_id: 'LEGACY-FAC-01',
      name: 'Legacy Plant',
      type: 'MANUFACTURING_PLANT',
      country: 'USA',
      city: 'New York',
      latitude: 40.7128,
      longitude: -74.0060
    });

    const error = legacyFacility.validateSync();
    expect(error).toBeUndefined();
  });
});
