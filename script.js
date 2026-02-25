// Mobile Menu Toggle
const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.querySelector('.nav-links');

if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = menuToggle.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.classList.replace('fa-bars', 'fa-times');
        } else {
            icon.classList.replace('fa-times', 'fa-bars');
        }
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            menuToggle.querySelector('i').classList.replace('fa-times', 'fa-bars');
        });
    });
}

// Intersection Observer for Animations (Critical for visibility)
const observerOptions = {
    threshold: 0.1
};
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('appear');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-in, .slide-up').forEach(el => {
    observer.observe(el);
});

// Scroll Controls & Header State
const navbar = document.querySelector('.navbar');
const scrollTopBtn = document.getElementById('scroll-top');
const scrollBottomBtn = document.getElementById('scroll-bottom');

window.onscroll = function () {
    const scrollPos = window.scrollY || document.documentElement.scrollTop;
    const windowHeight = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;

    // Header State
    if (scrollPos > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    // Scroll Top Visibility
    if (scrollPos > 300) {
        scrollTopBtn.style.display = "flex";
    } else {
        scrollTopBtn.style.display = "none";
    }

    // Scroll Bottom Visibility
    if (scrollPos + windowHeight < docHeight - 100) {
        scrollBottomBtn.style.display = "flex";
    } else {
        scrollBottomBtn.style.display = "none";
    }
};

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

scrollBottomBtn.addEventListener('click', () => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
});

// Toast Notification Function
function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas fa-check-circle"></i> <span>${message}</span>`;

    container.appendChild(toast);

    // Trigger animation
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    // Remove after 2.5 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300); // Wait for transition
    }, 2500);
}

// Clipboard Copy Functionality
document.querySelectorAll('.copy-action').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        const link = btn.getAttribute('data-link');
        if (!link) return;

        navigator.clipboard.writeText(link).then(() => {
            // Visual feedback on button
            const icon = btn.querySelector('i');
            const span = btn.querySelector('span');
            const originalText = span.textContent;
            const originalIcon = icon.className;

            icon.className = 'fas fa-check';
            span.textContent = 'تم النسخ';
            span.style.color = '#25d366';
            icon.style.color = '#25d366';

            showToast('تم نسخ الرابط بنجاح!');

            // Reset button after 2 seconds
            setTimeout(() => {
                icon.className = originalIcon;
                span.textContent = originalText;
                span.style.color = '';
                icon.style.color = '';
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            showToast('فشل نسخ الرابط');
        });
    });
});

// Testimonials Slider Logic
class TestimonialSlider {
    constructor() {
        this.slider = document.getElementById('testimonials-slider');
        this.wrapper = document.getElementById('testimonials-wrapper');
        this.prevBtn = document.querySelector('.arrow-prev');
        this.nextBtn = document.querySelector('.arrow-next');
        this.dotsContainer = document.getElementById('slider-dots');

        if (!this.slider) return;

        this.cards = Array.from(this.slider.querySelectorAll('.testimonial-card'));
        this.isDown = false;
        this.startX = 0;
        this.scrollLeft = 0;
        this.autoPlayInterval = null;

        this.init();
    }

    init() {
        // Create Dots
        this.cards.forEach((_, index) => {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (index === 0) dot.classList.add('active');
            dot.addEventListener('click', () => this.scrollToIndex(index));
            this.dotsContainer.appendChild(dot);
        });

        // Mouse Events
        this.wrapper.addEventListener('mousedown', (e) => {
            this.isDown = true;
            this.wrapper.style.cursor = 'grabbing';
            this.startX = e.pageX - this.wrapper.offsetLeft;
            this.scrollLeft = this.wrapper.scrollLeft;
            this.stopAutoPlay();
        });

        this.wrapper.addEventListener('mouseleave', () => {
            this.isDown = false;
            this.wrapper.style.cursor = 'grab';
        });
        this.wrapper.addEventListener('mouseup', () => {
            this.isDown = false;
            this.wrapper.style.cursor = 'grab';
            this.startAutoPlay();
        });

        this.wrapper.addEventListener('mousemove', (e) => {
            if (!this.isDown) return;
            e.preventDefault();
            const x = e.pageX - this.wrapper.offsetLeft;
            const walk = (x - this.startX) * 2;
            this.wrapper.scrollLeft = this.scrollLeft - walk;
        });

        // Touch Events
        this.wrapper.addEventListener('touchstart', () => this.stopAutoPlay());
        this.wrapper.addEventListener('touchend', () => this.startAutoPlay());

        // Button Events
        this.prevBtn.addEventListener('click', () => {
            this.applyTransitionEffect();
            setTimeout(() => this.navigate(-1), 100);
            this.stopAutoPlay();
            this.startAutoPlay();
        });
        this.nextBtn.addEventListener('click', () => {
            this.applyTransitionEffect();
            setTimeout(() => this.navigate(1), 100);
            this.stopAutoPlay();
            this.startAutoPlay();
        });

        // Scroll Event for Dots
        this.wrapper.addEventListener('scroll', () => this.updateDots());

        this.startAutoPlay();
    }

    applyTransitionEffect() {
        this.cards.forEach(card => {
            card.style.opacity = '0.5';
            card.style.filter = 'blur(4px)';
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.filter = 'blur(0)';
            }, 500);
        });
    }

    updateDots() {
        const width = this.wrapper.offsetWidth;
        const index = Math.round(this.wrapper.scrollLeft / width);
        const dots = this.dotsContainer.querySelectorAll('.dot');
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
    }

    scrollToIndex(index) {
        const width = this.wrapper.offsetWidth;
        this.wrapper.scrollTo({
            left: index * width,
            behavior: 'smooth'
        });
    }

    navigate(direction) {
        const width = this.wrapper.offsetWidth;
        this.wrapper.scrollBy({
            left: direction * width,
            behavior: 'smooth'
        });
    }

    startAutoPlay() {
        this.autoPlayInterval = setInterval(() => {
            const maxScroll = this.wrapper.scrollWidth - this.wrapper.offsetWidth;
            if (this.wrapper.scrollLeft >= maxScroll - 10) {
                this.wrapper.scrollTo({ left: 0, behavior: 'smooth' });
            } else {
                this.navigate(1);
            }
        }, 5000);
    }

    stopAutoPlay() {
        clearInterval(this.autoPlayInterval);
    }
}

// Features Toggle Logic
const featuresToggle = document.getElementById('features-toggle');
const featuresSection = document.getElementById('features');

if (featuresToggle && featuresSection) {
    featuresToggle.addEventListener('click', () => {
        featuresSection.classList.toggle('collapsed');
    });
}

// Initialize Slider on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    new TestimonialSlider();
    initRippleEffect();
});

// Ripple Effect Logic
function initRippleEffect() {
    const rippleElements = document.querySelectorAll('.ripple');
    rippleElements.forEach(btn => {
        btn.addEventListener('click', function (e) {
            let x, y;

            // For buttons that might have nested icons, ensure we get coordinates relative to the button itself
            const rect = this.getBoundingClientRect();

            if (e.clientX === 0 && e.clientY === 0) {
                // Keyboard triggered click
                x = rect.width / 2;
                y = rect.height / 2;
            } else {
                // Mouse triggered click
                x = e.clientX - rect.left;
                y = e.clientY - rect.top;
            }

            const ripples = document.createElement('span');
            ripples.style.left = x + 'px';
            ripples.style.top = y + 'px';
            ripples.classList.add('ripple-element');
            this.appendChild(ripples);

            setTimeout(() => {
                ripples.remove();
            }, 600);
        });
    });
}
