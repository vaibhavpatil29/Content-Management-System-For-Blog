// Global variable to store uploaded image URLs
let uploadedImageUrls = [];

document.addEventListener('DOMContentLoaded', function() {
    // Mobile menu toggle
    setupMobileMenu();
    
    // Navigation
    const navLinks = document.querySelectorAll('.nav-link');
    const contentSections = document.querySelectorAll('.content-section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = link.getAttribute('data-section');
            
            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Show target section
            contentSections.forEach(section => {
                if (section.id === `${targetSection}-section`) {
                    section.classList.add('active');
                } else {
                    section.classList.remove('active');
                }
            });
        });
    });
    
    // Image Upload Setup
    setupImageUpload();
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            try {
                const response = await fetch('/logout');
                if (response.redirected) {
                    window.location.href = response.url;
                }
            } catch (error) {
                console.error('Logout error:', error);
                showToast('Error during logout', 'error');
            }
        });
    }
    
    // Load posts
    loadPosts();
    
    // New post button
    const newPostBtn = document.getElementById('newPostBtn');
    if (newPostBtn) {
        newPostBtn.addEventListener('click', () => {
            const newPostLink = document.querySelector('[data-section="new-post"]');
            if (newPostLink) newPostLink.click();
        });
    }
    
    // Post form submission
    const postForm = document.getElementById('postForm');
    if (postForm) {
        postForm.addEventListener('submit', handlePostSubmit);
    }
    
    // Cancel post button
    const cancelPostBtn = document.getElementById('cancelPost');
    if (cancelPostBtn) {
        cancelPostBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const postsLink = document.querySelector('[data-section="posts"]');
            if (postsLink) postsLink.click();
            postForm.reset();
            postForm.removeAttribute('data-edit-id');
            document.getElementById('editor').innerHTML = '';
            document.getElementById('uploadedImages').innerHTML = '';
            uploadedImageUrls = [];
            document.getElementById('savePost').textContent = 'Publish Post';
        });
    }
    
    // Settings form submission
    const settingsForm = document.getElementById('settingsForm');
    if (settingsForm) {
        settingsForm.addEventListener('submit', handleSettingsSubmit);
    }
    
    // Delete account button
    const deleteAccountBtn = document.getElementById('deleteAccountBtn');
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener('click', confirmDeleteAccount);
    }
});

// Setup mobile menu
function setupMobileMenu() {
    const headerContent = document.querySelector('.header-content');
    if (!headerContent) return;
    
    // Create mobile menu toggle button
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'mobile-menu-toggle';
    toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
    toggleBtn.setAttribute('aria-label', 'Toggle menu');
    
    // Insert after header h1
    const h1 = headerContent.querySelector('h1');
    if (h1) {
        h1.parentNode.insertBefore(toggleBtn, h1.nextSibling);
    }
    
    // Toggle menu
    toggleBtn.addEventListener('click', () => {
        const nav = document.querySelector('.main-nav');
        if (nav) {
            nav.classList.toggle('active');
            const icon = toggleBtn.querySelector('i');
            icon.className = nav.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
        }
    });
    
    // Close menu when nav link is clicked
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            const nav = document.querySelector('.main-nav');
            if (nav && window.innerWidth <= 768) {
                nav.classList.remove('active');
                const icon = toggleBtn.querySelector('i');
                icon.className = 'fas fa-bars';
            }
        });
    });
}

// Create skeleton loader HTML
function createSkeletonLoader(count = 3) {
    return Array(count).fill(0).map(() => `
        <div class="skeleton-card">
            <div class="skeleton skeleton-image"></div>
            <div class="skeleton-content">
                <div class="skeleton skeleton-title"></div>
                <div class="skeleton skeleton-text"></div>
                <div class="skeleton skeleton-text"></div>
                <div class="skeleton skeleton-text"></div>
            </div>
        </div>
    `).join('');
}

// Show loading overlay
function showLoadingOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.id = 'loadingOverlay';
    overlay.innerHTML = '<div class="spinner"></div>';
    document.body.appendChild(overlay);
}

// Hide loading overlay
function hideLoadingOverlay() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.remove();
}

// Load user's posts
async function loadPosts() {
    const postsContainer = document.getElementById('postsContainer');
    if (!postsContainer) return;
    
    // Show skeleton loaders
    postsContainer.innerHTML = createSkeletonLoader(3);
    
    try {
        const response = await fetch('/api/posts');
        const data = await response.json();
        
        if (data.success && data.posts) {
            if (data.posts.length === 0) {
                postsContainer.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-file-alt"></i>
                        <h3>No posts yet</h3>
                        <p>Create your first post to get started!</p>
                    </div>
                `;
                return;
            }
            
            postsContainer.innerHTML = data.posts.map(post => {
                const images = post.images || [];
                const imageHtml = images.length > 0 ? `
                    <div class="post-card-images">
                        ${images.slice(0, 3).map(img => `<img src="${img}" alt="Post image">`).join('')}
                    </div>
                ` : '';
                
                return `
                    <div class="post-card">
                        ${imageHtml}
                        <div class="post-card-content">
                            <h3>${escapeHtml(post.title)}</h3>
                            <p>${truncateText(stripHtml(post.content), 100)}</p>
                            <div class="post-meta">
                                <span><i class="fas fa-calendar"></i> ${new Date(post.created_at).toLocaleDateString()}</span>
                                <div class="post-actions">
                                    <button class="btn btn-outline btn-sm" onclick="editPost(${post.id})">
                                        <i class="fas fa-edit"></i> Edit
                                    </button>
                                    <button class="btn btn-outline btn-sm" onclick="deletePost(${post.id})">
                                        <i class="fas fa-trash"></i> Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
            
            // Attach lightbox to post images
            setTimeout(() => {
                const postImages = document.querySelectorAll('.post-card-images img');
                if (window.attachLightbox) {
                    window.attachLightbox(postImages);
                }
            }, 100);
        } else {
            postsContainer.innerHTML = '<div class="empty-state"><p>Failed to load posts</p></div>';
            showToast('Failed to load posts', 'error');
        }
    } catch (error) {
        console.error('Error loading posts:', error);
        postsContainer.innerHTML = '<div class="empty-state"><p>Error loading posts. Please try again.</p></div>';
        showToast('Error loading posts', 'error');
    }
}

// Handle post form submission
async function handlePostSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const postData = {
        title: formData.get('title'),
        content: document.getElementById('editor').innerHTML || formData.get('content'),
        images: uploadedImageUrls  // Include uploaded images
    };
    
    const saveBtn = form.querySelector('button[type="submit"]');
    const originalText = saveBtn.innerHTML;
    const editId = form.getAttribute('data-edit-id');
    const isEdit = !!editId;
    
    try {
        saveBtn.disabled = true;
        saveBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${isEdit ? 'Updating...' : 'Publishing...'}`;
        
        const url = isEdit ? `/api/posts/${editId}` : '/api/posts';
        const method = isEdit ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(postData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showToast(isEdit ? 'Post updated successfully!' : 'Post published successfully!', 'success');
            form.reset();
            form.removeAttribute('data-edit-id');
            document.getElementById('editor').innerHTML = '';
            document.getElementById('uploadedImages').innerHTML = '';
            uploadedImageUrls = [];  // Clear uploaded images
            saveBtn.textContent = 'Publish Post';
            loadPosts();
            
            // Switch to posts view
            const postsLink = document.querySelector('[data-section="posts"]');
            if (postsLink) postsLink.click();
        } else {
            throw new Error(data.message || 'Failed to save post');
        }
    } catch (error) {
        console.error('Error saving post:', error);
        showToast(error.message || 'Error saving post', 'error');
    } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = originalText;
    }
}

// Handle settings form submission
async function handleSettingsSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const settingsData = {
        name: formData.get('name'),
        email: formData.get('email')
    };
    
    const saveBtn = form.querySelector('button[type="submit"]');
    const originalText = saveBtn.innerHTML;
    
    try {
        saveBtn.disabled = true;
        saveBtn.innerHTML = 'Saving...';
        
        // Here you would typically make an API call to update the user's settings
        // For now, we'll just show a success message
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        showToast('Settings updated successfully!', 'success');
    } catch (error) {
        console.error('Error updating settings:', error);
        showToast('Error updating settings', 'error');
    } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = originalText;
    }
}

// Confirm account deletion
function confirmDeleteAccount() {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
        // Here you would typically make an API call to delete the account
        // For now, we'll just log out the user
        window.location.href = '/logout';
    }
}

// Image Upload Functions
function setupImageUpload() {
    const uploadArea = document.getElementById('imageUploadArea');
    const imageInput = document.getElementById('imageInput');
    const uploadedImagesContainer = document.getElementById('uploadedImages');
    
    if (!uploadArea || !imageInput) return;
    
    // Click to upload
    uploadArea.addEventListener('click', () => {
        imageInput.click();
    });
    
    // File input change
    imageInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
    });
    
    // Drag and drop events
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        uploadArea.classList.add('drag-over');
    });
    
    uploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        e.stopPropagation();
        uploadArea.classList.remove('drag-over');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        uploadArea.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        handleFiles(files);
    });
}

async function handleFiles(files) {
    const uploadedImagesContainer = document.getElementById('uploadedImages');
    
    for (let file of files) {
        if (!file.type.startsWith('image/')) {
            showToast('Please select only image files', 'error');
            continue;
        }
        
        // Create preview immediately
        const previewId = `preview-${Date.now()}-${Math.random()}`;
        const previewHtml = `
            <div class="image-preview" id="${previewId}">
                <img src="${URL.createObjectURL(file)}" alt="Preview">
                <div class="uploading-indicator">
                    <i class="fas fa-spinner fa-spin"></i> Uploading...
                </div>
            </div>
        `;
        uploadedImagesContainer.insertAdjacentHTML('beforeend', previewHtml);
        
        // Upload to server
        try {
            const formData = new FormData();
            formData.append('image', file);
            
            const response = await fetch('/api/upload-image', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Replace preview with actual uploaded image
                const previewEl = document.getElementById(previewId);
                previewEl.innerHTML = `
                    <img src="${data.url}" alt="Uploaded image">
                    <div class="image-preview-overlay">
                        <button class="remove-image" onclick="removeImage('${data.url}', '${previewId}')">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
                
                // Store the URL
                uploadedImageUrls.push(data.url);
                
                // Attach lightbox to uploaded images
                setTimeout(() => {
                    const uploadedImages = document.querySelectorAll('#uploadedImages img');
                    if (window.attachLightbox) {
                        window.attachLightbox(uploadedImages);
                    }
                }, 100);
            } else {
                throw new Error(data.message || 'Upload failed');
            }
        } catch (error) {
            console.error('Upload error:', error);
            showToast(error.message || 'Failed to upload image', 'error');
            const previewEl = document.getElementById(previewId);
            if (previewEl) previewEl.remove();
        }
    }
}

function removeImage(url, previewId) {
    // Remove from UI
    const previewEl = document.getElementById(previewId);
    if (previewEl) previewEl.remove();
    
    // Remove from array
    uploadedImageUrls = uploadedImageUrls.filter(imgUrl => imgUrl !== url);
}

// Helper functions
function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function truncateText(text, maxLength) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
}

// Edit post function
async function editPost(postId) {
    try {
        const response = await fetch(`/api/posts/${postId}`);
        const data = await response.json();
        
        if (data.success && data.post) {
            const post = data.post;
            
            // Switch to new post section
            const newPostLink = document.querySelector('[data-section="new-post"]');
            if (newPostLink) newPostLink.click();
            
            // Populate form
            document.getElementById('postTitle').value = post.title;
            document.getElementById('editor').innerHTML = post.content;
            document.getElementById('postContent').value = post.content;
            
            // Load images
            const uploadedImagesContainer = document.getElementById('uploadedImages');
            uploadedImagesContainer.innerHTML = '';
            uploadedImageUrls = post.images || [];
            
            uploadedImageUrls.forEach((url, index) => {
                const previewId = `preview-edit-${index}`;
                const previewHtml = `
                    <div class="image-preview" id="${previewId}">
                        <img src="${url}" alt="Post image">
                        <div class="image-preview-overlay">
                            <button class="remove-image" onclick="removeImage('${url}', '${previewId}')">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                `;
                uploadedImagesContainer.insertAdjacentHTML('beforeend', previewHtml);
            });
            
            // Attach lightbox to loaded images
            setTimeout(() => {
                const uploadedImages = document.querySelectorAll('#uploadedImages img');
                if (window.attachLightbox) {
                    window.attachLightbox(uploadedImages);
                }
            }, 100);
            
            // Change form behavior to update instead of create
            const postForm = document.getElementById('postForm');
            postForm.setAttribute('data-edit-id', postId);
            document.getElementById('savePost').textContent = 'Update Post';
        }
    } catch (error) {
        console.error('Error loading post:', error);
        showToast('Error loading post', 'error');
    }
}

// Delete post function
async function deletePost(postId) {
    if (!confirm('Are you sure you want to delete this post?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/posts/${postId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showToast('Post deleted successfully!', 'success');
            loadPosts();
        } else {
            throw new Error(data.message || 'Failed to delete post');
        }
    } catch (error) {
        console.error('Error deleting post:', error);
        showToast(error.message || 'Error deleting post', 'error');
    }
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) {
        const newToast = document.createElement('div');
        newToast.id = 'toast';
        newToast.className = 'toast';
        document.body.appendChild(newToast);
    }
    
    const toastEl = document.getElementById('toast');
    toastEl.textContent = message;
    toastEl.className = `toast show ${type}`;
    
    setTimeout(() => {
        toastEl.classList.remove('show');
    }, 3000);
}
