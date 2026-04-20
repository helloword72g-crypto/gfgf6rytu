# 🎮 GameVault Pro

India's #1 gaming marketplace for Free Fire MAX & BGMI accounts and files.

## 📁 Project Structure

```
gamevault/
├── backend/          ← Flask API (deploy this on Railway)
│   ├── app.py        ← Main Flask app
│   ├── requirements.txt
│   ├── Procfile
│   ├── railway.json
│   ├── nixpacks.toml
│   ├── data/         ← Auto-created: products.json, settings.json
│   └── uploads/      ← Auto-created: images/, videos/
│
├── frontend/         ← React app (build locally, copy to backend/static)
│   ├── src/
│   │   ├── App.js    ← Full UI with admin panel
│   │   └── index.js
│   ├── public/
│   │   └── index.html
│   └── package.json
│
├── build.sh          ← Run this to build React → Flask static
└── README.md
```

---

## 🚀 Railway Deployment (Step by Step)

### Step 1: Build React App Locally

```bash
# Make sure you have Node.js installed
cd frontend
npm install
npm run build

# Copy build to backend
cd ..
cp -r frontend/build backend/static
```

Or just run:
```bash
bash build.sh
```

### Step 2: Deploy `backend/` folder on Railway

1. Go to [railway.app](https://railway.app) → New Project
2. Click **"Deploy from GitHub repo"**
3. Push your code to GitHub first:

```bash
cd backend
git init
git add .
git commit -m "GameVault Pro - initial deploy"
git branch -M main
git remote add origin https://github.com/YOURUSERNAME/gamevault-backend.git
git push -u origin main
```

4. On Railway → Connect your GitHub repo
5. Railway will auto-detect Python and use `nixpacks.toml`

### Step 3: Set Environment Variables on Railway

In Railway dashboard → Variables tab, add:

```
PORT=5000
```

That's it! Railway sets `$PORT` automatically.

### Step 4: Get Your URL

Railway gives you a URL like:
```
https://gamevault-backend-production.up.railway.app
```

Your site will be live at that URL! 🎉

---

## 🔧 Local Development

### Run Backend Only

```bash
cd backend
pip install -r requirements.txt
python app.py
# Runs on http://localhost:5000
```

### Run Frontend (Dev Mode)

```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
# API calls proxy to http://localhost:5000
```

---

## 🔐 Admin Panel

- Open the website → tap **G avatar** (top right) or go to **Profile → Admin Panel**
- Default password: **`admin123`**

### Admin Features:
- ✏️ Create / Edit / Delete any listing
- 📷 Upload multiple images per listing (real file upload)
- 🎥 Upload video proof OR paste Telegram link
- ⭐ Feature/Unfeature listings on homepage
- 🔄 Quick status change: Active / Sold / Hidden / Pending
- ⚙️ Site settings: name, ticker, UPI, USDT, Telegram

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products (filter by game, type, status, q) |
| GET | `/api/products/:id` | Get single product |
| POST | `/api/products` | Create product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |
| POST | `/api/upload/image` | Upload image (multipart) |
| POST | `/api/upload/video` | Upload video (multipart) |
| POST | `/api/upload/delete` | Delete uploaded file |
| GET | `/api/settings` | Get site settings |
| PUT | `/api/settings` | Update site settings |
| GET | `/api/stats` | Get dashboard stats |
| GET | `/health` | Health check |

---

## ⚠️ Important Notes

1. **Uploads on Railway** — Railway has ephemeral storage. Files uploaded will reset on redeploy.
   - For persistent uploads, connect **Cloudinary** or **AWS S3** (upgrade app.py upload functions)
   - Or use Railway's **Volume** feature (paid plan)

2. **Data persistence** — `products.json` and `settings.json` also reset on redeploy.
   - For production, replace with **PostgreSQL** (Railway has free Postgres addon)

3. **Admin password** — Change `ADMIN_PW = 'admin123'` in `frontend/src/App.js` before deploying.

---

## 💡 Upgrade to PostgreSQL (Optional)

Railway offers free PostgreSQL. To connect:

1. Add PostgreSQL service in Railway
2. Copy `DATABASE_URL` from Railway variables
3. Update `app.py` to use `psycopg2` instead of JSON files

```python
import psycopg2
DATABASE_URL = os.environ.get('DATABASE_URL')
```

---

## 📞 Support

Built with Flask + React. For issues contact via Telegram.
