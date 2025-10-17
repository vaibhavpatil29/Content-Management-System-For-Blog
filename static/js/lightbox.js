// Image Lightbox with Gallery Support
class Lightbox {
    constructor() {
        this.images = [];
        this.currentIndex = 0;
        this.lightboxEl = null;
        this.init();
    }
    
    init() {
        // Create lightbox HTML
        this.lightboxEl = document.createElement('div');
        this.lightboxEl.className = 'lightbox';
        this.lightboxEl.innerHTML = `
            <div class="lightbox-content">
                <button class="lightbox-close" aria-label="Close">
                    <i class="fas fa-times"></i>
                </button>
                <button class="lightbox-nav prev" aria-label="Previous">
                    <i class="fas fa-chevron-left"></i>
                </button>
                <button class="lightbox-nav next" aria-label="Next">
                    <i class="fas fa-chevron-right"></i>
                </button>
                <img src="" alt="Lightbox image">
                <div class="lightbox-counter"></div>
            </div>
        `;
        
        document.body.appendChild(this.lightboxEl);
        
        // Event listeners
        this.lightboxEl.querySelector('.lightbox-close').addEventListener('click', () => this.close());
        this.lightboxEl.querySelector('.prev').addEventListener('click', () => this.prev());
        this.lightboxEl.querySelector('.next').addEventListener('click', () => this.next());
        
        // Close on background click
        this.lightboxEl.addEventListener('click', (e) => {
            if (e.target === this.lightboxEl) {
                this.close();
            }
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (!this.lightboxEl.classList.contains('active')) return;
            
            switch(e.key) {
                case 'Escape':
                    this.close();
                    break;
                case 'ArrowLeft':
                    this.prev();
                    break;
                case 'ArrowRight':
                    this.next();
                    break;
            }
        });
    }
    
    open(images, startIndex = 0) {
        this.images = Array.isArray(images) ? images : [images];
        this.currentIndex = startIndex;
        this.show();
    }
    
    show() {
        const img = this.lightboxEl.querySelector('img');
        const counter = this.lightboxEl.querySelector('.lightbox-counter');
        const prevBtn = this.lightboxEl.querySelector('.prev');
        const nextBtn = this.lightboxEl.querySelector('.next');
        
        img.src = this.images[this.currentIndex];
        counter.textContent = `${this.currentIndex + 1} / ${this.images.length}`;
        
        // Show/hide navigation buttons
        prevBtn.style.display = this.images.length > 1 ? 'flex' : 'none';
        nextBtn.style.display = this.images.length > 1 ? 'flex' : 'none';
        counter.style.display = this.images.length > 1 ? 'block' : 'none';
        
        this.lightboxEl.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    close() {
        this.lightboxEl.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    prev() {
        this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
        this.show();
    }
    
    next() {
        this.currentIndex = (this.currentIndex + 1) % this.images.length;
        this.show();
    }
}

// Initialize lightbox
const lightbox = new Lightbox();

// Helper function to attach lightbox to images
function attachLightbox(imageElements) {
    imageElements.forEach((img, index) => {
        img.style.cursor = 'pointer';
        img.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            // Get all images in the same container
            const container = img.closest('.post-card-images, .uploaded-images');
            if (container) {
                const allImages = Array.from(container.querySelectorAll('img')).map(i => i.src);
                const clickedIndex = Array.from(container.querySelectorAll('img')).indexOf(img);
                lightbox.open(allImages, clickedIndex);
            } else {
                lightbox.open([img.src], 0);
            }
        });
    });
}

// Auto-attach to existing images on load
document.addEventListener('DOMContentLoaded', () => {
    const images = document.querySelectorAll('.post-card-images img, .uploaded-images img');
    attachLightbox(images);
});

// Export for use in other scripts
window.attachLightbox = attachLightbox;
window.lightbox = lightbox;
