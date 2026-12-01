require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./src/models/Product');

const products = [
  {
    name: 'Erkaklar krossovkasi',
    price: 350000,
    description: 'Zamonaviy uslubdagi erkaklar uchun sport krossovkasi',
    category: 'Poyabzal',
    sizes: ['40', '41', '42', '43', '44'],
    colors: ['Oq', 'Qora'],
    available: true,
    imageUrl: ''
  },
  {
    name: 'Ayollar sumkasi',
    price: 280000,
    description: 'Eko-charm matodan tayyorlangan chiroyli ayollar sumkasi',
    category: 'Sumkalar',
    sizes: [],
    colors: ['Bej', 'Qora'],
    available: true,
    imageUrl: ''
  },
  {
    name: 'Smart soat Ultra 2',
    price: 220000,
    description: 'Zamonaviy aqlli soat, ko\'p funksiyali',
    category: 'Elektronika',
    sizes: [],
    colors: ['Qora'],
    available: true,
    imageUrl: ''
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');

    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products');

    // Insert new products
    await Product.insertMany(products);
    console.log('Inserted 10 products');

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
