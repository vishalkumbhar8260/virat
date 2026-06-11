/* ==========================================================================
   1. THE KOHLI EFFECT - GRAVITY CANVAS PARTICLES
   ========================================================================== */
const canvas = document.getElementById('gravity-canvas');
const ctx = canvas.getContext('2d');
let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;
// Particles config
const particles = [];
const particleCount = 75;
let gravityPoint = { x: width / 2, y: height / 2, active: false };
// Mouse listeners
window.addEventListener('mousemove', (e) => {
    gravityPoint.x = e.clientX;
    gravityPoint.y = e.clientY;
    gravityPoint.active = true;
});
window.addEventListener('mouseout', () => {
    gravityPoint.active = false;
});
window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
});
// Particle Class
class Particle {
    constructor() {
        this.reset();
        // distribute initially across the screen
        this.x = Math.random() * width;
        this.y = Math.random() * height;
    }
    reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2.5 + 0.5;
        this.vx = (Math.random() - 0.5) * 1.5;
        this.vy = (Math.random() - 0.5) * 1.5;
        
        // Randomly assign crimson red or gold colors
        const rand = Math.random();
        if (rand < 0.45) {
            this.color = 'rgba(255, 183, 3, ' + (Math.random() * 0.5 + 0.3) + ')'; // Gold
        } else if (rand < 0.9) {
            this.color = 'rgba(217, 4, 41, ' + (Math.random() * 0.5 + 0.3) + ')'; // Crimson
        } else {
            this.color = 'rgba(255, 255, 255, ' + (Math.random() * 0.4 + 0.2) + ')'; // Soft white
        }
        
        this.friction = 0.98;
        this.mass = this.size * 2;
    }
    update() {
        // Core gravity center (either mouse or screen center if inactive)
        const targetX = gravityPoint.active ? gravityPoint.x : width / 2;
        const targetY = gravityPoint.active ? gravityPoint.y : height / 2;
        
        // Calculate distance vector
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // Gravity effect - stronger as particles get closer, representing "Kohli gravity under pressure"
        if (dist < 400) {
            const force = (400 - dist) / 400; // 0 to 1
            const pullStrength = 0.05 * this.mass;
            this.vx += (dx / dist) * force * pullStrength;
            this.vy += (dy / dist) * force * pullStrength;
        }
        // Apply velocities & friction
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.x += this.vx;
        this.y += this.vy;
        // Reset if it hits the attractor or drifts off-screen
        if (dist < 10 || this.x < 0 || this.x > width || this.y < 0 || this.y > height) {
            this.reset();
        }
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = this.size * 3;
        ctx.shadowColor = this.color.includes('255, 183') ? 'rgba(255, 183, 3, 0.4)' : 'rgba(217, 4, 41, 0.4)';
        ctx.fill();
        ctx.shadowBlur = 0; // reset shadow for canvas performance
    }
}
// Populate particles
for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
}
// Animation loop
function animate() {
    // Clear canvas with a semi-transparent black rect to leave trails
    ctx.fillStyle = 'rgba(10, 1, 2, 0.12)';
    ctx.fillRect(0, 0, width, height);
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    requestAnimationFrame(animate);
}
animate();
/* ==========================================================================
   2. INTERACTIVE STATS VISUALIZER
   ========================================================================== */
const statsData = {
    test: {
        runs: 9230,
        runsString: "9,230",
        avg: "46.85",
        hundreds: 30,
        fifties: 31,
        conversion: "49.2%",
        conversionVal: 49.2,
        baseline: "+6.85",
        baselineVal: 73,
        ratio: "6.7 Innings",
        ratioVal: 73
    },
    odi: {
        runs: 14797,
        runsString: "14,797",
        avg: "58.72",
        hundreds: 54,
        fifties: 77,
        conversion: "41.2%",
        conversionVal: 41.2,
        baseline: "+18.72",
        baselineVal: 98,
        ratio: "5.7 Innings",
        ratioVal: 88
    },
    t20i: {
        runs: 4188,
        runsString: "4,188",
        avg: "48.70",
        hundreds: 1,
        fifties: 38,
        conversion: "2.6%",
        conversionVal: 2.6,
        baseline: "+13.70",
        baselineVal: 88,
        ratio: "117.0 Innings",
        ratioVal: 15
    }
};
const tabButtons = document.querySelectorAll('.tab-btn');
const visRuns = document.getElementById('vis-runs');
const visAvg = document.getElementById('vis-avg');
const visHundreds = document.getElementById('vis-hundreds');
const visFifties = document.getElementById('vis-fifties');
const barFillConversion = document.getElementById('bar-fill-conversion');
const barFillBaseline = document.getElementById('bar-fill-baseline');
const barFillRatio = document.getElementById('bar-fill-ratio');
const barValConversion = document.getElementById('bar-val-conversion');
const barValBaseline = document.getElementById('bar-val-baseline');
const barValRatio = document.getElementById('bar-val-ratio');
// Number animator helper
function animateNumber(element, start, end, duration, formatString = false) {
    let startTime = null;
    function step(timestamp) {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const current = Math.floor(progress * (end - start) + start);
        
        element.textContent = formatString ? current.toLocaleString() : current;
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            element.textContent = formatString ? end.toLocaleString() : end;
        }
    }
    
    // Add quick pulse animation class
    element.classList.remove('num-pulse');
    void element.offsetWidth; // trigger reflow
    element.classList.add('num-pulse');
    
    window.requestAnimationFrame(step);
}
// Decimal animator helper
function animateDecimal(element, start, end, duration) {
    let startTime = null;
    function step(timestamp) {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const current = (progress * (end - start) + start).toFixed(2);
        
        element.textContent = current;
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            element.textContent = end.toFixed(2);
        }
    }
    
    element.classList.remove('num-pulse');
    void element.offsetWidth;
    element.classList.add('num-pulse');
    
    window.requestAnimationFrame(step);
}
// Function to update visualizer dashboard
function updateVisualizer(format) {
    const data = statsData[format];
    
    // Get previous numeric values for smooth incrementing
    const prevRuns = parseInt(visRuns.textContent.replace(/,/g, '')) || 0;
    const prevAvg = parseFloat(visAvg.textContent) || 0;
    const prevHundreds = parseInt(visHundreds.textContent) || 0;
    const prevFifties = parseInt(visFifties.textContent) || 0;
    // Animate Text Elements
    animateNumber(visRuns, prevRuns, data.runs, 800, true);
    animateDecimal(visAvg, prevAvg, parseFloat(data.avg), 800);
    animateNumber(visHundreds, prevHundreds, data.hundreds, 800);
    animateNumber(visFifties, prevFifties, data.fifties, 800);
    // Update Progress Bars (Width + Labels)
    setTimeout(() => {
        barFillConversion.style.width = data.conversionVal + '%';
        barValConversion.textContent = data.conversion;
        
        barFillBaseline.style.width = data.baselineVal + '%';
        barValBaseline.textContent = data.baseline;
        
        barFillRatio.style.width = data.ratioVal + '%';
        barValRatio.textContent = data.ratio;
    }, 100);
}
// Attach Tab Switch Click Events
tabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        tabButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const format = btn.getAttribute('data-format');
        updateVisualizer(format);
    });
});
// Initial load anims for stats
setTimeout(() => {
    updateVisualizer('test');
}, 500);
/* ==========================================================================
   3. SCROLL REVEAL (Timeline Cards)
   ========================================================================== */
const revealElements = document.querySelectorAll('.reveal-on-scroll');
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
};
const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            // stop observing once it is shown
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);
revealElements.forEach(el => {
    observer.observe(el);
});
/* ==========================================================================
   4. INTERACTIVE QUOTES CAROUSEL
   ========================================================================== */
const quotes = [
    {
        text: "Virat Kohli is the best batsman in the world. His appetite for runs is something I have never seen before. He is a run-machine.",
        author: "— Sachin Tendulkar"
    },
    {
        text: "He is a surgeon on the field. Under pressure, there is no one else you would want batting for your life than Virat.",
        author: "— AB de Villiers"
    },
    {
        text: "The championship mindset is about believing you can win from any situation. Virat embodies that belief every single ball.",
        author: "— MS Dhoni"
    },
    {
        text: "He reminds me of myself. The swagger, the passion, the absolute refusal to back down from a fight. He is a king.",
        author: "— Sir Vivian Richards"
    },
    {
        text: "If you want to see what passion looks like, watch Virat Kohli field after scoring a double century. He is always at 100%.",
        author: "— Harsha Bhogle"
    }
];
let currentQuoteIndex = 0;
const quoteDisplay = document.getElementById('quote-display');
const authorDisplay = document.getElementById('quote-author-display');
const prevBtn = document.getElementById('prev-quote');
const nextBtn = document.getElementById('next-quote');
const dotsContainer = document.getElementById('quote-dots-container');
// Create dots indicator
quotes.forEach((_, idx) => {
    const dot = document.createElement('div');
    dot.classList.add('quote-dot');
    if (idx === 0) dot.classList.add('active');
    dot.addEventListener('click', () => showQuote(idx));
    dotsContainer.appendChild(dot);
});
const dots = document.querySelectorAll('.quote-dot');
function showQuote(index) {
    // Fade out text first
    quoteDisplay.style.opacity = 0;
    authorDisplay.style.opacity = 0;
    
    // Update active dot
    dots.forEach(d => d.classList.remove('active'));
    dots[index].classList.add('active');
    
    currentQuoteIndex = index;
    setTimeout(() => {
        // Change text and fade in
        quoteDisplay.textContent = `"${quotes[index].text}"`;
        authorDisplay.textContent = quotes[index].author;
        
        quoteDisplay.style.opacity = 1;
        authorDisplay.style.opacity = 1;
    }, 300);
}
// Controls
prevBtn.addEventListener('click', () => {
    let nextIdx = currentQuoteIndex - 1;
    if (nextIdx < 0) nextIdx = quotes.length - 1;
    showQuote(nextIdx);
});
nextBtn.addEventListener('click', () => {
    let nextIdx = currentQuoteIndex + 1;
    if (nextIdx >= quotes.length) nextIdx = 0;
    showQuote(nextIdx);
});
// Auto rotation of quotes
let quoteInterval = setInterval(() => {
    let nextIdx = (currentQuoteIndex + 1) % quotes.length;
    showQuote(nextIdx);
}, 7500);
// Reset auto rotation timer when user interacts
function resetQuoteTimer() {
    clearInterval(quoteInterval);
    quoteInterval = setInterval(() => {
        let nextIdx = (currentQuoteIndex + 1) % quotes.length;
        showQuote(nextIdx);
    }, 7500);
}
prevBtn.addEventListener('click', resetQuoteTimer);
nextBtn.addEventListener('click', resetQuoteTimer);
dots.forEach(dot => dot.addEventListener('click', resetQuoteTimer));
/* Add initial style transitions to quote fields */
quoteDisplay.style.transition = 'opacity 0.3s ease';
authorDisplay.style.transition = 'opacity 0.3s ease';
/* ==========================================================================
   5. JERSEY CARD INTERACTIVE POP-OUT
   ========================================================================== */
const jerseyCard = document.getElementById('jersey-card');
if (jerseyCard) {
    jerseyCard.addEventListener('click', () => {
        // Add a temporary ripple/spin glow on click
        jerseyCard.style.transform = 'scale(1.08) rotate(2deg)';
        jerseyCard.style.boxShadow = '0 0 40px var(--gold)';
        
        setTimeout(() => {
            jerseyCard.style.transform = '';
            jerseyCard.style.boxShadow = '';
        }, 500);
    });
}
