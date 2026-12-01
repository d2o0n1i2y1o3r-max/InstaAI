const { google } = require('googleapis');

class SheetsService {
  constructor() {
    this.spreadsheetId = process.env.GOOGLE_SHEET_ID || process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
    this.sheets = null;
    this.auth = null;
  }

  async initialize() {
    try {
      let credentials;

      // Support both formats: old (JSON string) and new (separate fields)
      if (process.env.GOOGLE_CLIENT_EMAIL && process.env.GOOGLE_PRIVATE_KEY) {
        // New format: separate fields
        credentials = {
          type: 'service_account',
          project_id: process.env.GOOGLE_PROJECT_ID || 'your-project-id',
          private_key_id: process.env.GOOGLE_PRIVATE_KEY_ID || '',
          private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
          client_email: process.env.GOOGLE_CLIENT_EMAIL,
          client_id: process.env.GOOGLE_CLIENT_ID || '',
          auth_uri: 'https://accounts.google.com/o/oauth2/auth',
          token_uri: 'https://oauth2.googleapis.com/token',
          auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
          client_x509_cert_url: `https://www.googleapis.com/robot/v1/metadata/x509/${encodeURIComponent(process.env.GOOGLE_CLIENT_EMAIL)}`
        };
      } else if (process.env.GOOGLE_SHEETS_CREDENTIALS) {
        // Old format: JSON string
        credentials = JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS);
      } else {
        throw new Error('Google Sheets credentials not configured');
      }

      this.auth = new google.auth.GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/spreadsheets']
      });

      this.sheets = google.sheets({ version: 'v4', auth: this.auth });
      console.log('Google Sheets service initialized');
    } catch (error) {
      console.error('Google Sheets initialization error:', error);
      throw error;
    }
  }

  async addOrder(orderData) {
    if (!this.sheets) {
      await this.initialize();
    }

    const row = [
      new Date().toISOString(),
      orderData.customerName,
      orderData.phone,
      orderData.product.name,
      orderData.product.size || '',
      orderData.product.color || '',
      orderData.address,
      orderData.totalPrice,
      orderData.status,
      orderData.instagramUsername || ''
    ];

    try {
      await this.sheets.spreadsheets.values.append({
        spreadsheetId: this.spreadsheetId,
        range: 'Sheet1!A:J',
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [row]
        }
      });

      console.log('Order added to Google Sheets');
      return true;
    } catch (error) {
      console.error('Google Sheets append error:', error);
      throw error;
    }
  }

  async getOrders() {
    if (!this.sheets) {
      await this.initialize();
    }

    try {
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: 'Sheet1!A:J'
      });

      const rows = response.data.values || [];
      return rows;
    } catch (error) {
      console.error('Google Sheets get error:', error);
      throw error;
    }
  }
}

module.exports = new SheetsService();
