# 📝 Blog CMS - Modern Content Management System

A beautiful and intuitive Content Management System built with Flask, featuring a modern UI and comprehensive blog management capabilities.

## ✨ Features

- 🎨 **Modern UI Design** - Clean, gradient-based design with smooth animations
- 👤 **User Authentication** - Secure login and registration system
- ✍️ **Rich Text Editor** - Content-editable editor for blog posts
- 🖼️ **Image Upload** - Drag & drop image upload with multiple file support
- 📊 **Dashboard** - Intuitive dashboard for managing posts
- 📱 **Responsive Design** - Works seamlessly on all devices
- 🔒 **Secure** - Password hashing and session management
- ⚡ **Fast & Lightweight** - Optimized performance

## 🚀 Quick Start

### Prerequisites

- Python 3.7 or higher
- pip (Python package manager)

### Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd cms
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application:**
   ```bash
   python app.py
   ```

4. **Open your browser and visit:**
   ```
   http://127.0.0.1:5000
   ```

## 📋 Usage

### First Time Setup

1. Visit the homepage
2. Click "Get Started" to go to the login page
3. Switch to the "Sign Up" tab
4. Create your account with:
   - Full Name
   - Email address
   - Password (minimum 6 characters)
5. You'll be automatically logged in after registration

### Managing Posts

#### Creating a Post
1. Navigate to the "New Post" tab
2. Enter your post title
3. **Upload images** (optional):
   - Drag and drop images into the upload area, OR
   - Click the upload area to browse and select images
   - Multiple images are supported (PNG, JPG, JPEG, GIF, WEBP)
   - Remove any image by hovering over it and clicking the × button
4. Write your content in the editor
5. Click "Publish Post"

#### Editing a Post
1. Go to the "Posts" tab
2. Click the "Edit" button on any post
3. Make your changes (including adding/removing images)
4. Click "Update Post"

#### Deleting a Post
1. Go to the "Posts" tab
2. Click the "Delete" button on any post
3. Confirm the deletion

## 🏗️ Project Structure

```
cms/
├── app.py                  # Main Flask application
├── requirements.txt        # Python dependencies
├── README.md              # This file
├── static/
│   ├── css/
│   │   ├── style.css      # Main styles
│   │   └── dashboard.css  # Dashboard styles
│   └── js/
│       ├── auth.js        # Authentication logic
│       ├── dashboard.js   # Dashboard functionality
│       └── main.js        # Main JavaScript file
└── templates/
    ├── base.html          # Base template
    ├── index.html         # Landing page
    ├── login.html         # Login/Signup page
    └── dashboard.html     # Dashboard page
```

## 🔧 Configuration

### Secret Key
The application uses a randomly generated secret key for session security. In production, you should set a fixed secret key:

```python
app.secret_key = 'your-secret-key-here'
```

### Database
Currently using in-memory storage for development. For production, integrate with a real database:

- PostgreSQL (recommended)
- MySQL
- SQLite

## 🎨 Customization

### Changing Colors
Edit the CSS variables in `static/css/style.css`:

```css
:root {
    --primary: #6366f1;
    --primary-dark: #4f46e5;
    --primary-light: #818cf8;
    /* ... more variables */
}
```

### Modifying Routes
Edit routes in `app.py`:

```python
@app.route('/your-route')
def your_function():
    # Your code here
```

## 🔐 Security Notes

- **Development Only**: The current setup is for development purposes
- **Production Recommendations**:
  - Use a production WSGI server (gunicorn, uWSGI)
  - Implement proper database with migrations
  - Add CSRF protection
  - Enable HTTPS
  - Set secure session cookies
  - Implement rate limiting
  - Add input validation and sanitization

## 📦 Dependencies

- **Flask** - Web framework
- **Flask-Session** - Server-side session management
- **Werkzeug** - WSGI utilities and password hashing

## 🐛 Troubleshooting

### Port Already in Use
If port 5000 is already in use, change the port in `app.py`:

```python
app.run(debug=True, port=5001)
```

### Module Not Found
Make sure all dependencies are installed:

```bash
pip install -r requirements.txt
```

### Session Issues
Clear your browser cookies or use incognito mode.

## 🚀 Deployment

### Heroku Deployment

1. Create a `Procfile`:
   ```
   web: gunicorn app:app
   ```

2. Add gunicorn to requirements.txt:
   ```
   gunicorn==20.1.0
   ```

3. Deploy:
   ```bash
   git push heroku main
   ```

### Docker Deployment

1. Create a `Dockerfile`:
   ```dockerfile
   FROM python:3.9
   WORKDIR /app
   COPY requirements.txt .
   RUN pip install -r requirements.txt
   COPY . .
   CMD ["python", "app.py"]
   ```

2. Build and run:
   ```bash
   docker build -t blog-cms .
   docker run -p 5000:5000 blog-cms
   ```

## 📝 License

This project is open source and available for personal and commercial use.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📧 Support

If you encounter any issues, please create an issue in the repository.

---

**Made with ❤️ using Flask and modern web technologies**
