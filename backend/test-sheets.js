require('dotenv').config();
const sheetsService = require('./src/services/sheetsService');

async function testSheets() {
  console.log('=== Google Sheets Integration Test ===\n');

  console.log('Checking environment variables:');
  console.log('- GOOGLE_SHEET_ID:', process.env.GOOGLE_SHEET_ID ? '✓ Set' : '✗ Missing');
  console.log('- GOOGLE_CLIENT_EMAIL:', process.env.GOOGLE_CLIENT_EMAIL ? '✓ Set' : '✗ Missing');
  console.log('- GOOGLE_PRIVATE_KEY:', process.env.GOOGLE_PRIVATE_KEY ? '✓ Set' : '✗ Missing');
  console.log('');

  try {
    console.log('Initializing Google Sheets service...');
    await sheetsService.initialize();
    console.log('✓ Google Sheets service initialized successfully\n');

    console.log('Testing addOrder...');
    const testOrder = {
      customerName: 'Test Mijoz',
      phone: '+998901234567',
      product: {
        name: 'Erkaklar krossovkasi/Oq/42',
        size: '42',
        color: 'Oq'
      },
      address: 'Toshkent shahri, Yunusobod tumani',
      totalPrice: 380000,
      status: 'pending',
      instagramUsername: 'test_user'
    };

    await sheetsService.addOrder(testOrder);
    console.log('✓ Test order added to Google Sheets successfully\n');

    console.log('Test completed! Please check your Google Sheet.');
    process.exit(0);
  } catch (error) {
    console.error('✗ Test failed:', error.message);
    console.error('\nError details:', error);
    process.exit(1);
  }
}

testSheets();
