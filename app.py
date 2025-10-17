from flask import Flask, render_template, request, jsonify, session, redirect, url_for, flash, send_from_directory
from flask_session import Session
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
import os
from datetime import datetime, timezone
import json
import uuid

app = Flask(__name__)
app.secret_key = os.urandom(24)
app.config['SESSION_TYPE'] = 'filesystem'
app.config['UPLOAD_FOLDER'] = 'static/uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

Session(app)

# Database files
DATA_DIR = 'data'
USERS_FILE = os.path.join(DATA_DIR, 'users.json')
POSTS_FILE = os.path.join(DATA_DIR, 'posts.json')

# Ensure data directory exists
os.makedirs(DATA_DIR, exist_ok=True)

# Load data from JSON files
def load_data():
    users = []
    posts = []
    
    if os.path.exists(USERS_FILE):
        try:
            with open(USERS_FILE, 'r') as f:
                users = json.load(f)
        except (json.JSONDecodeError, FileNotFoundError):
            users = []
    
    if os.path.exists(POSTS_FILE):
        try:
            with open(POSTS_FILE, 'r') as f:
                posts = json.load(f)
        except (json.JSONDecodeError, FileNotFoundError):
            posts = []
    
    return users, posts

def save_users(users):
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f, indent=2)

def save_posts(posts):
    with open(POSTS_FILE, 'w') as f:
        json.dump(posts, f, indent=2)

# Load initial data
users, posts = load_data()

# Ensure upload folder exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# Routes
@app.route('/')
def index():
    if 'user_id' not in session:
        return render_template('index.html')
    # If user is logged in, redirect to dashboard
    user = next((u for u in users if u['id'] == session['user_id']), None)
    if not user:
        session.pop('user_id', None)
        return redirect(url_for('index'))
    return render_template('dashboard.html', current_user=user)

@app.route('/login', methods=['GET'])
def login_page():
    if 'user_id' in session:
        return redirect(url_for('index'))
    return render_template('login.html')

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    user = next((u for u in users if u['email'] == email), None)
    if user and check_password_hash(user['password'], password):
        session['user_id'] = user['id']
        return jsonify({
            'success': True,
            'redirect': url_for('index'),
            'user': {
                'id': user['id'],
                'name': user['name'],
                'email': user['email']
            }
        })
    return jsonify({'success': False, 'message': 'Invalid email or password'}), 401

@app.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    
    if not all([name, email, password]):
        return jsonify({'success': False, 'message': 'All fields are required'}), 400
    
    if any(u['email'] == email for u in users):
        return jsonify({'success': False, 'message': 'Email already registered'}), 400
    
    user = {
        'id': len(users) + 1,
        'name': name,
        'email': email,
        'password': generate_password_hash(password),
        'created_at': datetime.utcnow().isoformat()
    }
    users.append(user)
    save_users(users)  # Persist to file
    
    session['user_id'] = user['id']
    return jsonify({
        'success': True,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'email': user['email']
        }
    })

@app.route('/logout')
def logout():
    session.pop('user_id', None)
    return redirect(url_for('login_page'))

@app.route('/api/upload-image', methods=['POST'])
def upload_image():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Unauthorized'}), 401
    
    if 'image' not in request.files:
        return jsonify({'success': False, 'message': 'No image file provided'}), 400
    
    file = request.files['image']
    
    if file.filename == '':
        return jsonify({'success': False, 'message': 'No file selected'}), 400
    
    if file and allowed_file(file.filename):
        # Generate unique filename
        ext = file.filename.rsplit('.', 1)[1].lower()
        filename = f"{uuid.uuid4().hex}.{ext}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        
        file.save(filepath)
        
        # Return the URL path to the uploaded image
        image_url = f"/static/uploads/{filename}"
        return jsonify({'success': True, 'url': image_url})
    
    return jsonify({'success': False, 'message': 'Invalid file type. Only PNG, JPG, JPEG, GIF, and WEBP are allowed'}), 400

@app.route('/api/posts', methods=['GET', 'POST'])
def handle_posts():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Unauthorized'}), 401
    
    if request.method == 'POST':
        data = request.get_json()
        post = {
            'id': len(posts) + 1,
            'user_id': session['user_id'],
            'title': data.get('title'),
            'content': data.get('content'),
            'images': data.get('images', []),  # Array of image URLs
            'created_at': datetime.now(timezone.utc).isoformat(),
            'updated_at': datetime.now(timezone.utc).isoformat()
        }
        posts.append(post)
        save_posts(posts)  # Persist to file
        return jsonify({'success': True, 'post': post})
    
    # GET request - return user's posts
    user_posts = [p for p in posts if p['user_id'] == session['user_id']]
    return jsonify({'success': True, 'posts': user_posts})

@app.route('/api/posts/<int:post_id>', methods=['GET', 'PUT', 'DELETE'])
def handle_post(post_id):
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Unauthorized'}), 401
    
    post = next((p for p in posts if p['id'] == post_id and p['user_id'] == session['user_id']), None)
    if not post:
        return jsonify({'success': False, 'message': 'Post not found'}), 404
    
    if request.method == 'GET':
        return jsonify({'success': True, 'post': post})
    
    if request.method == 'PUT':
        data = request.get_json()
        post.update({
            'title': data.get('title', post['title']),
            'content': data.get('content', post['content']),
            'images': data.get('images', post.get('images', [])),
            'updated_at': datetime.utcnow().isoformat()
        })
        save_posts(posts)  # Persist to file
        return jsonify({'success': True, 'post': post})
    
    if request.method == 'DELETE':
        posts.remove(post)
        save_posts(posts)  # Persist to file
        return jsonify({'success': True, 'message': 'Post deleted'})

if __name__ == '__main__':
    app.run(debug=True)
