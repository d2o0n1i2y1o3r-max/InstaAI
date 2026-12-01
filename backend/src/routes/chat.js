const express = require('express');
const router = express.Router();
const openaiService = require('../services/openaiService');

// Test chat endpoint for frontend
router.post('/test', async (req, res) => {
  try {
    const { message, history = [], products = [] } = req.body;

    const { message: aiResponse, orderReady, orderData } = await openaiService.processMessage(
      message,
      products,
      history
    );

    res.json({
      message: aiResponse,
      orderReady,
      orderData
    });
  } catch (error) {
    console.error('Chat test error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
