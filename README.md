# Instagram AI CRM

Instagram Direct xabarlarni AI yordamida qayta ishlab, tayyor buyurtmalarni avtomatik ravishda Google Sheets va Telegram guruhga yuboradigan SaaS platformaning MVP versiyasi.

## Texnik qismlar

### Backend (Node.js + Express)
- **Express.js** - REST API server
- **MongoDB** - Ma'lumotlar bazasi (mahsulotlar va buyurtmalar)
- **OpenAI API (GPT-4o-mini)** - Mijoz bilan suhbatlashish va buyurtma ma'lumotlarini ajratib olish
- **Google Sheets API** - Buyurtmalarni jadvalga yozish
- **Telegram Bot API** - Bildirishnomalar yuborish
- **Meta Graph API** - Instagram Direct webhook

### Frontend (Next.js)
- **Next.js 15** - React framework
- **TypeScript** - Tipik kod
- **Tailwind CSS** - Stiller
- **Admin panel** - Mahsulotlar bazasi, buyurtmalar va statistika

## Arxitektura

```
Instagram Direct
    ↓ (Webhook)
Backend (Express)
    ↓
OpenAI (GPT-4o-mini) → Suhbat va buyurtma ajratib olish
    ↓
MongoDB (Ma'lumotlar bazasi)
    ↓
Google Sheets + Telegram (Bildirishnomalar)
    ↓
Frontend (Admin panel)
```

## O'rnatish

### Talablar
- Node.js 18+
- MongoDB (lokal yoki cloud)
- OpenAI API kaliti
- Google Cloud Project (Sheets API)
- Telegram Bot token
- Meta Developer Account (Instagram)

### 1. Backend o'rnatish

```bash
cd backend
npm install
cp .env.example .env
```

`.env` faylini to'ldiring:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/instagram_crm
INSTAGRAM_APP_ID=sizning_app_id
INSTAGRAM_APP_SECRET=sizning_app_secret
INSTAGRAM_ACCESS_TOKEN=sizning_access_token
INSTAGRAM_VERIFY_token=sizning_verify_token
OPENAI_API_KEY=sk-...
GOOGLE_SHEETS_CREDENTIALS='{"type":"service_account",...}'
GOOGLE_SHEETS_SPREADSHEET_ID=sizning_spreadsheet_id
TELEGRAM_BOT_TOKEN=sizning_bot_token
TELEGRAM_CHAT_ID=sizning_chat_id
FRONTEND_URL=http://localhost:3001
```

### 2. Frontend o'rnatish

```bash
cd frontend
npm install
```

### 3. MongoDB ishga tushirish

Lokal MongoDB:
```bash
mongod
```

Yoki MongoDB Atlas cloud database ishlatishingiz mumkin.

### 4. Google Sheets API sozlash

1. [Google Cloud Console](https://console.cloud.google.com/) da yangi project yarating
2. Google Sheets API ni yoqing
3. Service Account yarating va JSON kalitini yuklab oling
4. JSON faylni `.env` dagi `GOOGLE_SHEETS_CREDENTIALS` ga nusxalang
5. Yangi Google Sheet yarating va `GOOGLE_SHEETS_SPREADSHEET_ID` ni qo'shing
6. Service Account emailini Sheetni share qiling (edit access)

### 5. Telegram Bot yaratish

1. [@BotFather](https://t.me/botfather) orqali yangi bot yarating
2. Tokenni `.env` ga qo'shing
3. O'zingiz yoki guruhni boshqaruvchi sifatida botni qo'shing
4. Chat ID ni olish uchun `@userinfobot` yoki `@getidsbot` ishlating
5. Chat ID ni `.env` ga qo'shing

### 6. Instagram Webhook sozlash

1. [Meta for Developers](https://developers.facebook.com/) da yangi app yarating
2. Instagram Basic Display API qo'shing
3. App ID, App Secret va Access Token oling
4. Verify token tanlang (masalan: `my_secret_token_123`)
5. Webhook URL: `https://sizning-domain.com/webhook` (development uchun ngrok ishlating)
6. Webhook verification: `GET /webhook?hub.mode=subscribe&hub.verify_token=YOUR_TOKEN&hub.challenge=CHALLENGE`

## Ishga tushirish

### Backend (Terminal 1)
```bash
cd backend
npm run dev
```

### Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```

Frontend: http://localhost:3001
Backend API: http://localhost:3000

## Ma'lumotlar bazasi sxemasi

### Product (Mahsulot)
```javascript
{
  name: String (required),
  price: Number (required),
  description: String,
  category: String,
  sizes: [String],
  colors: [String],
  available: Boolean (default: true),
  imageUrl: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Order (Buyurtma)
```javascript
{
  customerName: String (required),
  phone: String (required),
  product: {
    name: String (required),
    size: String,
    color: String
  },
  address: String (required),
  totalPrice: Number (required),
  instagramUserId: String,
  instagramUsername: String,
  status: String (enum: pending, confirmed, processing, shipped, delivered, cancelled),
  deliveryType: String (enum: tashkent, region),
  deliveryCost: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## API Yo'nalishlari

### Products
- `GET /api/products` - Barcha mahsulotlar
- `GET /api/products/:id` - Bitta mahsulot
- `POST /api/products` - Yangi mahsulot
- `PUT /api/products/:id` - Mahsulotni tahrirlash
- `DELETE /api/products/:id` - Mahsulotni o'chirish

### Orders
- `GET /api/orders` - Barcha buyurtmalar
- `GET /api/orders/:id` - Bitta buyurtma
- `PATCH /api/orders/:id/status` - Holatni o'zgartirish
- `GET /api/orders/stats/summary` - Statistika

### Webhook
- `GET /webhook` - Instagram webhook verification
- `POST /webhook` - Instagram xabarlarni qabul qilish

## Frontend Funksiyalari

1. **Dashboard** - Buyurtmalar statistikasi (jami, kutilmoqda, tasdiqlangan, yetkazilmoqda, daromad)
2. **Mahsulotlar** - CRUD operatsiyalari (qo'shish, tahrirlash, o'chirish)
3. **Buyurtmalar** - Ro'yxat, filtr, holatni o'zgartirish

## Ishlash mexanizmi

1. Mijoz Instagram Direct orqali xabar yuboradi
2. Meta webhook orqali backendga yetib keladi
3. OpenAI xabarni qayta ishlaydi va javob beradi
4. Agar barcha ma'lumotlar to'plangan bo'lsa `[ORDER_READY]` teg qo'shiladi
5. Backend buyurtmani MongoDB, Google Sheets va Telegram'ga yuboradi
6. Admin panel orqali buyurtmalarni boshqarish mumkin

## Keyingi imkoniyatlar (Production uchun)

- [ ] Redis - suhbat tarixini saqlash
- [ ] JWT autentifikatsiya
- [ ] Kamera yoki fayl yuklash (mahsulot rasmlari)
- [ ] Ko'p do'kon qo'llab-quvvatlash
- [ ] Analytics va reporting
- [ ] SMS va email bildirishnomalar
- [ ] Payment integratsiya (Click, Payme, Uzum)
- [ ] Instagram Story va Comments webhook
- [ ] Multi-language qo'llab-quvvatlash

## Xavfsizlik

- Environment variables orqali maxfiy ma'lumotlarni saqlang
- HTTPS ishlating (production)
- API rate limiting qo'shing
- Input validation
- CORS proper configuration

## Yordam

Agar muammo bo'lsa:
1. Backend va frontend loglarini tekshiring
2. MongoDB connection holatini tekshiring
3. API keys va tokens to'g'ri ekanligini tekshiring
4. Webhook URL public bo'lishi kerak (ngrok ishlating development uchun)

## Litsenziya

MIT
