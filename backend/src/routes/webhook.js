const express = require('express');
const router = express.Router();
const axios = require('axios');
const Product = require('../models/Product');
const Order = require('../models/Order');
const openaiService = require('../services/openaiService');
const sheetsService = require('../services/sheetsService');
const telegramService = require('../services/telegramService');

// Store conversation history (in production, use Redis/database)
const conversationHistory = new Map();

// Webhook verification
router.get('/', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.INSTAGRAM_VERIFY_TOKEN) {
    console.log('Webhook verified');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Webhook handler
router.post('/', async (req, res) => {
  try {
    const data = req.body;

    if (data.object === 'page') {
      for (const entry of data.entry) {
        for (const messaging of entry.messaging) {
          await processMessage(messaging);
        }
      }
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).send('Error');
  }
});

async function processMessage(messaging) {
  const senderId = messaging.sender.id;
  const message = messaging.message;

  if (!message || !message.text) {
    return;
  }

  const userMessage = message.text;
  console.log(`Message from ${senderId}: ${userMessage}`);

  // Get conversation history
  const history = conversationHistory.get(senderId) || [];

  // Get products from database
  const products = await Product.find({ available: true });

  // Process with OpenAI
  const { message: aiResponse, orderReady, orderData } = await openaiService.processMessage(
    userMessage,
    products,
    history
  );

  // Update conversation history
  history.push({ role: 'user', content: userMessage });
  history.push({ role: 'assistant', content: aiResponse });
  conversationHistory.set(senderId, history.slice(-12)); // Keep last 12 messages

  // Clean the message (remove tags)
  const cleanResponse = aiResponse.replace(/\[ORDER_READY\][\s\S]*?\[\/ORDER_READY\]/, '').replace(/\[HUMAN_NEEDED\]/, '');

  // Send response to Instagram
  await sendInstagramMessage(senderId, cleanResponse);

  // If order is ready, process it
  if (orderReady && orderData) {
    await processOrder(orderData, senderId);
  }

  // If human needed, notify
  if (openaiService.needsHuman(aiResponse)) {
    await telegramService.sendMessage(`⚠️ Operator talab qilmoqda\nUser ID: ${senderId}\nXabar: ${userMessage}`);
  }
}

async function sendInstagramMessage(recipientId, text) {
  try {
    const url = `https://graph.facebook.com/v18.0/${process.env.INSTAGRAM_APP_ID}/messages`;
    const response = await axios.post(url, {
      recipient: { id: recipientId },
      message: { text }
    }, {
      params: { access_token: process.env.INSTAGRAM_ACCESS_TOKEN }
    });

    console.log('Message sent to Instagram');
  } catch (error) {
    console.error('Instagram send error:', error);
  }
}

async function processOrder(orderData, instagramUserId) {
  try {
    // Calculate delivery cost
    const isTashkent = orderData.address.toLowerCase().includes('toshkent');
    const deliveryCost = isTashkent ? 30000 : 40000;

    // Parse product from database to get exact price
    const product = await Product.findOne({ name: { $regex: orderData.product.split('/')[0], $options: 'i' } });

    const totalPrice = product ? product.price + deliveryCost : parseInt(orderData.total_price);

    // Create order in database
    const order = new Order({
      customerName: orderData.name,
      phone: orderData.phone,
      product: {
        name: orderData.product,
        size: orderData.product.split('/').slice(1).join('/') || null
      },
      address: orderData.address,
      totalPrice,
      instagramUserId,
      status: 'pending',
      deliveryType: isTashkent ? 'tashkent' : 'region',
      deliveryCost
    });

    await order.save();

    // Add to Google Sheets
    await sheetsService.addOrder({
      customerName: order.customerName,
      phone: order.phone,
      product: order.product,
      address: order.address,
      totalPrice: order.totalPrice,
      status: order.status,
      instagramUsername: order.instagramUsername
    });

    // Send Telegram notification
    await telegramService.sendOrderNotification({
      customerName: order.customerName,
      phone: order.phone,
      product: order.product,
      address: order.address,
      totalPrice: order.totalPrice,
      instagramUsername: order.instagramUsername
    });

    console.log('Order processed successfully');
  } catch (error) {
    console.error('Order processing error:', error);
  }
}

module.exports = router;
