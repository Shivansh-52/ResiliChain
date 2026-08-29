require('dotenv').config();
const mongoose = require('mongoose');
const Facility = require('./models/Facility');
const Supplier = require('./models/Supplier');

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const facs = await Facility.find({ facility_name: /Kathmandu|Himalayan/i });
  console.log("FACILITIES:", JSON.stringify(facs, null, 2));

  const suppliers = await Supplier.find();
  console.log("SUPPLIERS:", JSON.stringify(suppliers, null, 2));

  process.exit(0);
});
