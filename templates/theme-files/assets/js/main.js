/**
 * Main JavaScript for {{THEME_NAME}}
 */

(function($) {
    'use strict';

    // DOM Ready
    $(document).ready(function() {
        initMobileMenu();
        initSmoothScrolling();
        initLazyLoading();
        initFormValidation();
        initScrollToTop();
    });

    // Mobile menu functionality
    function initMobileMenu() {
        $('.menu-toggle').on('click', function(e) {
            e.preventDefault();
            
            $(this).toggleClass('active');
            $('.menu-container').toggleClass('active');
            $('body').toggleClass('menu-open');
            
            const expanded = $(this).attr('aria-expanded') === 'true';
            $(this).attr('aria-expanded', !expanded);
        });

        // Close menu when clicking outside
        $(document).on('click', function(e) {
            if (!$(e.target).closest('.main-navigation').length) {
                $('.menu-toggle').removeClass('active');
                $('.menu-container').removeClass('active');
                $('body').removeClass('menu-open');
                $('.menu-toggle').attr('aria-expanded', 'false');
            }
        });

        // Close menu on escape key
        $(document).on('keydown', function(e) {
            if (e.key === 'Escape') {
                $('.menu-toggle').removeClass('active');
                $('.menu-container').removeClass('active');
                $('body').removeClass('menu-open');
                $('.menu-toggle').attr('aria-expanded', 'false');
            }
        });
    }

    // Smooth scrolling for anchor links
    function initSmoothScrolling() {
        $('a[href*="#"]:not([href="#"])').click(function() {
            if (location.pathname.replace(/^\//, '') == this.pathname.replace(/^\//, '') && location.hostname == this.hostname) {
                var target = $(this.hash);
                target = target.length ? target : $('[name=' + this.hash.slice(1) + ']');
                if (target.length) {
                    $('html, body').animate({
                        scrollTop: target.offset().top - 100
                    }, 1000);
                    return false;
                }
            }
        });
    }

    // Lazy loading for images
    function initLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.remove('lazy');
                        imageObserver.unobserve(img);
                    }
                });
            });

            $('.lazy').each(function() {
                imageObserver.observe(this);
            });
        }
    }

    // Form validation
    function initFormValidation() {
        $('form').on('submit', function(e) {
            let isValid = true;
            
            // Check required fields
            $(this).find('[required]').each(function() {
                if (!$(this).val().trim()) {
                    isValid = false;
                    $(this).addClass('error');
                } else {
                    $(this).removeClass('error');
                }
            });

            // Email validation
            $(this).find('input[type="email"]').each(function() {
                const email = $(this).val();
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (email && !emailRegex.test(email)) {
                    isValid = false;
                    $(this).addClass('error');
                } else {
                    $(this).removeClass('error');
                }
            });

            if (!isValid) {
                e.preventDefault();
                $('.error').first().focus();
            }
        });

        // Remove error class on input
        $('input, textarea').on('input', function() {
            $(this).removeClass('error');
        });
    }

    // Scroll to top button
    function initScrollToTop() {
        // Create scroll to top button
        $('body').append('<button id="scroll-to-top" aria-label="Scroll to top">↑</button>');
        
        const scrollBtn = $('#scroll-to-top');
        
        // Show/hide button based on scroll position
        $(window).on('scroll', function() {
            if ($(this).scrollTop() > 300) {
                scrollBtn.addClass('visible');
            } else {
                scrollBtn.removeClass('visible');
            }
        });

        // Scroll to top on click
        scrollBtn.on('click', function() {
            $('html, body').animate({
                scrollTop: 0
            }, 800);
        });
    }

    // Block animations on scroll
    function initScrollAnimations() {
        if ('IntersectionObserver' in window) {
            const animationObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate-in');
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            });

            $('.hero-section, .testimonial-block, .feature-grid-block').each(function() {
                animationObserver.observe(this);
            });
        }
    }

    // Initialize scroll animations
    initScrollAnimations();

    // Search functionality
    $('.search-toggle').on('click', function(e) {
        e.preventDefault();
        $('.search-form').toggleClass('active');
        $('.search-form input[type="search"]').focus();
    });

    // Close search on escape
    $(document).on('keydown', function(e) {
        if (e.key === 'Escape') {
            $('.search-form').removeClass('active');
        }
    });

})(jQuery);

// Vanilla JS for non-jQuery functionality
document.addEventListener('DOMContentLoaded', function() {
    
    // Add loading class to body
    document.body.classList.add('loaded');
    
    // Remove loading state after page load
    window.addEventListener('load', function() {
        document.body.classList.remove('loading');
    });
    
    // Handle print functionality
    window.addEventListener('beforeprint', function() {
        document.body.classList.add('printing');
    });
    
    window.addEventListener('afterprint', function() {
        document.body.classList.remove('printing');
    });
});
