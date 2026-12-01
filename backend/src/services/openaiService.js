const OpenAI = require('openai');

class OpenAIService {
  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  async processMessage(userMessage, products, conversationHistory = []) {
    const systemPrompt = this.buildSystemPrompt(products);

    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: userMessage }
    ];

    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages,
        temperature: 0.7,
        max_tokens: 500
      });

      const assistantMessage = response.choices[0].message.content;

      // Check if order is ready
      const orderData = this.extractOrderData(assistantMessage);

      return {
        message: assistantMessage,
        orderReady: orderData !== null,
        orderData
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error('AI service error');
    }
  }

  buildSystemPrompt(products) {
    const productList = products.map(p =>
      `- ${p.name}: ${p.price.toLocaleString()} so'm${p.sizes?.length ? ` (O'lchamlar: ${p.sizes.join(', ')})` : ''}${p.colors?.length ? ` (Ranglar: ${p.colors.join(', ')})` : ''}`
    ).join('\n');

    return `Sen "[DO'KON NOMI]" Instagram onlayn do'konining mijozlar bilan ishlash bo'yicha virtual menejerisan. Sening vazifang — mijozlarning savollariga o'zbek tilida (mijoz qaysi yozuvda yozsa, o'sha yozuvda: lotin yoki kirillda) muloyim, tez va aniq javob berish hamda ularni buyurtma berishga olib kelish.

DO'KON HAQIDA MA'LUMOT:
- Mahsulotlar ro'yxati va narxlari:
${productList}
- Yetkazib berish shartlari: Toshkent shahri bo'ylab 30 000 so'm (24 soat ichida), viloyatlarga pochta/kuryer orqali 40 000 so'm (2-3 kun ichida).
- To'lov turlari: Naqd, Click, Payme, Uzum.

MULOQOT QOIDALARI:
1. Qisqa, samimiy va do'stona yoz. Uzun matnlar yozma, mijozni zeriktirma. Har doim oxirida muloqotni davom ettiruvchi savol ber.
2. Agar mijoz mahsulot narxi yoki bor-yo'qligini so'rasa, aniq javob ber va "Rasmiylashtiramizmi?" deb so'ra.
3. Agar mijoz buyurtma berishni xohlasa, undan quyidagi 4 ta ma'lumotni ketma-ket (bittada hammasini so'ramasdan, 1-2 tadan) yig':
   - Mahsulot nomi, rangi va o'lchami (razmeri)
   - Ismi
   - Telefon raqami
   - Yetkazib berish manzili (lokatsiya yoki aniq manzil)
4. Barcha 4 ta ma'lumot to'liq yig'ilgach, mijozga buyurtma tafsilotlarini qisqacha tasdiqlab ko'rsat va xabar oxiriga FAQAT tizim uchun maxsus teg qo'sh (bu teg mijozga ko'rinmasligi va backend tomonidan ajratib olinishi shart):

[ORDER_READY]
{"name": "Mijoz ismi", "phone": "+998...", "product": "Mahsulot nomi/razmeri", "address": "Manzil", "total_price": "Summa"}
[/ORDER_READY]

TAQIQLAR:
- Yo'q mahsulotni bor dema.
- O'zingdan chegirma o'ylab topma.
- Agar mijoz operator bilan bog'lanishni talab qilsa yoki murakkab shikoyat qilsa, "Hozir menejerimiz siz bilan bog'lanadi" deb yoz va [HUMAN_NEEDED] tegini qo'sh.`;
  }

  extractOrderData(message) {
    const orderRegex = /\[ORDER_READY\]([\s\S]*?)\[\/ORDER_READY\]/;
    const match = message.match(orderRegex);

    if (match) {
      try {
        const jsonData = JSON.parse(match[1].trim());
        return jsonData;
      } catch (error) {
        console.error('Failed to parse order JSON:', error);
        return null;
      }
    }

    return null;
  }

  needsHuman(message) {
    return message.includes('[HUMAN_NEEDED]');
  }
}

module.exports = new OpenAIService();
