document.addEventListener('DOMContentLoaded', () => {
    // Intersection Observer for scroll animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: Stop observing once animated
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Select all elements with the animation class
    const elementsToAnimate = document.querySelectorAll('.fade-in-up');

    elementsToAnimate.forEach(element => {
        observer.observe(element);
    });

    // Add a simple dynamic glow effect to feature cards based on mouse position
    const cards = document.querySelectorAll('.feature-card');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Apply a subtle radial gradient centered on the mouse
            card.style.background = `
                radial-gradient(
                    circle at ${x}px ${y}px, 
                    rgba(162, 0, 255, 0.1) 0%, 
                    rgba(255, 255, 255, 0.03) 40%
                )
            `;
        });
        
        card.addEventListener('mouseleave', () => {
            // Reset background
            card.style.background = 'var(--glass-bg)';
        });
    });
});
