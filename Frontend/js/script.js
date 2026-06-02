let navbar = document.querySelector('.header .navbar');

document.querySelector('#menu-btn').addEventListener('click', () => {
    navbar.classList.toggle('active');
});

window.addEventListener('scroll', () => {
    navbar.classList.remove('active');
});

document.querySelectorAll('.about .video-container .controls .control-btn').forEach(btn =>{
    btn.addEventListener('click', () => {
        let src = btn.getAttribute('data-src');
        document.querySelector('.about .video-container .video').src = src;
    });
})

// --- Dashboard Logic and Chart ---

// Display current date
const currentDateElem = document.getElementById('current-date');
if (currentDateElem) {
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateElem.innerText = today.toLocaleDateString('en-US', options);
}

let newOrdersCount = 6;
let fulfilledCount = 17; // Starting at 11 bigger than new orders (6 + 11)

// Chart.js setup
let orderChart;
const chartLabels = [];
const activeOrdersData = [];
const newOrdersChartData = [];
const fulfilledOrdersChartData = [];
const MAX_CHART_POINTS = 10;

function initMomentumChart() {
    const ctx = document.getElementById('orderChart');
    if (!ctx) return;

    orderChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartLabels,
            datasets: [
                {
                    label: 'Active Orders',
                    data: activeOrdersData,
                    borderColor: '#EC644B', // Theme color
                    backgroundColor: 'rgba(236, 100, 75, 0.2)',
                    tension: 0.3,
                    fill: true,
                },
                {
                    label: 'New Orders',
                    data: newOrdersChartData,
                    borderColor: '#44ff44',
                    backgroundColor: 'rgba(68, 255, 68, 0.2)',
                    tension: 0.3,
                    fill: true,
                },
                {
                    label: 'Orders Fulfilled',
                    data: fulfilledOrdersChartData,
                    borderColor: '#29d9d5',
                    backgroundColor: 'rgba(41, 217, 213, 0.2)',
                    tension: 0.3,
                    fill: true,
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { 
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.1)' }, ticks: { color: '#aaa' } },
                x: { grid: { color: 'rgba(255, 255, 255, 0.1)' }, ticks: { color: '#aaa' } }
            }
        }
    });
    createCustomLegend();
}

function createCustomLegend() {
    const legendContainer = document.getElementById('custom-order-legend');
    if (!legendContainer || !orderChart) return;

    legendContainer.innerHTML = '';

    const iconMap = {
        'Active Orders': 'bi-hourglass-split',
        'New Orders': 'bi-plus-circle',
        'Orders Fulfilled': 'bi-check-circle'
    };

    orderChart.data.datasets.forEach((dataset, index) => {
        const legendItem = document.createElement('div');
        legendItem.className = 'custom-chart-legend-item';
        legendItem.style.color = dataset.hidden ? '#888' : '#fff';

        const icon = document.createElement('i');
        icon.className = `bi ${iconMap[dataset.label]}`;
        icon.style.color = dataset.borderColor;

        const text = document.createTextNode(dataset.label);

        legendItem.appendChild(icon);
        legendItem.appendChild(text);

        legendItem.onclick = () => {
            const meta = orderChart.getDatasetMeta(index);
            meta.hidden = !meta.hidden;
            orderChart.update();
            createCustomLegend();
        };

        legendContainer.appendChild(legendItem);
    });
}

function updateChartAndLegend() {
    if (orderChart) {
        orderChart.update();
        createCustomLegend();
    }
}

// Initialize Charts on Load
document.addEventListener('DOMContentLoaded', () => {
    initMomentumChart();
});

// Momentum Engine: Updates metrics and shifts chart data dynamically
setInterval(() => {
    const activeOrdersElem = document.getElementById('active-orders');
    if(activeOrdersElem) {
        const randomActive = Math.floor(Math.random() * (33 - 12 + 1)) + 12;
        activeOrdersElem.innerText = randomActive;

        const now = new Date();
        const timeLabel = now.toLocaleTimeString();

        if (chartLabels.length >= MAX_CHART_POINTS) {
            chartLabels.shift();
            activeOrdersData.shift();
            newOrdersChartData.shift();
            fulfilledOrdersChartData.shift();
        }

        chartLabels.push(timeLabel);
        activeOrdersData.push(randomActive);
        newOrdersChartData.push(newOrdersCount);
        fulfilledOrdersChartData.push(fulfilledCount);

        updateChartAndLegend();
    }
}, 3000);

// New Orders: Increments every 32 seconds
setInterval(() => {
    const newOrdersElem = document.getElementById('new-orders');
    if(newOrdersElem) {
        newOrdersCount++;
        newOrdersElem.innerText = newOrdersCount;
    }
}, 32000);

// Fulfilled Orders: Increments every 5 seconds
setInterval(() => {
    const fulfilledElem = document.getElementById('fulfilled-orders');
    if(fulfilledElem) {
        fulfilledCount++;
        fulfilledElem.innerText = fulfilledCount;
    }
}, 5000);

// Catalogue Book Interaction
document.querySelectorAll('.category-book').forEach(book => {
    book.addEventListener('click', () => {
        book.querySelector('.book-cover').style.transform = 'rotateY(-145deg)';
    });
});

// Daily Deals Live Clock
function updateDealClock() {
    const clockElem = document.getElementById('live-deal-clock');
    if (clockElem) {
        const now = new Date();
        clockElem.innerText = "Current Session: " + now.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
}
if (document.getElementById('live-deal-clock')) setInterval(updateDealClock, 1000);

// Customization Page Logic
const imageUpload = document.getElementById('image-upload');
const uploadPreview = document.getElementById('upload-preview');
const fileNameDisplay = document.getElementById('file-name-display');

if (imageUpload) {
    imageUpload.addEventListener('change', function() {
        const file = this.files[0];
        if (file) {
            fileNameDisplay.innerText = `Selected: ${file.name}`;
            const reader = new FileReader();
            reader.onload = function(e) {
                uploadPreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
            };
            reader.readAsDataURL(file);
        }
    });
}

// --- User Profile and Session Logic ---

const updateHeaderWithUser = () => {
    const userStr = localStorage.getItem('bloomeras_user');
    if (userStr) {
        const user = JSON.parse(userStr);
        // Target the login/signup button in the header
        const authBtn = document.querySelector('.header .btn');
        if (authBtn) {
        authBtn.classList.add('logged-in');
        authBtn.innerHTML = `
            <div class="user-greeting">
                <i class="fas fa-user-circle"></i> Welcome ${user.firstName}
            </div>
            <div class="cart-container" title="View Cart">
                <i class="fas fa-shopping-cart"></i>
            </div>
        `;
            authBtn.href = "javascript:void(0)"; // Prevent navigation
            authBtn.onclick = (e) => {
                e.preventDefault();
            // Check if the cart was clicked specifically
            if (e.target.closest('.cart-container')) {
                console.log("Cart opened"); // Placeholder for cart logic
            } else {
                showUserProfile();
            }
            };
        }
    }
};

function showUserProfile() {
    const userStr = localStorage.getItem('bloomeras_user');
    if (!userStr) return;
    const user = JSON.parse(userStr);

    let modal = document.getElementById('user-profile-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'user-profile-modal';
        modal.className = 'profile-modal';
        document.body.appendChild(modal);
    }

    const fieldLabels = {
        firstName: "First Name",
        lastName: "Last Name",
        displayName: "Username",
        email: "Email Address",
        phone: "Phone Number",
        address: "Address",
        city: "City",
        pincode: "PIN Code",
        state: "State"
    };

    modal.innerHTML = `
        <div class="profile-content">
            <span class="close-profile" onclick="this.parentElement.parentElement.style.display='none'">&times;</span>
            <h2 style="font-size: 2.5rem; margin-bottom: 1rem; color: #EC644B;">My Profile</h2>
            <div class="profile-info-grid">
                ${Object.keys(fieldLabels).map(key => `
                    <div class="info-item">
                        <label>${fieldLabels[key]}:</label>
                        <span id="profile-${key}">${user[key] || 'Not set'}</span>
                        <button class="edit-profile-btn" onclick="editProfileField('${key}')">Edit</button>
                    </div>
                `).join('')}
            </div>
            <button class="btn" style="width:100%;" onclick="localStorage.removeItem('bloomeras_user'); location.reload();">Logout</button>
        </div>
    `;
    modal.style.display = 'flex';
}

window.editProfileField = (key) => {
    const user = JSON.parse(localStorage.getItem('bloomeras_user'));
    const newValue = prompt(`Edit ${key.replace(/([A-Z])/g, ' $1').toLowerCase()}:`, user[key]);
    
    if (newValue !== null && newValue.trim() !== "") {
        user[key] = newValue.trim();
        localStorage.setItem('bloomeras_user', JSON.stringify(user));
        showUserProfile(); // Refresh modal
        updateHeaderWithUser(); // Refresh header in case firstName changed
    }
};

// Initialize session check on load
document.addEventListener('DOMContentLoaded', updateHeaderWithUser);


//loginsignup page logic
/* =====================================================
   NEXUS — Login & Signup Script
   ===================================================== */

// ── Particles ──────────────────────────────────────
