import os
import uuid
import json
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
from datetime import datetime

app = Flask(__name__, static_folder='static', static_url_path='/static')
CORS(app, resources={r"/api/*": {"origins": "*"}})

# ── CONFIG ────────────────────────────────────────────────────────────────────
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'uploads')
ALLOWED_IMG   = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
ALLOWED_VID   = {'mp4', 'mov', 'avi', 'mkv', 'webm'}
MAX_IMG_SIZE  = 10 * 1024 * 1024   # 10 MB
MAX_VID_SIZE  = 100 * 1024 * 1024  # 100 MB
DATA_FILE     = os.path.join(os.path.dirname(__file__), 'data', 'products.json')
SETTINGS_FILE = os.path.join(os.path.dirname(__file__), 'data', 'settings.json')

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(os.path.join(UPLOAD_FOLDER, 'images'), exist_ok=True)
os.makedirs(os.path.join(UPLOAD_FOLDER, 'videos'), exist_ok=True)
os.makedirs(os.path.join(os.path.dirname(__file__), 'data'), exist_ok=True)

app.config['MAX_CONTENT_LENGTH'] = 150 * 1024 * 1024  # 150 MB max

# ── SEED DATA ─────────────────────────────────────────────────────────────────
SEED_PRODUCTS = [
    {"id": 1, "game": "freefire", "type": "id", "title": "Elite FF MAX – Diamond Rank", "price": 1499, "originalPrice": 2200, "level": "72", "rank": "Diamond III", "skins": "84", "elitePass": True, "seller": "xRaider99", "sellerRating": "4.8", "views": 312, "badge": "HOT", "images": [], "videoUrl": "", "telegramVideo": "", "tags": "Elite Pass,Diamond,84 Skins", "description": "Full account with 84 rare skins, Diamond III rank, 12 elite passes, and exclusive Cobra bundle.", "status": "active", "featured": True, "server": "India", "uid": "123456789", "createdAt": "2025-01-01"},
    {"id": 2, "game": "freefire", "type": "id", "title": "Heroic FF MAX – Skyler + Chrono", "price": 2999, "originalPrice": 4500, "level": "80", "rank": "Heroic", "skins": "130", "elitePass": True, "seller": "NeonBlazer", "sellerRating": "4.9", "views": 541, "badge": "FEATURED", "images": [], "videoUrl": "", "telegramVideo": "", "tags": "Heroic,Chrono,Skyler", "description": "Max level with Chrono & Skyler fully upgraded, 130+ skins, Heroic rank.", "status": "active", "featured": True, "server": "India", "uid": "987654321", "createdAt": "2025-01-02"},
    {"id": 3, "game": "bgmi", "type": "id", "title": "BGMI Conqueror – M416 Glacier", "price": 3499, "originalPrice": 5000, "level": "65", "rank": "Conqueror", "skins": "60", "elitePass": False, "seller": "ProSniperIN", "sellerRating": "4.7", "views": 290, "badge": "RARE", "images": [], "videoUrl": "", "telegramVideo": "", "tags": "Conqueror,M416 Glacier,RP", "description": "Season conqueror, M416 Glacier permanent, Kar98k Dragon, 3000+ UC spent.", "status": "active", "featured": True, "server": "India", "uid": "456789123", "createdAt": "2025-01-03"},
    {"id": 4, "game": "freefire", "type": "file", "title": "FF MAX OB47 High FPS Config", "price": 199, "originalPrice": 399, "level": "", "rank": "", "skins": "", "elitePass": False, "seller": "ConfigKing", "sellerRating": "4.6", "views": 820, "badge": "NEW", "images": [], "videoUrl": "", "telegramVideo": "", "tags": "Config,OB47,High FPS", "description": "Latest OB47 config for 90Hz + high FPS on low-end phones.", "status": "active", "featured": False, "server": "", "uid": "", "createdAt": "2025-01-04"},
    {"id": 5, "game": "bgmi", "type": "file", "title": "BGMI No Recoil Sensitivity Pack", "price": 149, "originalPrice": 299, "level": "", "rank": "", "skins": "", "elitePass": False, "seller": "SenseiPro", "sellerRating": "4.4", "views": 1240, "badge": "TRENDING", "images": [], "videoUrl": "", "telegramVideo": "", "tags": "Sensitivity,No Recoil,Gyro", "description": "Best sensitivity config for zero recoil. Claw & thumbs both.", "status": "active", "featured": False, "server": "", "uid": "", "createdAt": "2025-01-05"},
]

SEED_SETTINGS = {
    "siteName": "GameVault Pro",
    "ticker": "🔥 New accounts daily · 🔒 Escrow Protected · ⚡ Fast Delivery",
    "heroSubtitle": "India's #1 marketplace for FF MAX & BGMI",
    "footerTagline": "Trusted by 12,000+ gamers across India",
    "telegramSupport": "https://t.me/",
    "whatsapp": "",
    "upiId": "",
    "usdtWallet": ""
}

# ── HELPERS ───────────────────────────────────────────────────────────────────
def load_products():
    if not os.path.exists(DATA_FILE):
        save_products(SEED_PRODUCTS)
        return SEED_PRODUCTS
    with open(DATA_FILE, 'r') as f:
        return json.load(f)

def save_products(products):
    with open(DATA_FILE, 'w') as f:
        json.dump(products, f, indent=2)

def load_settings():
    if not os.path.exists(SETTINGS_FILE):
        save_settings(SEED_SETTINGS)
        return SEED_SETTINGS
    with open(SETTINGS_FILE, 'r') as f:
        return json.load(f)

def save_settings(settings):
    with open(SETTINGS_FILE, 'w') as f:
        json.dump(settings, f, indent=2)

def allowed_file(filename, allowed):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed

def get_base_url():
    return request.host_url.rstrip('/')

# ── PRODUCTS API ──────────────────────────────────────────────────────────────
@app.route('/api/products', methods=['GET'])
def get_products():
    products = load_products()
    game   = request.args.get('game')
    ptype  = request.args.get('type')
    status = request.args.get('status', 'active')
    search = request.args.get('q', '').lower()

    if status != 'all':
        products = [p for p in products if p.get('status') == status]
    if game:
        products = [p for p in products if p.get('game') == game]
    if ptype:
        products = [p for p in products if p.get('type') == ptype]
    if search:
        products = [p for p in products if search in p.get('title', '').lower()]

    return jsonify({"success": True, "products": products, "total": len(products)})

@app.route('/api/products/<int:pid>', methods=['GET'])
def get_product(pid):
    products = load_products()
    product = next((p for p in products if p['id'] == pid), None)
    if not product:
        return jsonify({"success": False, "error": "Not found"}), 404
    return jsonify({"success": True, "product": product})

@app.route('/api/products', methods=['POST'])
def create_product():
    data = request.get_json()
    products = load_products()
    new_id = max((p['id'] for p in products), default=0) + 1
    product = {
        "id": new_id,
        "game": data.get('game', 'freefire'),
        "type": data.get('type', 'id'),
        "title": data.get('title', ''),
        "price": int(data.get('price', 0)),
        "originalPrice": int(data.get('originalPrice', 0)),
        "level": data.get('level', ''),
        "rank": data.get('rank', ''),
        "skins": data.get('skins', ''),
        "elitePass": data.get('elitePass', False),
        "seller": data.get('seller', ''),
        "sellerRating": data.get('sellerRating', '4.5'),
        "views": int(data.get('views', 0)),
        "badge": data.get('badge', ''),
        "images": data.get('images', []),
        "videoUrl": data.get('videoUrl', ''),
        "telegramVideo": data.get('telegramVideo', ''),
        "tags": data.get('tags', ''),
        "description": data.get('description', ''),
        "status": data.get('status', 'active'),
        "featured": data.get('featured', False),
        "server": data.get('server', ''),
        "uid": data.get('uid', ''),
        "createdAt": datetime.now().strftime('%Y-%m-%d'),
    }
    products.append(product)
    save_products(products)
    return jsonify({"success": True, "product": product}), 201

@app.route('/api/products/<int:pid>', methods=['PUT'])
def update_product(pid):
    data = request.get_json()
    products = load_products()
    idx = next((i for i, p in enumerate(products) if p['id'] == pid), None)
    if idx is None:
        return jsonify({"success": False, "error": "Not found"}), 404
    products[idx].update({
        "game": data.get('game', products[idx]['game']),
        "type": data.get('type', products[idx]['type']),
        "title": data.get('title', products[idx]['title']),
        "price": int(data.get('price', products[idx]['price'])),
        "originalPrice": int(data.get('originalPrice', products[idx]['originalPrice'])),
        "level": data.get('level', products[idx].get('level', '')),
        "rank": data.get('rank', products[idx].get('rank', '')),
        "skins": data.get('skins', products[idx].get('skins', '')),
        "elitePass": data.get('elitePass', products[idx].get('elitePass', False)),
        "seller": data.get('seller', products[idx].get('seller', '')),
        "sellerRating": data.get('sellerRating', products[idx].get('sellerRating', '4.5')),
        "views": int(data.get('views', products[idx].get('views', 0))),
        "badge": data.get('badge', products[idx].get('badge', '')),
        "images": data.get('images', products[idx].get('images', [])),
        "videoUrl": data.get('videoUrl', products[idx].get('videoUrl', '')),
        "telegramVideo": data.get('telegramVideo', products[idx].get('telegramVideo', '')),
        "tags": data.get('tags', products[idx].get('tags', '')),
        "description": data.get('description', products[idx]['description']),
        "status": data.get('status', products[idx]['status']),
        "featured": data.get('featured', products[idx]['featured']),
        "server": data.get('server', products[idx].get('server', '')),
        "uid": data.get('uid', products[idx].get('uid', '')),
    })
    save_products(products)
    return jsonify({"success": True, "product": products[idx]})

@app.route('/api/products/<int:pid>', methods=['DELETE'])
def delete_product(pid):
    products = load_products()
    products = [p for p in products if p['id'] != pid]
    save_products(products)
    return jsonify({"success": True})

# ── UPLOAD API ────────────────────────────────────────────────────────────────
@app.route('/api/upload/image', methods=['POST'])
def upload_image():
    if 'file' not in request.files:
        return jsonify({"success": False, "error": "No file provided"}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({"success": False, "error": "Empty filename"}), 400
    if not allowed_file(file.filename, ALLOWED_IMG):
        return jsonify({"success": False, "error": "Invalid file type. Allowed: png, jpg, jpeg, gif, webp"}), 400

    ext      = file.filename.rsplit('.', 1)[1].lower()
    filename = f"{uuid.uuid4().hex}.{ext}"
    filepath = os.path.join(UPLOAD_FOLDER, 'images', filename)
    file.save(filepath)

    url = f"{get_base_url()}/uploads/images/{filename}"
    return jsonify({"success": True, "url": url, "filename": filename})

@app.route('/api/upload/video', methods=['POST'])
def upload_video():
    if 'file' not in request.files:
        return jsonify({"success": False, "error": "No file provided"}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({"success": False, "error": "Empty filename"}), 400
    if not allowed_file(file.filename, ALLOWED_VID):
        return jsonify({"success": False, "error": "Invalid file type. Allowed: mp4, mov, avi, mkv, webm"}), 400

    ext      = file.filename.rsplit('.', 1)[1].lower()
    filename = f"{uuid.uuid4().hex}.{ext}"
    filepath = os.path.join(UPLOAD_FOLDER, 'videos', filename)
    file.save(filepath)

    url = f"{get_base_url()}/uploads/videos/{filename}"
    return jsonify({"success": True, "url": url, "filename": filename})

@app.route('/api/upload/delete', methods=['POST'])
def delete_upload():
    data     = request.get_json()
    filename = data.get('filename', '')
    folder   = data.get('folder', 'images')  # 'images' or 'videos'
    if not filename or '..' in filename or '/' in filename:
        return jsonify({"success": False, "error": "Invalid filename"}), 400
    filepath = os.path.join(UPLOAD_FOLDER, folder, secure_filename(filename))
    if os.path.exists(filepath):
        os.remove(filepath)
    return jsonify({"success": True})

# ── SERVE UPLOADS ─────────────────────────────────────────────────────────────
@app.route('/uploads/<path:filename>')
def serve_upload(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)

# ── SETTINGS API ──────────────────────────────────────────────────────────────
@app.route('/api/settings', methods=['GET'])
def get_settings():
    return jsonify({"success": True, "settings": load_settings()})

@app.route('/api/settings', methods=['PUT'])
def update_settings():
    data = request.get_json()
    settings = load_settings()
    settings.update(data)
    save_settings(settings)
    return jsonify({"success": True, "settings": settings})

# ── STATS API ─────────────────────────────────────────────────────────────────
@app.route('/api/stats', methods=['GET'])
def get_stats():
    products = load_products()
    return jsonify({
        "success": True,
        "stats": {
            "total": len(products),
            "active": sum(1 for p in products if p.get('status') == 'active'),
            "featured": sum(1 for p in products if p.get('featured')),
            "freefire": sum(1 for p in products if p.get('game') == 'freefire'),
            "bgmi": sum(1 for p in products if p.get('game') == 'bgmi'),
            "sold": sum(1 for p in products if p.get('status') == 'sold'),
        }
    })

# ── SERVE REACT APP ───────────────────────────────────────────────────────────
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_react(path):
    static_dir = os.path.join(os.path.dirname(__file__), 'static')
    if path and os.path.exists(os.path.join(static_dir, path)):
        return send_from_directory(static_dir, path)
    return send_from_directory(static_dir, 'index.html')

# ── HEALTH CHECK ──────────────────────────────────────────────────────────────
@app.route('/health')
def health():
    return jsonify({"status": "ok", "service": "GameVault Pro API"})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
