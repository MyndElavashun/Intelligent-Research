// Enhanced Açaí Directory JavaScript

// DOM element cache for performance optimization
const DOMCache = {
    progressBar: null,
    progressFill: null,
    userLevel: null,
    userPoints: null,
    userStreak: null,
    searchInput: null,
    locationsGrid: null,
    tabButtons: null,
    tabPanels: null,
    achievementPopup: null,
    notificationContainer: null,
    loadingOverlay: null,
    
    // Initialize cache after DOM is loaded
    init() {
        this.progressBar = document.querySelector('.progress-bar');
        this.progressFill = document.querySelector('.progress-fill');
        this.userLevel = document.getElementById('user-level');
        this.userPoints = document.getElementById('user-points');
        this.userStreak = document.getElementById('user-streak');
        this.searchInput = document.getElementById('search-input');
        this.locationsGrid = document.getElementById('locations-grid');
        this.tabButtons = document.querySelectorAll('.tab-btn');
        this.tabPanels = document.querySelectorAll('.tab-panel');
        this.achievementPopup = document.getElementById('achievement-popup');
        this.notificationContainer = document.getElementById('notification-container');
        this.loadingOverlay = document.getElementById('loading-overlay');
    }
};

// Global state management
const AppState = {
    user: {
        level: 1,
        points: 0,
        streak: 0,
        visitedLocations: new Set(),
        favorites: new Set(),
        completedModules: new Set(),
        achievements: new Set(),
        lastVisit: null
    },
    currentTab: 'discover',
    filters: {
        category: 'all',
        priceRange: 'all',
        rating: 'all'
    },
    searchQuery: '',
    locations: [],
    achievements: [],
    challenges: [],
    leaderboard: []
};

// Achievement definitions
const ACHIEVEMENTS = [
    {
        id: 'first_visit',
        name: '🎯 First Adventure',
        description: 'Try your first berry bowl place!',
        icon: '🥣',
        points: 50,
        condition: (state) => state.user.visitedLocations.size >= 1
    },
    {
        id: 'explorer',
        name: '🗺️ Berry Bowl Explorer',
        description: 'Visit 5 different awesome places!',
        icon: '🗺️',
        points: 200,
        condition: (state) => state.user.visitedLocations.size >= 5
    },
    {
        id: 'connoisseur',
        name: '👑 Berry Bowl Champion',
        description: 'Visit 10 different amazing places!',
        icon: '👑',
        points: 500,
        condition: (state) => state.user.visitedLocations.size >= 10
    },
    {
        id: 'scholar',
        name: '🎓 Super Smart Explorer',
        description: 'Learn all the cool berry facts!',
        icon: '🎓',
        points: 300,
        condition: (state) => state.user.completedModules.size >= 6
    },
    {
        id: 'social_butterfly',
        name: '🦋 Sharing Star',
        description: 'Share 3 cool places with friends!',
        icon: '🦋',
        points: 150,
        condition: (state) => state.user.shares >= 3
    },
    {
        id: 'streak_master',
        name: '🔥 Super Streak Hero',
        description: 'Visit places 7 days in a row!',
        icon: '🔥',
        points: 400,
        condition: (state) => state.user.streak >= 7
    }
];

// Learning modules data
const LEARNING_MODULES = [
    {
        id: 'origins',
        title: '🌳 Amazing Amazon Story',
        description: 'Learn where these super berries come from!',
        icon: '🌳',
        content: `
            <h3>The Amazonian Superfruit</h3>
            <p>Açaí (pronounced ah-sigh-EE) comes from the açaí palm tree (Euterpe oleracea) native to the Amazon rainforest. For over 1,000 years, indigenous communities have harvested this purple berry as a dietary staple.</p>
            
            <h4>Traditional Harvesting</h4>
            <p>The "ribeirinhos" (river people) climb towering açaí palms up to 80 feet high to harvest the berries. This dangerous work requires incredible skill and courage, passed down through generations.</p>
            
            <h4>Cultural Significance</h4>
            <p>In the Amazon, açaí is more than food—it's culture. Families gather to share açaí bowls, and the fruit provides up to 42% of daily caloric intake for some communities.</p>
            
            <div class="fun-fact">
                <h4>🌟 Fun Fact</h4>
                <p>A single açaí palm can produce up to 44 pounds of fruit per year and live for over 100 years!</p>
            </div>
        `,
        points: 50,
        unlocked: true
    },
    {
        id: 'legend',
        title: '👸 Princess Berry Story',
        description: 'Hear the magical story behind berry bowls!',
        icon: '👸',
        content: `
            <h3>Princess Iaçã and the Açaí Tree</h3>
            <p>According to Tupi-Guarani legend, there once lived a tribal chief named Itaki who had a beautiful daughter named Iaçã. During a time of great famine, the chief made the difficult decision that all newborn children must be sacrificed to save the tribe.</p>
            
            <h4>A Mother's Love</h4>
            <p>When Iaçã gave birth to a son, she couldn't bear to follow her father's decree. She prayed to the gods for guidance, and one night heard her baby crying outside her hut.</p>
            
            <h4>The Miracle</h4>
            <p>Following the sound, Iaçã found her child at the base of a tall, slender tree. As she reached for him, he vanished, but she died of grief at the tree's base. The next morning, the tribe discovered dark purple fruits hanging from the tree—açaí berries that would feed the entire community.</p>
            
            <div class="legend-note">
                <p><em>"Açaí" is "Iaçã" spelled backwards—honoring the princess who gave her life to save her people.</em></p>
            </div>
        `,
        points: 75,
        unlocked: false,
        requirement: 'Complete "Origins of Açaí"'
    },
    {
        id: 'nutrition',
        title: '💪 Why Berries Are Super Cool',
        description: 'Find out what makes these berries so awesome!',
        icon: '💪',
        content: `
            <h3>Açaí Nutritional Profile</h3>
            <p>Açaí berries are packed with nutrients that support overall health and wellness.</p>
            
            <h4>Antioxidant Champion</h4>
            <ul>
                <li><strong>Anthocyanins:</strong> Give açaí its deep purple color and fight free radicals</li>
                <li><strong>ORAC Score:</strong> 15,405 per 100g (higher than blueberries!)</li>
                <li><strong>Vitamin C:</strong> Supports immune system function</li>
            </ul>
            
            <h4>Healthy Fats</h4>
            <ul>
                <li><strong>Omega-3, 6, 9:</strong> Support heart and brain health</li>
                <li><strong>Monounsaturated fats:</strong> Similar to olive oil</li>
            </ul>
            
            <h4>Essential Nutrients</h4>
            <ul>
                <li><strong>Fiber:</strong> Supports digestive health</li>
                <li><strong>Protein:</strong> Contains all essential amino acids</li>
                <li><strong>Iron:</strong> Supports energy levels</li>
                <li><strong>Calcium:</strong> Supports bone health</li>
            </ul>
            
            <div class="nutrition-tip">
                <h4>💡 Pro Tip</h4>
                <p>Pair açaí with vitamin C-rich fruits like strawberries to enhance iron absorption!</p>
            </div>
        `,
        points: 100,
        unlocked: false,
        requirement: 'Complete "The Legend of Iaçã"'
    },
    {
        id: 'global_journey',
        title: '🌍 Berry Bowls Around the World',
        description: 'See how berry bowls became popular everywhere!',
        icon: '🌍',
        content: `
            <h3>From Amazon to Global Phenomenon</h3>
            <p>The journey of açaí from the Amazon rainforest to worldwide popularity is a fascinating story of cultural exchange and health consciousness.</p>
            
            <h4>The Surfing Connection (1990s)</h4>
            <p>Brazilian surfers were among the first to popularize açaí outside the Amazon. They would blend frozen açaí pulp with guaraná and banana, creating the first açaí bowls on the beaches of Rio de Janeiro.</p>
            
            <h4>Martial Arts Influence</h4>
            <p>Brazilian Jiu-Jitsu practitioners and MMA fighters brought açaí to California in the early 2000s, praising its energy-boosting properties and recovery benefits.</p>
            
            <h4>The Sambazon Revolution</h4>
            <p>In 2000, brothers Ryan and Jeremy Black founded Sambazon, becoming the first company to import açaí pulp to the United States. They partnered directly with Amazon communities, creating sustainable supply chains.</p>
            
            <h4>Health Food Movement</h4>
            <p>As the superfood trend grew in the 2010s, açaí bowls became Instagram sensations, spreading from California health food stores to mainstream cafes worldwide.</p>
            
            <div class="timeline">
                <h4>📅 Açaí Timeline</h4>
                <ul>
                    <li><strong>1000+ years ago:</strong> Indigenous Amazon communities discover açaí</li>
                    <li><strong>1990s:</strong> Brazilian surfers create açaí bowls</li>
                    <li><strong>2000:</strong> First açaí imports to the US</li>
                    <li><strong>2010s:</strong> Global superfood phenomenon</li>
                    <li><strong>Today:</strong> Available in 50+ countries</li>
                </ul>
            </div>
        `,
        points: 125,
        unlocked: false,
        requirement: 'Complete "Nutritional Powerhouse"'
    },
    {
        id: 'sustainability',
        title: '🌱 Taking Care of Nature',
        description: 'Learn how we protect the forest and help people!',
        icon: '🌱',
        content: `
            <h3>Protecting the Amazon Through Açaí</h3>
            <p>Sustainable açaí harvesting provides economic incentives for Amazon conservation while supporting indigenous communities.</p>
            
            <h4>Environmental Benefits</h4>
            <ul>
                <li><strong>Forest Preservation:</strong> Açaí palms grow naturally in the rainforest</li>
                <li><strong>Biodiversity:</strong> Açaí groves support 60+ bird species</li>
                <li><strong>Carbon Sequestration:</strong> Mature palms store significant carbon</li>
                <li><strong>Soil Protection:</strong> Root systems prevent erosion</li>
            </ul>
            
            <h4>Community Impact</h4>
            <ul>
                <li><strong>Fair Trade:</strong> Direct partnerships with harvesters</li>
                <li><strong>Economic Opportunity:</strong> Sustainable income for families</li>
                <li><strong>Cultural Preservation:</strong> Maintains traditional practices</li>
                <li><strong>Education:</strong> Funds schools and healthcare</li>
            </ul>
            
            <h4>Choosing Sustainable Açaí</h4>
            <ul>
                <li>Look for Fair Trade certification</li>
                <li>Support brands with direct community partnerships</li>
                <li>Choose organic when possible</li>
                <li>Learn about your açaí's origin story</li>
            </ul>
            
            <div class="impact-stats">
                <h4>🌟 Impact Numbers</h4>
                <p><strong>1 açaí bowl</strong> can support an Amazon family for <strong>1 day</strong> through fair trade partnerships!</p>
            </div>
        `,
        points: 150,
        unlocked: false,
        requirement: 'Complete "Global Journey"'
    },
    {
        id: 'perfect_bowl',
        title: '🎨 Making the Best Bowl Ever',
        description: 'Learn how to make the most amazing berry bowl!',
        icon: '🎨',
        content: `
            <h3>The Art and Science of Açaí Bowls</h3>
            <p>Creating the perfect açaí bowl is both an art and a science, balancing flavors, textures, and nutrition.</p>
            
            <h4>The Base</h4>
            <ul>
                <li><strong>Açaí Purity:</strong> Look for 100% açaí with no added sugars</li>
                <li><strong>Consistency:</strong> Should be thick like soft-serve ice cream</li>
                <li><strong>Temperature:</strong> Serve immediately while frozen</li>
            </ul>
            
            <h4>Classic Toppings</h4>
            <ul>
                <li><strong>Fresh Fruits:</strong> Banana, strawberry, blueberry, mango</li>
                <li><strong>Crunchy Elements:</strong> Granola, coconut flakes, cacao nibs</li>
                <li><strong>Superfoods:</strong> Chia seeds, hemp hearts, goji berries</li>
                <li><strong>Nut Butters:</strong> Almond, peanut, or cashew butter</li>
            </ul>
            
            <h4>Regional Variations</h4>
            <ul>
                <li><strong>Brazilian Style:</strong> Açaí + guaraná + banana + granola</li>
                <li><strong>California Style:</strong> Açaí + coconut + berries + honey</li>
                <li><strong>Hawaiian Style:</strong> Açaí + pineapple + macadamia nuts</li>
                <li><strong>Protein Style:</strong> Açaí + protein powder + nut butter</li>
            </ul>
            
            <h4>Pro Tips</h4>
            <ul>
                <li>Blend açaí with minimal liquid for thickness</li>
                <li>Arrange toppings in sections for Instagram appeal</li>
                <li>Balance sweet and tart flavors</li>
                <li>Add toppings just before serving</li>
            </ul>
            
            <div class="recipe-card">
                <h4>🥣 Perfect Açaí Bowl Recipe</h4>
                <p><strong>Base:</strong> 1 packet frozen açaí + 1/4 cup liquid + 1/2 banana</p>
                <p><strong>Toppings:</strong> Fresh berries + granola + coconut + honey drizzle</p>
            </div>
        `,
        points: 200,
        unlocked: false,
        requirement: 'Complete "Sustainable Harvesting"'
    }
];

// Sample location data
const SAMPLE_LOCATIONS = [
    {
        id: 'wild_berry_açaí',
        name: 'Wild Berry Açaí',
        address: '2115 Belmont Blvd, Nashville, TN 37212',
        description: 'Authentic Brazilian-style açaí bowls with organic ingredients and traditional recipes.',
        rating: 4.8,
        priceRange: '$$',
        category: 'açaí-bowl',
        specialties: ['Organic Açaí', 'Brazilian Style', 'Fresh Fruits', 'Homemade Granola'],
        visitCount: 0,
        imageType: 'açaí-bowl'
    },
    {
        id: 'everbowl',
        name: 'Everbowl',
        address: '2000 Richard Jones Rd, Nashville, TN 37215',
        description: 'Build-your-own superfood bowls with premium açaí and endless topping options.',
        rating: 4.6,
        priceRange: '$$',
        category: 'smoothie-bowl',
        specialties: ['Build Your Own', 'Superfood Toppings', 'Protein Options', 'Vegan Friendly'],
        visitCount: 0,
        imageType: 'smoothie-bowl'
    },
    {
        id: 'nashbowls',
        name: 'NashBowls',
        address: '1200 Villa Pl, Nashville, TN 37212',
        description: 'Local Nashville favorite serving creative açaí bowls with Southern-inspired toppings.',
        rating: 4.7,
        priceRange: '$',
        category: 'local-favorite',
        specialties: ['Local Ingredients', 'Creative Combinations', 'Southern Twist', 'Affordable'],
        visitCount: 0,
        imageType: 'cafe-bowl'
    },
    {
        id: 'juice_bar_collective',
        name: 'Juice Bar Collective',
        address: '1910 Belmont Blvd, Nashville, TN 37212',
        description: 'Health-focused café offering nutrient-dense açaí bowls and cold-pressed juices.',
        rating: 4.5,
        priceRange: '$$$',
        category: 'health-focused',
        specialties: ['Cold-Pressed Juices', 'Nutrient Dense', 'Wellness Focus', 'Organic'],
        visitCount: 0,
        imageType: 'health-bowl'
    },
    {
        id: 'frothy_monkey',
        name: 'Frothy Monkey',
        address: '2509 12th Ave S, Nashville, TN 37204',
        description: 'Trendy coffee shop and café with Instagram-worthy açaí bowls and artisanal coffee.',
        rating: 4.4,
        priceRange: '$$',
        category: 'cafe',
        specialties: ['Artisanal Coffee', 'Instagram Worthy', 'Trendy Atmosphere', 'Brunch Menu'],
        visitCount: 0,
        imageType: 'cafe-bowl'
    },
    {
        id: 'sunflower_cafe',
        name: 'Sunflower Café',
        address: '2834 Azalea Pl, Nashville, TN 37204',
        description: 'Cozy neighborhood café serving wholesome açaí bowls with locally-sourced ingredients.',
        rating: 4.6,
        priceRange: '$',
        category: 'local-favorite',
        specialties: ['Locally Sourced', 'Cozy Atmosphere', 'Wholesome', 'Community Focused'],
        visitCount: 0,
        imageType: 'health-bowl'
    }
];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Initialize DOM cache first
    DOMCache.init();
    
    loadUserData();
    setupEventListeners();
    renderLocations();
    renderLearningModules();
    renderAchievements();
    renderLeaderboard();
    updateUserStats();
    checkAchievements();
    startProgressTracking();
    initializeMonetization();
    
    // Initialize locations data
    AppState.locations = SAMPLE_LOCATIONS;
    
    // Show welcome message for new users
    if (AppState.user.points === 0) {
        showWelcomeMessage();
    }
    
    // Check daily streak
    checkDailyStreak();
}

function loadUserData() {
    const savedData = localStorage.getItem('açaíDirectoryUser');
    if (savedData) {
        const userData = JSON.parse(savedData);
        AppState.user = {
            ...AppState.user,
            ...userData,
            visitedLocations: new Set(userData.visitedLocations || []),
            favorites: new Set(userData.favorites || []),
            completedModules: new Set(userData.completedModules || []),
            achievements: new Set(userData.achievements || [])
        };
    }
}

function saveUserData() {
    const userData = {
        ...AppState.user,
        visitedLocations: Array.from(AppState.user.visitedLocations),
        favorites: Array.from(AppState.user.favorites),
        completedModules: Array.from(AppState.user.completedModules),
        achievements: Array.from(AppState.user.achievements)
    };
    localStorage.setItem('açaíDirectoryUser', JSON.stringify(userData));
}

function setupEventListeners() {
    // Initialize user interaction tracking for audio/haptic permissions
    const interactionEvents = ['click', 'touchstart', 'keydown'];
    interactionEvents.forEach(eventType => {
        document.addEventListener(eventType, initializeUserInteraction, { once: true });
    });
    
    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            switchTab(e.target.dataset.tab);
        });
    });
    
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    }
    
    if (searchBtn) {
        searchBtn.addEventListener('click', handleSearch);
    }
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            handleFilter(e.target.dataset.filter, e.target.dataset.value);
        });
    });
    
    // Floating Action Button
    const fab = document.querySelector('.fab');
    const quickActions = document.querySelector('.quick-actions');
    
    if (fab) {
        fab.addEventListener('click', () => {
            quickActions.classList.toggle('show');
        });
    }
    
    // Quick actions
    document.querySelectorAll('.quick-action').forEach(action => {
        action.addEventListener('click', (e) => {
            handleQuickAction(e.target.dataset.action);
        });
    });
    
    // Modal close
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal') || e.target.classList.contains('close-btn')) {
            closeModal();
        }
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboardNavigation);
    
    // Progress tracking
    window.addEventListener('scroll', updateProgressBar);
}

function switchTab(tabName) {
    AppState.currentTab = tabName;
    
    // Update tab buttons
    DOMCache.tabButtons.forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Update tab content
    DOMCache.tabPanels.forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}Tab`).classList.add('active');
    
    // Award points for exploration
    if (!AppState.user.visitedTabs) {
        AppState.user.visitedTabs = new Set();
    }
    
    if (!AppState.user.visitedTabs.has(tabName)) {
        AppState.user.visitedTabs.add(tabName);
        awardPoints(10, `Explored ${tabName} section!`);
    }
    
    // Track analytics
    trackEvent('tab_switch', { tab: tabName });
}

function handleSearch() {
    AppState.searchQuery = DOMCache.searchInput.value.toLowerCase();
    
    renderLocations();
    
    // Award points for first search
    if (!AppState.user.hasSearched) {
        AppState.user.hasSearched = true;
        awardPoints(25, 'Used search feature!');
    }
    
    trackEvent('search', { query: AppState.searchQuery });
}

function handleFilter(filterType, value) {
    AppState.filters[filterType] = value;
    
    // Update filter button states
    document.querySelectorAll(`[data-filter="${filterType}"]`).forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-filter="${filterType}"][data-value="${value}"]`).classList.add('active');
    
    renderLocations();
    
    trackEvent('filter', { type: filterType, value: value });
}

function renderLocations() {
    if (!DOMCache.locationsGrid) return;
    
    let filteredLocations = AppState.locations.filter(location => {
        // Search filter
        if (AppState.searchQuery && !location.name.toLowerCase().includes(AppState.searchQuery) && 
            !location.description.toLowerCase().includes(AppState.searchQuery)) {
            return false;
        }
        
        // Category filter
        if (AppState.filters.category !== 'all' && location.category !== AppState.filters.category) {
            return false;
        }
        
        // Price range filter
        if (AppState.filters.priceRange !== 'all' && location.priceRange !== AppState.filters.priceRange) {
            return false;
        }
        
        // Rating filter
        if (AppState.filters.rating !== 'all') {
            const minRating = parseFloat(AppState.filters.rating);
            if (location.rating < minRating) {
                return false;
            }
        }
        
        return true;
    });
    
    DOMCache.locationsGrid.innerHTML = filteredLocations.map(location => createLocationCard(location)).join('');
    
    // Add event listeners to new cards
    setupLocationCardListeners();
}

function createLocationCard(location) {
    const isVisited = AppState.user.visitedLocations.has(location.id);
    const isFavorite = AppState.user.favorites.has(location.id);
    const stars = '★'.repeat(Math.floor(location.rating)) + '☆'.repeat(5 - Math.floor(location.rating));
    
    const badgeClass = {
        'açaí-bowl': 'premium-badge',
        'smoothie-bowl': 'budget-badge',
        'local-favorite': 'local-badge',
        'health-focused': 'health-badge',
        'cafe': 'budget-badge'
    }[location.category] || 'premium-badge';
    
    const badgeText = {
        'açaí-bowl': 'Premium Açaí',
        'smoothie-bowl': 'Smoothie Bowl',
        'local-favorite': 'Local Favorite',
        'health-focused': 'Health Focused',
        'cafe': 'Café Style'
    }[location.category] || 'Premium';
    
    return `
        <div class="location-card" data-location-id="${location.id}">
            <div class="card-header">
                <div class="location-badge ${badgeClass}">${badgeText}</div>
                <div class="rating-display">
                    <span class="stars">${stars}</span>
                    <span class="rating-number">${location.rating}</span>
                </div>
            </div>
            
            <div class="location-image">
                <div class="placeholder-image ${location.imageType}"></div>
                <div class="visit-counter">${location.visitCount} visits</div>
            </div>
            
            <div class="location-info">
                <h3>${location.name}</h3>
                <div class="location-address">${location.address}</div>
                <p class="location-description">${location.description}</p>
                
                <div class="specialties">
                    ${location.specialties.map(specialty => 
                        `<span class="specialty-tag">${specialty}</span>`
                    ).join('')}
                </div>
                
                <div class="price-range">Price Range: ${location.priceRange}</div>
            </div>
            
            <div class="card-actions">
                <button class="action-btn visit-btn" data-action="visit" data-location-id="${location.id}">
                    ${isVisited ? '✓ Visited' : '📍 Visit'}
                </button>
                <button class="action-btn favorite-btn ${isFavorite ? 'active' : ''}" data-action="favorite" data-location-id="${location.id}">
                    ${isFavorite ? '❤️ Favorited' : '🤍 Favorite'}
                </button>
                <button class="action-btn share-btn" data-action="share" data-location-id="${location.id}">
                    📤 Share
                </button>
            </div>
        </div>
    `;
}

function setupLocationCardListeners() {
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const action = e.target.dataset.action;
            const locationId = e.target.dataset.locationId;
            handleLocationAction(action, locationId);
        });
    });
}

function handleLocationAction(action, locationId) {
    const location = AppState.locations.find(loc => loc.id === locationId);
    if (!location) return;
    
    switch (action) {
        case 'visit':
            visitLocation(locationId);
            break;
        case 'favorite':
            toggleFavorite(locationId);
            break;
        case 'share':
            shareLocation(locationId);
            break;
    }
}

function visitLocation(locationId) {
    const location = AppState.locations.find(loc => loc.id === locationId);
    if (!location) return;
    
    const wasFirstVisit = !AppState.user.visitedLocations.has(locationId);
    
    AppState.user.visitedLocations.add(locationId);
    location.visitCount++;
    
    if (wasFirstVisit) {
        awardPoints(100, `Visited ${location.name}! 🎉`);
        
        // Update daily streak
        const today = new Date().toDateString();
        if (AppState.user.lastVisit !== today) {
            if (AppState.user.lastVisit === new Date(Date.now() - 86400000).toDateString()) {
                AppState.user.streak++;
            } else {
                AppState.user.streak = 1;
            }
            AppState.user.lastVisit = today;
        }
    }
    
    renderLocations();
    updateUserStats();
    checkAchievements();
    saveUserData();
    
    // Show visit confirmation
    showNotification(`${wasFirstVisit ? 'First time at' : 'Visited'} ${location.name}! 🌟`, 'success');
    
    trackEvent('location_visit', { locationId, firstVisit: wasFirstVisit });
}

function toggleFavorite(locationId) {
    const location = AppState.locations.find(loc => loc.id === locationId);
    if (!location) return;
    
    if (AppState.user.favorites.has(locationId)) {
        AppState.user.favorites.delete(locationId);
        showNotification(`Removed ${location.name} from favorites 💔`, 'info');
    } else {
        AppState.user.favorites.add(locationId);
        awardPoints(25, `Added ${location.name} to favorites! ❤️`);
        showNotification(`Added ${location.name} to favorites! ❤️`, 'success');
    }
    
    renderLocations();
    saveUserData();
    
    trackEvent('favorite_toggle', { locationId, favorited: AppState.user.favorites.has(locationId) });
}

function shareLocation(locationId) {
    const location = AppState.locations.find(loc => loc.id === locationId);
    if (!location) return;
    
    // Simulate social sharing
    const shareText = `Check out ${location.name} - ${location.description} #BerryBowl #Nashville`;
    
    if (navigator.share) {
        navigator.share({
            title: location.name,
            text: shareText,
            url: window.location.href
        });
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(shareText).then(() => {
            showNotification('Share text copied! Ready to paste! 📋', 'success');
        });
    }
    
    // Award points for sharing
    if (!AppState.user.shares) AppState.user.shares = 0;
    AppState.user.shares++;
    awardPoints(50, `Shared ${location.name}! 📤`);
    
    checkAchievements();
    saveUserData();
    
    trackEvent('location_share', { locationId });
}

function renderLearningModules() {
    const container = document.getElementById('learningModules');
    if (!container) return;
    
    container.innerHTML = LEARNING_MODULES.map(module => {
        const isCompleted = AppState.user.completedModules.has(module.id);
        const isUnlocked = module.unlocked || checkModuleUnlocked(module);
        
        return `
            <div class="module-card ${isCompleted ? 'completed' : ''} ${!isUnlocked ? 'locked' : ''}" 
                 data-module-id="${module.id}" 
                 ${isUnlocked ? 'onclick="openModule(\'' + module.id + '\')"' : ''}>
                <div class="module-icon">${module.icon}</div>
                <h3>${module.title}</h3>
                <p>${module.description}</p>
                
                ${isCompleted ? 
                    '<div class="completion-badge">✓ Completed</div>' : 
                    isUnlocked ? 
                        `<div class="points-reward">+${module.points} points</div>` :
                        `<div class="unlock-requirement">🔒 ${module.requirement}</div>`
                }
                
                ${isCompleted ? 
                    '<div class="module-progress"><div class="progress-fill" style="width: 100%"></div></div>' :
                    '<div class="module-progress"><div class="progress-fill" style="width: 0%"></div></div>'
                }
            </div>
        `;
    }).join('');
}

function checkModuleUnlocked(module) {
    if (module.unlocked) return true;
    
    // Check if previous module is completed
    const moduleIndex = LEARNING_MODULES.findIndex(m => m.id === module.id);
    if (moduleIndex > 0) {
        const previousModule = LEARNING_MODULES[moduleIndex - 1];
        return AppState.user.completedModules.has(previousModule.id);
    }
    
    return false;
}

function openModule(moduleId) {
    const module = LEARNING_MODULES.find(m => m.id === moduleId);
    if (!module || !checkModuleUnlocked(module)) return;
    
    const modal = document.getElementById('modal');
    const modalContent = document.querySelector('.modal-content');
    
    modalContent.innerHTML = `
        <button class="close-btn" onclick="closeModal()">&times;</button>
        <div class="module-content">
            <div style="text-align: center; margin-bottom: 2rem;">
                <div style="font-size: 4rem; margin-bottom: 1rem;">${module.icon}</div>
                <h2>${module.title}</h2>
            </div>
            ${module.content}
            <div style="text-align: center; margin-top: 2rem;">
                <button class="redeem-btn" onclick="completeModule('${moduleId}')">
                    Complete Module (+${module.points} points)
                </button>
            </div>
        </div>
    `;
    
    modal.classList.add('show');
    
    trackEvent('module_open', { moduleId });
}

function completeModule(moduleId) {
    const module = LEARNING_MODULES.find(m => m.id === moduleId);
    if (!module || AppState.user.completedModules.has(moduleId)) return;
    
    AppState.user.completedModules.add(moduleId);
    
    const encouragingPhrases = [
        "🌟 Wow! You're so smart!",
        "🎉 Amazing job learning!",
        "🏆 You're a super learner!",
        "✨ Fantastic work!",
        "🎯 You nailed it!",
        "🚀 You're on fire!",
        "💫 Brilliant job!",
        "🌈 You're awesome!"
    ];
    
    const randomPhrase = encouragingPhrases[Math.floor(Math.random() * encouragingPhrases.length)];
    awardPoints(module.points, `${randomPhrase} Completed "${module.title}"!`);
    
    closeModal();
    renderLearningModules();
    checkAchievements();
    saveUserData();
    
    showNotification(`${randomPhrase} Module completed! +${module.points} points! Keep learning! 📚✨`, 'success');
    
    trackEvent('module_complete', { moduleId, points: module.points });
}

function closeModal() {
    const modal = document.getElementById('modal');
    modal.classList.remove('show');
}

function renderAchievements() {
    const container = document.getElementById('achievementGrid');
    if (!container) return;
    
    container.innerHTML = ACHIEVEMENTS.map(achievement => {
        const isUnlocked = AppState.user.achievements.has(achievement.id);
        
        return `
            <div class="achievement-card ${isUnlocked ? 'unlocked' : 'locked'}">
                <div class="achievement-icon">${achievement.icon}</div>
                <h4>${achievement.name}</h4>
                <p>${achievement.description}</p>
                <div class="achievement-reward">+${achievement.points} points</div>
            </div>
        `;
    }).join('');
}

function checkAchievements() {
    ACHIEVEMENTS.forEach(achievement => {
        if (!AppState.user.achievements.has(achievement.id) && achievement.condition(AppState)) {
            unlockAchievement(achievement);
        }
    });
}

function unlockAchievement(achievement) {
    AppState.user.achievements.add(achievement.id);
    awardPoints(achievement.points, `Achievement unlocked: ${achievement.name}!`);
    
    showAchievementNotification(achievement);
    renderAchievements();
    saveUserData();
    
    trackEvent('achievement_unlock', { achievementId: achievement.id, points: achievement.points });
}

function showAchievementNotification(achievement) {
    const notification = document.querySelector('.achievement-notification');
    if (!notification) return;
    
    const celebrationPhrases = [
        'Incredible achievement',
        'You did something amazing',
        'Super awesome job',
        'Wow, you rock',
        'Fantastic work',
        'You\'re so cool'
    ];
    const randomPhrase = celebrationPhrases[Math.floor(Math.random() * celebrationPhrases.length)];
    
    notification.innerHTML = `
        <span style="font-size: 1.5rem;">${achievement.icon}</span>
        <div>
            <strong>🎉 ${randomPhrase}! 🎉</strong><br>
            <div style="color: #ff6b6b; font-weight: bold;">${achievement.name}</div>
            <div style="font-size: 0.9em; margin-top: 4px;">${achievement.description}</div>
            <div style="color: #4ecdc4; font-weight: bold; margin-top: 4px;">+${achievement.points} awesome points! ⭐</div>
        </div>
    `;
    
    notification.classList.add('show', 'celebration');
    createConfetti();
    
    setTimeout(() => {
        notification.classList.remove('show', 'celebration');
    }, 5000);
}

function awardPoints(points, message) {
    AppState.user.points += points;
    
    // Check for level up
    const newLevel = Math.floor(AppState.user.points / 1000) + 1;
    if (newLevel > AppState.user.level) {
        AppState.user.level = newLevel;
        const levelUpMessages = [
            `🎉 Wow! You're now level ${newLevel}! You're amazing! 🎉`,
            `🌟 Super awesome! Level ${newLevel} unlocked! Keep going! 🌟`,
            `🚀 You did it! Level ${newLevel} achieved! You rock! 🚀`,
            `✨ Fantastic! Welcome to level ${newLevel}! So cool! ✨`
        ];
        const randomMessage = levelUpMessages[Math.floor(Math.random() * levelUpMessages.length)];
        showNotification(randomMessage, 'success');
        createConfetti();
        
        // Add celebration effect to points display
        const pointsElement = document.getElementById('userPoints');
        if (pointsElement) {
            pointsElement.classList.add('celebration');
            setTimeout(() => pointsElement.classList.remove('celebration'), 2000);
        }
    }
    
    updateUserStats();
    saveUserData();
    
    if (message) {
        const encouragingWords = ['Great job', 'Awesome', 'Super cool', 'Amazing', 'Fantastic', 'You rock'];
        const randomWord = encouragingWords[Math.floor(Math.random() * encouragingWords.length)];
        showNotification(`+${points} points - ${randomWord}! ${message} 🌟`, 'success');
        createFloatingPoints(points);
    }
}

function updateUserStats() {
    if (DOMCache.userLevel) DOMCache.userLevel.textContent = AppState.user.level;
    if (DOMCache.userPoints) DOMCache.userPoints.textContent = AppState.user.points.toLocaleString();
    if (DOMCache.userStreak) DOMCache.userStreak.textContent = AppState.user.streak;
}

function renderLeaderboard() {
    const container = document.getElementById('leaderboardList');
    if (!container) return;
    
    // Generate sample leaderboard data
    const leaderboard = [
        { name: 'You', points: AppState.user.points, isCurrentUser: true },
        { name: 'AçaíLover23', points: 2450, isCurrentUser: false },
        { name: 'BowlMaster', points: 2100, isCurrentUser: false },
        { name: 'HealthyEater', points: 1890, isCurrentUser: false },
        { name: 'SuperfoodFan', points: 1650, isCurrentUser: false }
    ].sort((a, b) => b.points - a.points);
    
    container.innerHTML = leaderboard.map((user, index) => `
        <div class="leader-item ${user.isCurrentUser ? 'current-user' : ''}">
            <div class="rank">#${index + 1}</div>
            <div class="name">${user.name}</div>
            <div class="points">${user.points.toLocaleString()} pts</div>
        </div>
    `).join('');
}

function showNotification(message, type = 'info') {
    // Create notification element if it doesn't exist
    let notification = document.querySelector('.notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.className = 'notification';
        notification.style.cssText = `
            position: fixed;
            top: 120px;
            right: 20px;
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15);
            z-index: 1000;
            transform: translateX(400px);
            transition: transform 0.5s ease;
            max-width: 300px;
        `;
        document.body.appendChild(notification);
    }
    
    // Update background color based on type
    const typeColors = {
        success: 'linear-gradient(45deg, #4CAF50, #45a049)',
        info: 'linear-gradient(45deg, #667eea, #764ba2)',
        warning: 'linear-gradient(45deg, #ff9800, #f57c00)',
        error: 'linear-gradient(45deg, #f44336, #d32f2f)'
    };
    
    notification.style.background = typeColors[type] || typeColors.info;
    notification.textContent = message;
    notification.style.transform = 'translateX(0)';
    
    // Add enhanced feedback
    playNotificationSound(type);
    triggerHapticFeedback(type === 'success' ? 'success' : 'light');
    
    // Add bounce animation for success notifications
    if (type === 'success') {
        notification.style.animation = 'bounce 0.6s ease';
        setTimeout(() => {
            notification.style.animation = '';
        }, 600);
    }
    
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
    }, 3000);
}

function showWelcomeMessage() {
    const modal = document.getElementById('modal');
    const modalContent = document.querySelector('.modal-content');
    
    if (modal && modalContent) {
        modalContent.innerHTML = `
            <button class="close-btn" onclick="closeModal()">&times;</button>
            <div style="text-align: center; padding: 2rem;">
                <div style="font-size: 4rem; margin-bottom: 1rem;">🥣✨</div>
                <h2>🌟 Welcome, Amazing Explorer! 🌟</h2>
                <p style="margin: 1.5rem 0; line-height: 1.6; font-size: 1.1rem;">You're about to start the COOLEST berry bowl adventure in Nashville! Get ready to discover amazing places, learn super fun facts, and become the ultimate berry bowl champion! 🏆</p>
                
                <div style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 1.5rem; border-radius: 15px; margin: 1.5rem 0;">
                    <h4>🚀 Your Epic Journey Starts Here:</h4>
                    <ul style="text-align: left; margin: 0.5rem 0; font-size: 1rem;">
                        <li>🔍 <strong>Discover</strong> the most awesome berry bowl places!</li>
                        <li>📚 <strong>Learn</strong> incredible facts that will amaze your friends!</li>
                        <li>🏆 <strong>Earn</strong> cool prizes and become a champion!</li>
                        <li>📍 <strong>Visit</strong> real places and collect points!</li>
                        <li>👥 <strong>Share</strong> your adventures with friends!</li>
                    </ul>
                </div>
                
                <div style="background: #fef3c7; padding: 1rem; border-radius: 10px; margin: 1rem 0; border: 2px solid #f59e0b;">
                    <p style="margin: 0; color: #92400e; font-weight: 600;">💡 <strong>You're going to do AMAZING!</strong> Every explorer starts with their first step! 🌟</p>
                </div>
                
                <button class="redeem-btn" onclick="closeModal(); awardPoints(50, 'Welcome bonus! You\'re already awesome! 🎉✨')" style="background: linear-gradient(135deg, #10b981, #059669); font-size: 1.1rem; padding: 1rem 2rem;">
                    🚀 Start My Adventure! (+50 points) ⭐
                </button>
            </div>
        `;
        
        modal.classList.add('show');
    }
}

function checkDailyStreak() {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    
    if (AppState.user.lastVisit && AppState.user.lastVisit !== today && AppState.user.lastVisit !== yesterday) {
        // Streak broken
        if (AppState.user.streak > 0) {
            showNotification(`No worries! Every champion has fresh starts! You had ${AppState.user.streak} amazing days - that's incredible! Let's start a new adventure! 🌟💪`, 'info');
            AppState.user.streak = 0;
            saveUserData();
        }
    }
}

function handleQuickAction(action) {
    switch (action) {
        case 'random':
            showRandomLocation();
            break;
        case 'nearest':
            findNearestLocation();
            break;
        case 'favorites':
            showFavorites();
            break;
        case 'learn':
            switchTab('learn');
            break;
    }
    
    // Hide quick actions
    document.querySelector('.quick-actions').classList.remove('show');
}

function showRandomLocation() {
    const randomLocation = AppState.locations[Math.floor(Math.random() * AppState.locations.length)];
    
    const encouragingPhrases = [
        `🌟 Perfect choice! ${randomLocation.name} looks amazing!`,
        `🎯 Great pick! ${randomLocation.name} is going to be awesome!`,
        `✨ Fantastic! ${randomLocation.name} is calling your name!`,
        `🚀 Excellent choice! ${randomLocation.name} will be epic!`,
        `🏆 You've got great taste! ${randomLocation.name} is perfect!`
    ];
    
    const randomPhrase = encouragingPhrases[Math.floor(Math.random() * encouragingPhrases.length)];
    showNotification(randomPhrase, 'info');
    
    // Scroll to the location card
    const locationCard = document.querySelector(`[data-location-id="${randomLocation.id}"]`);
    if (locationCard) {
        locationCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        locationCard.style.animation = 'pulse 2s ease-in-out';
    }
    
    trackEvent('random_location', { locationId: randomLocation.id });
}

function findNearestLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                showNotification('🌟 Amazing! Location feature coming soon! For now, Wild Berry Berry Bowl on Belmont Blvd is a fantastic choice to start your adventure! 📍✨', 'info');
            },
            (error) => {
                showNotification('No problem at all! Wild Berry Berry Bowl on Belmont Blvd is an awesome place to begin your berry bowl journey! You\'re going to love it! 🗺️💫', 'info');
            }
        );
    } else {
        showNotification('That\'s totally fine! Wild Berry Berry Bowl on Belmont Blvd is the perfect starting point for any berry bowl champion! 🌟🏆', 'info');
    }
}

function showFavorites() {
    if (AppState.user.favorites.size === 0) {
        showNotification('No favorites yet! Click the heart ❤️ on places you love!', 'info');
        return;
    }
    
    AppState.filters.category = 'all';
    AppState.searchQuery = '';
    
    // Filter to show only favorites
    const favoriteLocations = AppState.locations.filter(loc => AppState.user.favorites.has(loc.id));
    
    const container = document.getElementById('locationsGrid');
    if (container) {
        container.innerHTML = favoriteLocations.map(location => createLocationCard(location)).join('');
        setupLocationCardListeners();
    }
    
    switchTab('discover');
    showNotification(`Showing ${favoriteLocations.length} favorite place(s)! ❤️`, 'info');
}

function handleKeyboardNavigation(e) {
    // Keyboard shortcuts
    if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
            case '1':
                e.preventDefault();
                switchTab('explore');
                break;
            case '2':
                e.preventDefault();
                switchTab('learn');
                break;
            case '3':
                e.preventDefault();
                switchTab('rewards');
                break;
            case '4':
                e.preventDefault();
                switchTab('community');
                break;
            case 'k':
                e.preventDefault();
                document.getElementById('searchInput').focus();
                break;
            case 'r':
                e.preventDefault();
                showRandomLocation();
                break;
            case 'f':
                e.preventDefault();
                showFavorites();
                break;
        }
    }
    
    // Arrow key navigation for location cards
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        navigateLocationCards(e.key);
    }
    
    // Escape to close modal
    if (e.key === 'Escape') {
        closeModal();
    }
    
    // Space bar for quick actions
    if (e.key === ' ' && !e.target.matches('input, textarea')) {
        e.preventDefault();
        toggleQuickActions();
    }
}

function updateProgressBar() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollTop / scrollHeight) * 100;
    
    if (DOMCache.progressBar) {
        DOMCache.progressBar.style.width = `${Math.min(progress, 100)}%`;
    }
}

function startProgressTracking() {
    // Track time spent on site
    let timeSpent = 0;
    setInterval(() => {
        timeSpent += 1;
        
        // Award points for engagement
        if (timeSpent % 60 === 0) { // Every minute
            awardPoints(5, 'Engagement bonus!');
        }
    }, 1000);
    
    // Track scroll depth
    let maxScrollDepth = 0;
    window.addEventListener('scroll', () => {
        const scrollDepth = (window.pageYOffset / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        if (scrollDepth > maxScrollDepth) {
            maxScrollDepth = scrollDepth;
            
            // Award points for exploring content
            if (maxScrollDepth > 25 && !AppState.user.scrollAchievements?.quarter) {
                if (!AppState.user.scrollAchievements) AppState.user.scrollAchievements = {};
                AppState.user.scrollAchievements.quarter = true;
                awardPoints(10, 'Explored 25% of content!');
            }
            if (maxScrollDepth > 50 && !AppState.user.scrollAchievements?.half) {
                AppState.user.scrollAchievements.half = true;
                awardPoints(20, 'Explored 50% of content!');
            }
            if (maxScrollDepth > 75 && !AppState.user.scrollAchievements?.threeQuarter) {
                AppState.user.scrollAchievements.threeQuarter = true;
                awardPoints(30, 'Explored 75% of content!');
            }
            if (maxScrollDepth > 90 && !AppState.user.scrollAchievements?.full) {
                AppState.user.scrollAchievements.full = true;
                awardPoints(50, 'Fully explored the directory!');
            }
        }
    });
}

function trackEvent(eventName, properties = {}) {
    // Placeholder for analytics tracking
    console.log('Analytics Event:', eventName, properties);
    
    // In a real app, you would send this to your analytics service
    // Example: analytics.track(eventName, properties);
    updateRevenueAnalytics(eventName, properties);
}

// Fun interactive functions for kids
function createConfetti() {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
    const confettiCount = 50;
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}vw;
            top: -10px;
            border-radius: 50%;
            pointer-events: none;
            z-index: 10000;
            animation: confettiFall ${2 + Math.random() * 3}s linear forwards;
        `;
        
        document.body.appendChild(confetti);
        
        setTimeout(() => {
            if (confetti.parentNode) {
                confetti.parentNode.removeChild(confetti);
            }
        }, 5000);
    }
}

function createFloatingPoints(points) {
    const pointsElement = document.createElement('div');
    pointsElement.textContent = `+${points} 🌟`;
    pointsElement.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 2rem;
        font-weight: bold;
        color: #FFD700;
        pointer-events: none;
        z-index: 10000;
        animation: floatUp 2s ease-out forwards;
        text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
    `;
    
    document.body.appendChild(pointsElement);
    
    setTimeout(() => {
        if (pointsElement.parentNode) {
            pointsElement.parentNode.removeChild(pointsElement);
        }
    }, 2000);
}

// Monetization Features
function initializeMonetization() {
    showPremiumBanner();
    initializeAffiliateTracking();
    setupSponsoredContent();
    initializeSubscriptionTiers();
}

function showPremiumBanner() {
    // Show premium banner after 30 seconds of engagement
    setTimeout(() => {
        if (!AppState.user.isPremium && AppState.user.points >= 50) {
            const banner = document.getElementById('premium-banner');
            if (banner) {
                banner.classList.add('show');
            }
        }
    }, 30000);
}

function closePremiumBanner() {
    const banner = document.getElementById('premium-banner');
    if (banner) {
        banner.classList.remove('show');
    }
}

function upgradeToPremium() {
    // In a real app, this would integrate with payment processing
    AppState.user.isPremium = true;
    AppState.user.premiumFeatures = {
        unlimitedBookmarks: true,
        exclusiveDeals: true,
        prioritySupport: true,
        advancedFilters: true,
        noAds: true
    };
    saveUserData();
    closePremiumBanner();
    showNotification('🎉 Welcome to Premium! Enjoy exclusive features!', 'success');
    trackEvent('premium_upgrade', { userId: AppState.user.id });
}

function initializeAffiliateTracking() {
    // Track affiliate link clicks
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('affiliate-btn')) {
            const productId = e.target.dataset.productId;
            trackAffiliateClick(productId);
        }
    });
}

function trackAffiliateClick(productId) {
    trackEvent('affiliate_click', { 
        productId, 
        userId: AppState.user.id,
        timestamp: Date.now()
    });
    // Award points for affiliate engagement
    awardPoints(5, 'Checked out affiliate product!');
}

function setupSponsoredContent() {
    // Mark sponsored locations
    const sponsoredIds = ['wild_berry_açaí', 'everbowl'];
    sponsoredIds.forEach(id => {
        const locationElement = document.querySelector(`[data-location-id="${id}"]`);
        if (locationElement) {
            locationElement.classList.add('sponsored-location');
        }
    });

    // Mark featured locations
    const featuredIds = ['juice_bar_collective'];
    featuredIds.forEach(id => {
        const locationElement = document.querySelector(`[data-location-id="${id}"]`);
        if (locationElement) {
            locationElement.classList.add('featured-location');
        }
    });
}

function initializeSubscriptionTiers() {
    // Handle subscription tier selection
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('tier-btn')) {
            const tier = e.target.dataset.tier;
            selectSubscriptionTier(tier);
        }
    });
}

function selectSubscriptionTier(tier) {
    // In a real app, this would integrate with payment processing
    trackEvent('subscription_selected', { tier, userId: AppState.user.id });
    showNotification(`🎯 ${tier.toUpperCase()} plan selected! Redirecting to payment...`, 'info');
    
    // Simulate payment process
    setTimeout(() => {
        AppState.user.subscriptionTier = tier;
        AppState.user.isPremium = tier !== 'free';
        saveUserData();
        showNotification('✅ Subscription activated successfully!', 'success');
    }, 2000);
}

function updateRevenueAnalytics(action, data) {
    if (!AppState.revenueData) {
        AppState.revenueData = {
            totalRevenue: 0,
            subscriptions: 0,
            affiliateCommissions: 0,
            sponsoredClicks: 0,
            conversionRate: 0
        };
    }

    switch (action) {
        case 'premium_upgrade':
            AppState.revenueData.totalRevenue += 9.99;
            AppState.revenueData.subscriptions += 1;
            break;
        case 'subscription_selected':
            const tierPrices = { basic: 4.99, premium: 9.99, pro: 19.99 };
            AppState.revenueData.totalRevenue += tierPrices[data.tier] || 0;
            AppState.revenueData.subscriptions += 1;
            break;
        case 'affiliate_click':
            AppState.revenueData.affiliateCommissions += 0.50; // Estimated commission
            break;
        case 'sponsored_click':
            AppState.revenueData.sponsoredClicks += 1;
            AppState.revenueData.totalRevenue += 0.25; // Cost per click
            break;
    }

    AppState.revenueData.conversionRate = 
        (AppState.revenueData.subscriptions / (AppState.user.totalVisits || 1)) * 100;

    renderRevenueStats();
}

function renderRevenueStats() {
    const statsContainer = document.getElementById('revenue-stats');
    if (!statsContainer || !AppState.revenueData) return;

    statsContainer.innerHTML = `
        <div class="revenue-card">
            <div class="revenue-number">$${AppState.revenueData.totalRevenue.toFixed(2)}</div>
            <div class="revenue-label">Total Revenue</div>
            <div class="revenue-trend trend-up">↗ +12.5%</div>
        </div>
        <div class="revenue-card">
            <div class="revenue-number">${AppState.revenueData.subscriptions}</div>
            <div class="revenue-label">Active Subscriptions</div>
            <div class="revenue-trend trend-up">↗ +8.3%</div>
        </div>
        <div class="revenue-card">
            <div class="revenue-number">$${AppState.revenueData.affiliateCommissions.toFixed(2)}</div>
            <div class="revenue-label">Affiliate Revenue</div>
            <div class="revenue-trend trend-up">↗ +15.7%</div>
        </div>
        <div class="revenue-card">
            <div class="revenue-number">${AppState.revenueData.conversionRate.toFixed(1)}%</div>
            <div class="revenue-label">Conversion Rate</div>
            <div class="revenue-trend trend-up">↗ +3.2%</div>
        </div>
    `;
}

// CSS animations are now in the external stylesheet for better performance

// Missing functions for onclick handlers
function shareProgress(platform) {
    const shareText = `I'm exploring Nashville's best berry bowl places! 🍓 Join me on this delicious adventure! #BerryBowl #Nashville`;
    
    if (platform === 'instagram') {
        // Open Instagram with share intent
        window.open(`https://www.instagram.com/`, '_blank');
        showNotification('📸 Share your berry bowl adventure on Instagram!', 'info');
    } else if (platform === 'twitter') {
        // Open Twitter with pre-filled text
        const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
        window.open(tweetUrl, '_blank');
    }
    
    // Award points for sharing
    if (!AppState.user.shares) AppState.user.shares = 0;
    AppState.user.shares++;
    awardPoints(25, 'Shared your progress! 📤');
    checkAchievements();
    saveUserData();
}

function closeAchievement() {
    const popup = document.getElementById('achievementPopup');
    if (popup) {
        popup.classList.remove('show');
    }
}

function showQuickActions() {
    const quickActions = document.getElementById('quickActions');
    if (quickActions) {
        quickActions.classList.toggle('hidden');
    }
}

function toggleQuickActions() {
    const fab = document.getElementById('quickActionsFab');
    const quickActions = document.getElementById('quickActions');
    
    if (fab && quickActions) {
        const isExpanded = fab.getAttribute('aria-expanded') === 'true';
        fab.setAttribute('aria-expanded', !isExpanded);
        quickActions.classList.toggle('show');
        
        // Add visual feedback
        fab.style.transform = isExpanded ? 'scale(1)' : 'scale(1.1)';
        setTimeout(() => {
            fab.style.transform = 'scale(1)';
        }, 200);
    }
}

function navigateLocationCards(direction) {
    const cards = document.querySelectorAll('.location-card');
    const currentFocused = document.querySelector('.location-card.keyboard-focused');
    
    if (cards.length === 0) return;
    
    let currentIndex = currentFocused ? Array.from(cards).indexOf(currentFocused) : -1;
    let newIndex;
    
    switch (direction) {
        case 'ArrowDown':
        case 'ArrowRight':
            newIndex = (currentIndex + 1) % cards.length;
            break;
        case 'ArrowUp':
        case 'ArrowLeft':
            newIndex = currentIndex <= 0 ? cards.length - 1 : currentIndex - 1;
            break;
        default:
            return;
    }
    
    // Remove previous focus
    if (currentFocused) {
        currentFocused.classList.remove('keyboard-focused');
    }
    
    // Add new focus
    const newCard = cards[newIndex];
    newCard.classList.add('keyboard-focused');
    newCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Add visual feedback
    newCard.style.transform = 'scale(1.05)';
    setTimeout(() => {
        newCard.style.transform = 'scale(1)';
    }, 300);
}

// Global audio context and user interaction tracking
let audioContext = null;
let userHasInteracted = false;

// Track user interaction for audio/haptic permissions
function initializeUserInteraction() {
    if (!userHasInteracted) {
        userHasInteracted = true;
        // Initialize audio context on first user interaction
        if (!audioContext && (typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined')) {
            audioContext = new (AudioContext || webkitAudioContext)();
            if (audioContext.state === 'suspended') {
                audioContext.resume();
            }
        }
    }
}

// Enhanced notification system with sound effects
function playNotificationSound(type = 'success') {
    // Only play sound if user has interacted with the page
    if (!userHasInteracted || !audioContext) {
        return;
    }
    
    try {
        // Different frequencies for different notification types
        const frequencies = {
            success: [523.25, 659.25, 783.99], // C5, E5, G5 (major chord)
            info: [440, 554.37], // A4, C#5
            warning: [369.99, 466.16], // F#4, A#4
            error: [293.66, 369.99] // D4, F#4
        };
        
        const freq = frequencies[type] || frequencies.success;
        
        freq.forEach((f, i) => {
            setTimeout(() => {
                if (audioContext && audioContext.state === 'running') {
                    const osc = audioContext.createOscillator();
                    const gain = audioContext.createGain();
                    
                    osc.connect(gain);
                    gain.connect(audioContext.destination);
                    
                    osc.frequency.setValueAtTime(f, audioContext.currentTime);
                    gain.gain.setValueAtTime(0.1, audioContext.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
                    
                    osc.start(audioContext.currentTime);
                    osc.stop(audioContext.currentTime + 0.3);
                }
            }, i * 100);
        });
    } catch (error) {
        console.log('Audio playback not available:', error.message);
    }
}

// Enhanced haptic feedback for mobile devices
function triggerHapticFeedback(type = 'light') {
    // Only trigger haptic feedback if user has interacted with the page
    if (!userHasInteracted || !('vibrate' in navigator)) {
        return;
    }
    
    try {
        const patterns = {
            light: [10],
            medium: [20],
            heavy: [30],
            success: [10, 50, 10],
            error: [100, 50, 100]
        };
        
        navigator.vibrate(patterns[type] || patterns.light);
    } catch (error) {
        console.log('Haptic feedback not available:', error.message);
    }
}

function findNearby() {
    showNotification('🗺️ Looking for berry bowl places near you...', 'info');
    // In a real app, this would use geolocation
    setTimeout(() => {
        showNotification('📍 Found 3 amazing places within 2 miles!', 'success');
        awardPoints(10, 'Used location finder!');
    }, 1500);
}

function addToFavorites() {
    showNotification('❤️ Add places to favorites by clicking the heart button!', 'info');
    awardPoints(5, 'Learned about favorites!');
}

function shareApp() {
    const shareText = 'Check out this amazing Nashville Berry Bowl Directory! 🍓';
    if (navigator.share) {
        navigator.share({
            title: 'Nashville Berry Bowl Adventure',
            text: shareText,
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(shareText + ' ' + window.location.href).then(() => {
            showNotification('📋 Share link copied to clipboard!', 'success');
        });
    }
    awardPoints(15, 'Shared the app!');
}

// Make functions globally available for onclick handlers
window.switchTab = switchTab;
window.openModule = openModule;
window.completeModule = completeModule;
window.closeModal = closeModal;
window.awardPoints = awardPoints;
window.upgradeToPremium = upgradeToPremium;
window.closePremiumBanner = closePremiumBanner;
window.selectSubscriptionTier = selectSubscriptionTier;
window.shareProgress = shareProgress;
window.closeAchievement = closeAchievement;
window.showQuickActions = showQuickActions;
window.findNearby = findNearby;
window.addToFavorites = addToFavorites;
window.shareApp = shareApp;

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}