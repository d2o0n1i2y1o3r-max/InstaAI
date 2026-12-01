const TelegramBot = require('node-telegram-bot-api');

class TelegramService {
  constructor() {
    this.bot = null;
    this.chatId = process.env.TELEGRAM_CHAT_ID;
  }

  initialize() {
    if (!process.env.TELEGRAM_BOT_TOKEN) {
      console.warn('Telegram bot token not configured');
      return;
    }

    this.bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: false });
    console.log('Telegram service initialized');
  }

  async sendOrderNotification(orderData) {
    if (!this.bot) {
      this.initialize();
    }

    if (!this.bot || !this.chatId) {
      console.warn('Telegram bot not configured');
      return;
    }

    const message = `
🆕 YANGI BUYURTMA

👤 Mijoz: ${orderData.customerName}
📱 Telefon: ${orderData.phone}
📦 Mahsulot: ${orderData.product.name}
${orderData.product.size ? `📏 O'lcham: ${orderData.product.size}` : ''}
${orderData.product.color ? `🎨 Rang: ${orderData.product.color}` : ''}
📍 Manzil: ${orderData.address}
💰 Narx: ${orderData.totalPrice} so'm
${orderData.instagramUsername ? `📷 Instagram: @${orderData.instagramUsername}` : ''}
⏰ Vaqt: ${new Date().toLocaleString('uz-UZ')}
    `.trim();

    try {
      await this.bot.sendMessage(this.chatId, message, { parse_mode: 'HTML' });
      console.log('Telegram notification sent');
    } catch (error) {
      console.error('Telegram send error:', error);
    }
  }

  async sendMessage(text) {
    if (!this.bot) {
      this.initialize();
    }

    if (!this.bot || !this.chatId) {
      console.warn('Telegram bot not configured');
      return;
    }

    try {
      await this.bot.sendMessage(this.chatId, text);
    } catch (error) {
      console.error('Telegram send error:', error);
    }
  }
}

module.exports = new TelegramService();
