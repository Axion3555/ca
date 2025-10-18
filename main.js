import { SpeedInsights } from "@vercel/speed-insights";
// main.js - Zema Coffee House Application

// ==================== GLOBAL STATE ====================
class AppState {
    constructor() {
        // Customer App State
        this.customer = {
            partySize: 1,
            currentCategory: 'coffee',
            cart: [],
            diningOption: null, // 'eat-in' or 'take-out'
            selectedTable: null,
            pickupOption: null, // 'asap' or 'scheduled'
            selectedPickupTime: null,
            tables: []
        };

        // Owner App State
        this.owner = {
            orders: [],
            tables: [],
            currentScreen: 'dashboard',
            inventoryItems: [],
            currentEditingItem: null,
            currentEditingInventory: null,
            currentInventoryFilter: 'all'
        };

        // Menu Data
        this.menuData = {
            coffee: [
                { id: 1, name: 'Zema Signature Espresso', description: 'Rich, bold espresso shot with premium Ethiopian beans', price: 3.50, image: '☕', category: 'coffee' },
                { id: 2, name: 'Caramel Macchiato', description: 'Smooth espresso with steamed milk and caramel drizzle', price: 5.50, image: '🥛', category: 'coffee' },
                { id: 3, name: 'Vanilla Latte', description: 'Creamy latte with vanilla syrup and foam art', price: 4.75, image: '☕', category: 'coffee' },
                { id: 4, name: 'Iced Americano', description: 'Refreshing iced coffee with bold espresso flavor', price: 4.25, image: '🧊', category: 'coffee' }
            ],
            pastries: [
                { id: 5, name: 'Ethiopian Honey Croissant', description: 'Buttery croissant with local Ethiopian honey', price: 4.00, image: '🥐', category: 'pastries' },
                { id: 6, name: 'Blueberry Muffin', description: 'Moist muffin packed with fresh blueberries', price: 3.75, image: '🧁', category: 'pastries' },
                { id: 7, name: 'Chocolate Scone', description: 'Rich chocolate scone with Ethiopian coffee beans', price: 4.50, image: '🍪', category: 'pastries' },
                { id: 8, name: 'Cinnamon Roll', description: 'Warm cinnamon roll with cream cheese glaze', price: 5.25, image: '🌀', category: 'pastries' }
            ],
            sandwiches: [
                { id: 9, name: 'Zema Club Sandwich', description: 'Premium turkey with bacon, lettuce, and tomato', price: 8.50, image: '🥪', category: 'sandwiches' },
                { id: 10, name: 'Veggie Wrap', description: 'Fresh vegetables with hummus in a spinach wrap', price: 7.25, image: '🌯', category: 'sandwiches' },
                { id: 11, name: 'Grilled Panini', description: 'Pressed sandwich with mozzarella and basil', price: 9.00, image: '🥖', category: 'sandwiches' },
                { id: 12, name: 'Breakfast Bagel', description: 'Everything bagel with egg, cheese, and bacon', price: 6.75, image: '🥯', category: 'sandwiches' }
            ]
        };
    }
}

// Global app state instance
const appState = new AppState();

// ==================== UTILITY FUNCTIONS ====================
class Utils {
    static showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-24 right-6 z-50 px-6 py-4 rounded-2xl shadow-2xl text-white font-bold transform translate-x-full transition-all duration-500`;
        
        const colors = {
            'success': 'bg-green-500',
            'error': 'bg-red-500',
            'info': 'bg-blue-500'
        };
        
        notification.classList.add(colors[type]);
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);
        
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 500);
        }, 3000);
    }

    static showScreen(screenName) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        const targetScreen = document.getElementById(screenName);
        if (targetScreen) {
            targetScreen.classList.add('active');
        }
    }

    static getCategoryIcon(category) {
        const icons = {
            'coffee': '☕',
            'pastries': '🥐',
            'supplies': '📦',
            'dairy': '🥛'
        };
        return icons[category] || '📦';
    }
}

// ==================== CUSTOMER APP ====================
class CustomerApp {
    constructor() {
        this.state = appState.customer;
        this.menuData = appState.menuData;
    }

    init() {
        this.showScreen('welcome');
        this.loadMenu();
        this.initializeTables();
    }

    initializeTables() {
        this.state.tables = [];
        for (let i = 1; i <= 12; i++) {
            this.state.tables.push({
                number: i,
                status: Math.random() > 0.7 ? 'occupied' : 'available',
                capacity: i <= 4 ? 2 : i <= 8 ? 4 : 6
            });
        }
    }

    selectDiningOption(option) {
        this.state.diningOption = option;
        
        document.querySelectorAll('.dining-option-btn').forEach(btn => {
            btn.classList.remove('bg-green-100', 'border-green-400', 'scale-105');
        });
        
        event.target.closest('.dining-option-btn').classList.add('bg-green-100', 'border-green-400', 'scale-105');
        
        setTimeout(() => {
            this.showScreen('party-size');
        }, 500);
    }

    selectPartySize(size) {
        this.state.partySize = size;
        
        document.querySelectorAll('.party-btn').forEach(btn => {
            btn.classList.remove('bg-green-100', 'border-green-400', 'scale-105');
        });
        
        event.target.closest('.party-btn').classList.add('bg-green-100', 'border-green-400', 'scale-105');
        
        setTimeout(() => {
            if (this.state.diningOption === 'eat-in') {
                document.getElementById('partySizeDisplay').textContent = size;
                this.showScreen('table-selection');
                this.loadTableMap();
            } else if (this.state.diningOption === 'take-out') {
                this.showScreen('quick-pick');
                this.loadQuickPickItems();
            }
        }, 500);
    }

    loadTableMap() {
        const tableMap = document.getElementById('customerTableMap');
        if (!tableMap) return;
        
        tableMap.innerHTML = '';
        
        this.state.tables.forEach(table => {
            const isAvailable = table.status === 'available' && table.capacity >= this.state.partySize;
            const statusColors = {
                'available': isAvailable ? 'bg-green-100 border-green-300 text-green-800 cursor-pointer hover:bg-green-200' : 'bg-gray-100 border-gray-300 text-gray-500 cursor-not-allowed',
                'occupied': 'bg-red-100 border-red-300 text-red-800 cursor-not-allowed',
                'selected': 'bg-blue-100 border-blue-400 text-blue-800 cursor-pointer'
            };
            
            const displayStatus = this.state.selectedTable === table.number ? 'selected' : table.status;
            const tableCard = document.createElement('div');
            tableCard.className = `${statusColors[displayStatus]} border-2 rounded-2xl p-6 text-center card-hover transition-all`;
            
            tableCard.innerHTML = `
                <div class="text-3xl mb-2">🪑</div>
                <div class="font-bold text-lg">Table ${table.number}</div>
                <div class="text-sm">Seats ${table.capacity}</div>
                <div class="text-xs mt-1 capitalize">
                    ${this.state.selectedTable === table.number ? 'Selected' : 
                      !isAvailable && table.status === 'available' ? 'Too Small' : 
                      table.status}
                </div>
            `;
            
            if (isAvailable) {
                tableCard.onclick = () => this.selectTable(table.number);
            }
            
            tableMap.appendChild(tableCard);
        });
    }

    selectTable(tableNumber) {
        this.state.selectedTable = tableNumber;
        this.loadTableMap();
        
        const continueBtn = document.getElementById('continueToMenuBtn');
        if (continueBtn) {
            continueBtn.disabled = false;
            continueBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            continueBtn.classList.add('hover:scale-105');
        }
        
        Utils.showNotification(`Table ${tableNumber} selected!`, 'success');
    }

    loadQuickPickItems() {
        const grid = document.getElementById('quickPickGrid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        const quickPickItems = [
            { id: 1, name: 'Zema Signature Espresso', description: 'Rich, bold espresso shot with premium Ethiopian beans', price: 3.50, image: '☕', category: 'coffee', popular: true },
            { id: 2, name: 'Caramel Macchiato', description: 'Smooth espresso with steamed milk and caramel drizzle', price: 5.50, image: '🥛', category: 'coffee', popular: true },
            { id: 5, name: 'Ethiopian Honey Croissant', description: 'Buttery croissant with local Ethiopian honey', price: 4.00, image: '🥐', category: 'pastries', popular: true },
            { id: 9, name: 'Zema Club Sandwich', description: 'Premium turkey with bacon, lettuce, and tomato', price: 8.50, image: '🥪', category: 'sandwiches', popular: true }
        ];
        
        quickPickItems.forEach((item, index) => {
            const itemCard = document.createElement('div');
            itemCard.className = 'menu-item-enter bg-white rounded-3xl shadow-xl overflow-hidden card-hover relative';
            itemCard.style.animationDelay = `${index * 0.1}s`;
            
            itemCard.innerHTML = `
                <div class="absolute top-4 left-4 bg-gradient-to-r from-amber-400 to-orange-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                    ⭐ Popular
                </div>
                <div class="relative">
                    <div class="h-48 bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
                        <div class="text-8xl">${item.image}</div>
                    </div>
                    <div class="absolute top-4 right-4 bg-white rounded-full px-3 py-1 shadow-lg">
                        <span class="text-lg font-bold text-green-600">$${item.price.toFixed(2)}</span>
                    </div>
                </div>
                <div class="p-6">
                    <h3 class="text-xl font-bold text-gray-800 mb-2">${item.name}</h3>
                    <p class="text-gray-600 mb-4 leading-relaxed">${item.description}</p>
                    <button onclick="customerApp.addToCart(${item.id})" class="w-full order-ripple starbucks-gradient text-white py-3 rounded-2xl font-bold hover:shadow-lg transition-all">
                        Quick Add
                    </button>
                </div>
            `;
            
            grid.appendChild(itemCard);
        });
    }

    showCategory(category) {
        this.state.currentCategory = category;
        
        document.querySelectorAll('.category-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        
        const activeTab = document.querySelector(`[data-category="${category}"]`);
        if (activeTab) {
            activeTab.classList.add('active');
        }
        
        this.loadMenu();
    }

    loadMenu() {
        const grid = document.getElementById('menuGrid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        const items = this.menuData[this.state.currentCategory] || [];
        
        items.forEach((item, index) => {
            const itemCard = document.createElement('div');
            itemCard.className = 'menu-item-enter bg-white rounded-3xl shadow-xl overflow-hidden card-hover';
            itemCard.style.animationDelay = `${index * 0.1}s`;
            
            itemCard.innerHTML = `
                <div class="relative">
                    <div class="h-48 bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
                        <div class="text-8xl">${item.image}</div>
                    </div>
                    <div class="absolute top-4 right-4 bg-white rounded-full px-3 py-1 shadow-lg">
                        <span class="text-lg font-bold text-green-600">$${item.price.toFixed(2)}</span>
                    </div>
                </div>
                <div class="p-6">
                    <h3 class="text-xl font-bold text-gray-800 mb-2">${item.name}</h3>
                    <p class="text-gray-600 mb-4 leading-relaxed">${item.description}</p>
                    <button onclick="customerApp.addToCart(${item.id})" class="w-full order-ripple starbucks-gradient text-white py-3 rounded-2xl font-bold hover:shadow-lg transition-all">
                        Add to Order
                    </button>
                </div>
            `;
            
            grid.appendChild(itemCard);
        });
    }

    addToCart(itemId) {
        const allItems = [...this.menuData.coffee, ...this.menuData.pastries, ...this.menuData.sandwiches];
        const item = allItems.find(i => i.id === itemId);
        
        if (item) {
            const existingItem = this.state.cart.find(cartItem => cartItem.id === itemId);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                this.state.cart.push({ ...item, quantity: 1 });
            }
            
            this.updateCartDisplay();
            this.showOrderFloatingBtn();
            Utils.showNotification(`${item.name} added to cart!`, 'success');
        }
    }

    removeFromCart(itemId) {
        const itemIndex = this.state.cart.findIndex(item => item.id === itemId);
        if (itemIndex !== -1) {
            if (this.state.cart[itemIndex].quantity > 1) {
                this.state.cart[itemIndex].quantity -= 1;
            } else {
                this.state.cart.splice(itemIndex, 1);
            }
            this.updateCartDisplay();
        }
    }

    updateCartDisplay() {
        const orderItems = document.getElementById('orderItems');
        const orderTotal = document.getElementById('orderTotal');
        const orderBadge = document.getElementById('orderBadge');
        
        if (!orderItems || !orderTotal || !orderBadge) return;
        
        if (this.state.cart.length === 0) {
            orderItems.innerHTML = '<p class="text-gray-500 text-center py-8">No items added yet</p>';
            orderTotal.textContent = '$0.00';
            orderBadge.style.display = 'none';
        } else {
            orderItems.innerHTML = this.state.cart.map(item => `
                <div class="flex items-center justify-between bg-gray-50 rounded-2xl p-4 mb-3">
                    <div class="flex items-center space-x-3">
                        <div class="text-2xl">${item.image}</div>
                        <div>
                            <h4 class="font-bold text-gray-800">${item.name}</h4>
                            <p class="text-sm text-gray-600">$${item.price.toFixed(2)} each</p>
                        </div>
                    </div>
                    <div class="flex items-center space-x-2">
                        <button onclick="customerApp.removeFromCart(${item.id})" class="bg-red-500 hover:bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center transition-all">-</button>
                        <span class="font-bold text-lg min-w-[30px] text-center">${item.quantity}</span>
                        <button onclick="customerApp.addToCart(${item.id})" class="bg-green-500 hover:bg-green-600 text-white w-8 h-8 rounded-full flex items-center justify-center transition-all">+</button>
                    </div>
                </div>
            `).join('');
            
            const total = this.state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            orderTotal.textContent = `$${total.toFixed(2)}`;
            
            const totalItems = this.state.cart.reduce((sum, item) => sum + item.quantity, 0);
            orderBadge.textContent = totalItems;
            orderBadge.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    }

    toggleOrderSummary() {
        const summary = document.getElementById('orderSummary');
        if (summary) {
            summary.classList.toggle('show');
        }
    }

    showOrderFloatingBtn() {
        const btn = document.getElementById('orderFloatingBtn');
        if (btn) {
            btn.style.display = 'flex';
        }
    }

    selectPickupOption(option) {
        this.state.pickupOption = option;
        
        document.querySelectorAll('.pickup-option-btn').forEach(btn => {
            btn.classList.remove('bg-green-100', 'border-green-400', 'scale-105');
        });
        
        event.target.closest('.pickup-option-btn').classList.add('bg-green-100', 'border-green-400', 'scale-105');
        
        if (option === 'asap') {
            this.state.selectedPickupTime = new Date(Date.now() + 15 * 60000);
            const timeSlots = document.getElementById('timeSlots');
            if (timeSlots) timeSlots.classList.add('hidden');
            this.enableCheckoutButton();
        } else if (option === 'scheduled') {
            const timeSlots = document.getElementById('timeSlots');
            if (timeSlots) timeSlots.classList.remove('hidden');
            this.state.selectedPickupTime = null;
            this.disableCheckoutButton();
        }
    }

    generateTimeSlots() {
        const grid = document.getElementById('timeSlotsGrid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        const now = new Date();
        const slots = [];
        
        for (let i = 1; i <= 8; i++) {
            const slotTime = new Date(now.getTime() + (i * 30 * 60000));
            slots.push(slotTime);
        }
        
        slots.forEach(slot => {
            const timeButton = document.createElement('button');
            timeButton.className = 'time-slot-btn bg-white hover:bg-blue-50 border-2 border-gray-200 hover:border-blue-300 rounded-xl p-3 text-sm font-medium transition-all';
            timeButton.textContent = slot.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            timeButton.onclick = () => this.selectTimeSlot(slot, timeButton);
            
            grid.appendChild(timeButton);
        });
    }

    selectTimeSlot(time, buttonElement) {
        this.state.selectedPickupTime = time;
        
        document.querySelectorAll('.time-slot-btn').forEach(btn => {
            btn.classList.remove('bg-blue-100', 'border-blue-400', 'text-blue-800');
            btn.classList.add('bg-white', 'border-gray-200');
        });
        
        buttonElement.classList.add('bg-blue-100', 'border-blue-400', 'text-blue-800');
        buttonElement.classList.remove('bg-white', 'border-gray-200');
        
        this.enableCheckoutButton();
    }

    enableCheckoutButton() {
        const btn = document.getElementById('continueToCheckoutBtn');
        if (btn) {
            btn.disabled = false;
            btn.classList.remove('opacity-50', 'cursor-not-allowed');
            btn.classList.add('hover:scale-105');
        }
    }

    disableCheckoutButton() {
        const btn = document.getElementById('continueToCheckoutBtn');
        if (btn) {
            btn.disabled = true;
            btn.classList.add('opacity-50', 'cursor-not-allowed');
            btn.classList.remove('hover:scale-105');
        }
    }

    proceedToMenu() {
        if (this.state.selectedTable) {
            this.showScreen('menu');
        }
    }

    proceedToPickupTime() {
        this.showScreen('pickup-time');
        this.generateTimeSlots();
    }

    goBackFromPickupTime() {
        if (this.state.cart.length > 0) {
            this.showScreen('menu');
        } else {
            this.showScreen('quick-pick');
        }
    }

    proceedToCheckout() {
        if (this.state.cart.length === 0) {
            Utils.showNotification('Please add items to your cart first', 'error');
            return;
        }
        
        if (this.state.diningOption === 'take-out' && !this.state.selectedPickupTime) {
            Utils.showNotification('Please select a pickup time', 'error');
            return;
        }
        
        this.displayCheckoutDetails();
        this.clearCartAndShowSuccess();
    }

    displayCheckoutDetails() {
        const checkoutDetails = document.getElementById('checkoutOrderDetails');
        if (!checkoutDetails) return;
        
        const total = this.state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        let orderDetailsHTML = `
            <div class="space-y-3">
                <div class="flex justify-between items-center border-b pb-2">
                    <span class="font-semibold">Order #${Date.now()}</span>
                    <span class="text-sm text-gray-600">${new Date().toLocaleTimeString()}</span>
                </div>
                <div class="flex justify-between items-center">
                    <span>Order Type:</span>
                    <span class="font-semibold capitalize">${this.state.diningOption.replace('-', ' ')}</span>
                </div>
                <div class="flex justify-between items-center">
                    <span>Party Size:</span>
                    <span class="font-semibold">${this.state.partySize} ${this.state.partySize === 1 ? 'person' : 'people'}</span>
                </div>
        `;
        
        if (this.state.diningOption === 'eat-in' && this.state.selectedTable) {
            orderDetailsHTML += `
                <div class="flex justify-between items-center">
                    <span>Table:</span>
                    <span class="font-semibold">Table ${this.state.selectedTable}</span>
                </div>
            `;
        }
        
        orderDetailsHTML += `
                ${this.state.cart.map(item => `
                    <div class="flex justify-between items-center">
                        <span>${item.quantity}x ${item.name}</span>
                        <span class="font-semibold">$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                `).join('')}
                <div class="border-t pt-2 flex justify-between items-center font-bold text-lg">
                    <span>Total:</span>
                    <span class="text-green-600">$${total.toFixed(2)}</span>
                </div>
            </div>
        `;
        
        checkoutDetails.innerHTML = orderDetailsHTML;
        
        this.updateCheckoutScreen();
    }

    updateCheckoutScreen() {
        if (this.state.diningOption === 'take-out' && this.state.selectedPickupTime) {
            const checkoutTitle = document.getElementById('checkoutTitle');
            const checkoutSubtitle = document.getElementById('checkoutSubtitle');
            const pickupDisplay = document.getElementById('pickupTimeDisplay');
            const pickupTimeElement = document.getElementById('selectedPickupTime');
            const pickupMessageElement = document.getElementById('pickupMessage');
            
            if (checkoutTitle) checkoutTitle.textContent = 'Order Placed Successfully! 🎉';
            if (checkoutSubtitle) checkoutSubtitle.textContent = 'Your takeout order is being prepared';
            
            if (pickupDisplay) pickupDisplay.classList.remove('hidden');
            if (pickupTimeElement) pickupTimeElement.textContent = this.state.selectedPickupTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            if (pickupMessageElement) {
                if (this.state.pickupOption === 'asap') {
                    pickupMessageElement.textContent = 'Your order will be ready in 10-15 minutes ☕✨';
                } else {
                    pickupMessageElement.textContent = 'We\'ll have your order ready at the scheduled time ⏰✨';
                }
            }
        } else {
            const checkoutTitle = document.getElementById('checkoutTitle');
            const checkoutSubtitle = document.getElementById('checkoutSubtitle');
            const pickupDisplay = document.getElementById('pickupTimeDisplay');
            
            if (checkoutTitle) checkoutTitle.textContent = 'Order Placed Successfully! 🎉';
            if (checkoutSubtitle) checkoutSubtitle.textContent = 'Your delicious order is being prepared with care';
            if (pickupDisplay) pickupDisplay.classList.add('hidden');
        }
    }

    clearCartAndShowSuccess() {
        this.state.cart = [];
        this.updateCartDisplay();
        
        const orderSummary = document.getElementById('orderSummary');
        if (orderSummary && orderSummary.classList.contains('show')) {
            this.toggleOrderSummary();
        }
        
        this.showScreen('checkout');
        Utils.showNotification('Order placed successfully! 🎉', 'success');
    }

    resetToWelcome() {
        // Reset all state
        this.state.partySize = 1;
        this.state.diningOption = null;
        this.state.selectedTable = null;
        this.state.pickupOption = null;
        this.state.selectedPickupTime = null;
        this.state.cart = [];
        
        // Reset UI
        this.updateCartDisplay();
        const floatingBtn = document.getElementById('orderFloatingBtn');
        if (floatingBtn) floatingBtn.style.display = 'none';
        
        // Clear selections
        document.querySelectorAll('.dining-option-btn, .party-btn, .pickup-option-btn, .time-slot-btn').forEach(btn => {
            btn.classList.remove('bg-green-100', 'border-green-400', 'scale-105', 'bg-blue-100', 'border-blue-400', 'text-blue-800');
        });
        
        // Hide order summary
        const orderSummary = document.getElementById('orderSummary');
        if (orderSummary && orderSummary.classList.contains('show')) {
            this.toggleOrderSummary();
        }
        
        this.showScreen('welcome');
    }

    showScreen(screenName) {
        Utils.showScreen(screenName);
    }
}

// ==================== OWNER APP ====================
class OwnerApp {
    constructor() {
        this.state = appState.owner;
        this.menuData = appState.menuData;
    }

    init() {
        this.initializeTables();
        this.generateSampleOrders();
        this.initializeInventory();
        this.showScreen('dashboard');
        this.updateStats();
    }

    initializeTables() {
        this.state.tables = [];
        for (let i = 1; i <= 12; i++) {
            this.state.tables.push({
                number: i,
                status: Math.random() > 0.7 ? 'occupied' : 'available',
                partySize: Math.random() > 0.7 ? Math.floor(Math.random() * 4) + 1 : 0,
                orderId: null
            });
        }
    }

    generateSampleOrders() {
        const sampleItems = [
            { name: 'Zema Signature Espresso', price: 3.50, image: '☕' },
            { name: 'Caramel Macchiato', price: 5.50, image: '🥛' },
            { name: 'Ethiopian Honey Croissant', price: 4.00, image: '🥐' }
        ];
        
        this.state.orders = [];
        for (let i = 0; i < 8; i++) {
            const randomItems = sampleItems.slice(0, Math.floor(Math.random() * 3) + 1);
            const total = randomItems.reduce((sum, item) => sum + item.price, 0);
            
            this.state.orders.push({
                id: 1000 + i,
                items: randomItems,
                total: total,
                status: ['pending', 'preparing', 'ready', 'completed'][Math.floor(Math.random() * 4)],
                timestamp: new Date(Date.now() - Math.random() * 3600000),
                partySize: Math.floor(Math.random() * 4) + 1,
                tableNumber: Math.floor(Math.random() * 12) + 1
            });
        }
    }

    initializeInventory() {
        this.state.inventoryItems = [
            { id: 1, name: 'Ethiopian Coffee Beans', category: 'coffee', stock: 25, unit: 'lbs', lowStockAlert: 10, cost: 12.50, image: '☕' },
            { id: 2, name: 'Colombian Coffee Beans', category: 'coffee', stock: 18, unit: 'lbs', lowStockAlert: 10, cost: 14.00, image: '☕' },
            { id: 3, name: 'Whole Milk', category: 'dairy', stock: 8, unit: 'gallons', lowStockAlert: 5, cost: 3.50, image: '🥛' },
            { id: 4, name: 'Almond Milk', category: 'dairy', stock: 6, unit: 'gallons', lowStockAlert: 3, cost: 4.25, image: '🥛' },
            { id: 5, name: 'Croissant Dough', category: 'pastries', stock: 50, unit: 'pieces', lowStockAlert: 20, cost: 0.75, image: '🥐' },
            { id: 6, name: 'Flour', category: 'pastries', stock: 15, unit: 'lbs', lowStockAlert: 5, cost: 2.50, image: '🌾' },
            { id: 7, name: 'Paper Cups (16oz)', category: 'supplies', stock: 200, unit: 'pieces', lowStockAlert: 50, cost: 0.15, image: '🥤' },
            { id: 8, name: 'Coffee Filters', category: 'supplies', stock: 100, unit: 'pieces', lowStockAlert: 25, cost: 0.05, image: '📄' },
            { id: 9, name: 'Sugar', category: 'supplies', stock: 12, unit: 'lbs', lowStockAlert: 5, cost: 1.25, image: '🍯' },
            { id: 10, name: 'Vanilla Syrup', category: 'supplies', stock: 4, unit: 'bottles', lowStockAlert: 2, cost: 8.50, image: '🍯' }
        ];
    }

    showScreen(screenName) {
        document.querySelectorAll('.owner-screen').forEach(screen => {
            screen.classList.remove('active');
            screen.style.display = 'none';
        });
        
        const targetScreen = document.getElementById(screenName);
        if (targetScreen) {
            targetScreen.classList.add('active');
            targetScreen.style.display = 'block';
        }
        
        this.state.currentScreen = screenName;
        
        // Update nav buttons
        document.querySelectorAll('.owner-nav-btn').forEach(btn => {
            btn.classList.remove('bg-white', 'text-gray-800', 'shadow-lg');
            btn.classList.add('text-gray-600');
        });
        
        const activeBtn = document.querySelector(`[data-screen="${screenName}"]`);
        if (activeBtn) {
            activeBtn.classList.add('bg-white', 'text-gray-800', 'shadow-lg');
            activeBtn.classList.remove('text-gray-600');
        }
        
        // Load screen-specific data
        if (screenName === 'orders') this.loadOrders();
        if (screenName === 'menu-management') this.loadMenu();
        if (screenName === 'inventory') this.loadInventory();
        if (screenName === 'dashboard') this.updateDashboard();
    }

    updateStats() {
        const todayRevenue = this.state.orders.reduce((sum, order) => sum + order.total, 0);
        const todayOrderCount = this.state.orders.length;
        const activeTables = this.state.tables.filter(t => t.status === 'occupied').length;
        const avgTime = this.state.orders.length > 0 ? Math.floor(Math.random() * 15) + 5 : 0;
        
        const revenueEl = document.getElementById('ownerTodayRevenue');
        const ordersEl = document.getElementById('ownerTodayOrders');
        const tablesEl = document.getElementById('ownerActiveTables');
        const timeEl = document.getElementById('ownerAvgOrderTime');
        
        if (revenueEl) revenueEl.textContent = `$${todayRevenue.toFixed(2)}`;
        if (ordersEl) ordersEl.textContent = todayOrderCount;
        if (tablesEl) tablesEl.textContent = activeTables;
        if (timeEl) timeEl.textContent = `${avgTime}m`;
    }

    updateDashboard() {
        this.updateStats();
        this.loadTableMap();
    }

    loadTableMap() {
        const tableMap = document.getElementById('ownerTableMap');
        if (!tableMap) return;
        
        tableMap.innerHTML = '';
        
        this.state.tables.forEach(table => {
            const statusColors = {
                'available': 'bg-green-100 border-green-300 text-green-800',
                'occupied': 'bg-red-100 border-red-300 text-red-800',
                'reserved': 'bg-yellow-100 border-yellow-300 text-yellow-800'
            };
            
            const tableCard = document.createElement('div');
            tableCard.className = `${statusColors[table.status]} border-2 rounded-2xl p-6 text-center card-hover cursor-pointer`;
            
            tableCard.innerHTML = `
                <div class="text-3xl mb-2">🪑</div>
                <div class="font-bold text-lg">Table ${table.number}</div>
                <div class="text-sm capitalize">${table.status}</div>
                ${table.partySize > 0 ? `<div class="text-xs mt-1">${table.partySize} guests</div>` : ''}
            `;
            
            tableCard.onclick = () => this.toggleTableStatus(table.number);
            tableMap.appendChild(tableCard);
        });
    }

    toggleTableStatus(tableNumber) {
        const table = this.state.tables.find(t => t.number === tableNumber);
        if (table) {
            const statuses = ['available', 'occupied', 'reserved'];
            const currentIndex = statuses.indexOf(table.status);
            table.status = statuses[(currentIndex + 1) % statuses.length];
            
            if (table.status === 'occupied') {
                table.partySize = Math.floor(Math.random() * 4) + 1;
            } else {
                table.partySize = 0;
            }
            
            this.loadTableMap();
            this.updateStats();
        }
    }

    loadOrders() {
        const grid = document.getElementById('ownerOrdersGrid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        this.state.orders.forEach((order, index) => {
            const statusColors = {
                'pending': 'bg-yellow-100 text-yellow-800 border-yellow-300',
                'preparing': 'bg-blue-100 text-blue-800 border-blue-300',
                'ready': 'bg-green-100 text-green-800 border-green-300',
                'completed': 'bg-gray-100 text-gray-800 border-gray-300'
            };
            
            const orderCard = document.createElement('div');
            orderCard.className = 'bg-white rounded-3xl shadow-xl p-6 card-hover fade-in-up';
            orderCard.style.animationDelay = `${index * 0.1}s`;
            
            orderCard.innerHTML = `
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-xl font-bold text-gray-800">Order #${order.id}</h3>
                    <span class="px-3 py-1 rounded-full text-sm font-bold border-2 ${statusColors[order.status]}">
                        ${order.status.toUpperCase()}
                    </span>
                </div>
                
                <div class="mb-4">
                    <p class="text-gray-600 mb-2">Table ${order.tableNumber} • ${order.partySize} guests</p>
                    <p class="text-sm text-gray-500">${order.timestamp.toLocaleTimeString()}</p>
                </div>
                
                <div class="mb-4">
                    <h4 class="font-bold text-gray-800 mb-2">Items:</h4>
                    <div class="space-y-1">
                        ${order.items.map(item => `
                            <div class="flex justify-between text-sm">
                                <span>${item.image} ${item.name}</span>
                                <span>$${item.price.toFixed(2)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="flex justify-between items-center mb-4">
                    <span class="font-bold text-lg">Total: $${order.total.toFixed(2)}</span>
                </div>
                
                <div class="flex space-x-2">
                    ${this.getOrderActionButtons(order)}
                </div>
            `;
            
            grid.appendChild(orderCard);
        });
        
        this.updateOrderCounters();
    }

    getOrderActionButtons(order) {
        switch (order.status) {
            case 'pending':
                return `<button onclick="ownerApp.updateOrderStatus(${order.id}, 'preparing')" class="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-xl font-bold transition-all">Start Preparing</button>`;
            case 'preparing':
                return `<button onclick="ownerApp.updateOrderStatus(${order.id}, 'ready')" class="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-xl font-bold transition-all">Mark Ready</button>`;
            case 'ready':
                return `<button onclick="ownerApp.updateOrderStatus(${order.id}, 'completed')" class="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 rounded-xl font-bold transition-all">Complete Order</button>`;
            default:
                return '';
        }
    }

    updateOrderStatus(orderId, newStatus) {
        const order = this.state.orders.find(o => o.id === orderId);
        if (order) {
            order.status = newStatus;
            this.loadOrders();
            this.updateDashboard();
            Utils.showNotification(`Order #${orderId} updated to ${newStatus}`, 'success');
        }
    }

    updateOrderCounters() {
        const activeCount = this.state.orders.filter(o => o.status !== 'completed').length;
        const completedCount = this.state.orders.filter(o => o.status === 'completed').length;
        
        const activeEl = document.getElementById('ownerActiveOrderCount');
        const completedEl = document.getElementById('ownerCompletedOrderCount');
        
        if (activeEl) activeEl.textContent = activeCount;
        if (completedEl) completedEl.textContent = completedCount;
    }

    loadMenu() {
        const grid = document.getElementById('ownerMenuGrid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        Object.keys(this.menuData).forEach(category => {
            const categoryCard = document.createElement('div');
            categoryCard.className = 'bg-white rounded-3xl shadow-xl p-6 card-hover';
            
            const items = this.menuData[category];
            const categoryName = category.charAt(0).toUpperCase() + category.slice(1);
            
            categoryCard.innerHTML = `
                <h3 class="text-2xl font-bold text-gray-800 mb-6 text-center">${categoryName}</h3>
                <div class="space-y-4">
                    ${items.map(item => `
                        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                            <div class="flex items-center space-x-3">
                                <span class="text-2xl">${item.image}</span>
                                <div>
                                    <h4 class="font-bold text-gray-800">${item.name}</h4>
                                    <p class="text-sm text-gray-600">$${item.price.toFixed(2)}</p>
                                </div>
                            </div>
                            <button onclick="ownerApp.editMenuItem(${item.id})" class="text-blue-500 hover:text-blue-700 font-semibold">
                                Edit
                            </button>
                        </div>
                    `).join('')}
                </div>
            `;
            
            grid.appendChild(categoryCard);
        });
    }

    loadInventory() {
        this.updateInventoryStats();
        this.displayInventoryItems();
    }

    updateInventoryStats() {
        const totalItems = this.state.inventoryItems.length;
        const lowStockItems = this.state.inventoryItems.filter(item => item.stock <= item.lowStockAlert && item.stock > 0).length;
        const outOfStockItems = this.state.inventoryItems.filter(item => item.stock === 0).length;
        const totalValue = this.state.inventoryItems.reduce((sum, item) => sum + (item.stock * item.cost), 0);
        
        const totalEl = document.getElementById('totalInventoryItems');
        const lowStockEl = document.getElementById('lowStockItems');
        const outOfStockEl = document.getElementById('outOfStockItems');
        const valueEl = document.getElementById('totalInventoryValue');
        
        if (totalEl) totalEl.textContent = totalItems;
        if (lowStockEl) lowStockEl.textContent = lowStockItems;
        if (outOfStockEl) outOfStockEl.textContent = outOfStockItems;
        if (valueEl) valueEl.textContent = `$${totalValue.toFixed(2)}`;
    }

    displayInventoryItems() {
        const grid = document.getElementById('inventoryGrid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        let filteredItems = this.state.inventoryItems;
        
        if (this.state.currentInventoryFilter !== 'all') {
            if (this.state.currentInventoryFilter === 'low-stock') {
                filteredItems = this.state.inventoryItems.filter(item => item.stock <= item.lowStockAlert);
            } else {
                filteredItems = this.state.inventoryItems.filter(item => item.category === this.state.currentInventoryFilter);
            }
        }
        
        filteredItems.forEach((item, index) => {
            const isLowStock = item.stock <= item.lowStockAlert && item.stock > 0;
            const isOutOfStock = item.stock === 0;
            
            const statusColor = isOutOfStock ? 'bg-red-100 border-red-300' : 
                              isLowStock ? 'bg-yellow-100 border-yellow-300' : 
                              'bg-green-100 border-green-300';
            
            const statusText = isOutOfStock ? 'Out of Stock' : 
                             isLowStock ? 'Low Stock' : 
                             'In Stock';
            
            const itemCard = document.createElement('div');
            itemCard.className = 'bg-white rounded-3xl shadow-xl p-6 card-hover fade-in-up';
            itemCard.style.animationDelay = `${index * 0.1}s`;
            
            itemCard.innerHTML = `
                <div class="flex items-center justify-between mb-4">
                    <div class="text-3xl">${item.image}</div>
                    <span class="px-3 py-1 rounded-full text-sm font-bold border-2 ${statusColor}">
                        ${statusText}
                    </span>
                </div>
                
                <h3 class="text-xl font-bold text-gray-800 mb-2">${item.name}</h3>
                <p class="text-gray-600 mb-4 capitalize">${item.category.replace('-', ' ')}</p>
                
                <div class="space-y-2 mb-4">
                    <div class="flex justify-between">
                        <span class="text-gray-600">Current Stock:</span>
                        <span class="font-bold ${isOutOfStock ? 'text-red-600' : isLowStock ? 'text-yellow-600' : 'text-green-600'}">
                            ${item.stock} ${item.unit}
                        </span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Low Stock Alert:</span>
                        <span class="font-bold">${item.lowStockAlert} ${item.unit}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Cost per Unit:</span>
                        <span class="font-bold text-green-600">$${item.cost.toFixed(2)}</span>
                    </div>
                    <div class="flex justify-between border-t pt-2">
                        <span class="text-gray-600">Total Value:</span>
                        <span class="font-bold text-green-600">$${(item.stock * item.cost).toFixed(2)}</span>
                    </div>
                </div>
                
                <div class="flex space-x-2">
                    <button onclick="ownerApp.adjustInventoryStock(${item.id}, -1)" class="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-xl font-bold transition-all">
                        - Remove
                    </button>
                    <button onclick="ownerApp.adjustInventoryStock(${item.id}, 1)" class="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-xl font-bold transition-all">
                        + Add
                    </button>
                    <button onclick="ownerApp.editInventoryItem(${item.id})" class="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-xl font-bold transition-all">
                        Edit
                    </button>
                </div>
            `;
            
            grid.appendChild(itemCard);
        });
    }

    filterInventory(filter) {
        this.state.currentInventoryFilter = filter;
        
        document.querySelectorAll('.inventory-filter-btn').forEach(btn => {
            btn.classList.remove('active', 'bg-green-100', 'border-green-400', 'text-green-800');
            btn.classList.add('bg-white', 'border-gray-200', 'text-gray-700');
        });
        
        event.target.classList.add('active', 'bg-green-100', 'border-green-400', 'text-green-800');
        event.target.classList.remove('bg-white', 'border-gray-200', 'text-gray-700');
        
        this.displayInventoryItems();
    }

    adjustInventoryStock(itemId, change) {
        const item = this.state.inventoryItems.find(i => i.id === itemId);
        if (item) {
            const newStock = Math.max(0, item.stock + change);
            item.stock = newStock;
            this.displayInventoryItems();
            this.updateInventoryStats();
            Utils.showNotification(`${item.name} stock updated to ${newStock} ${item.unit}`, 'success');
        }
    }

    editMenuItem(itemId) {
        const allItems = [...this.menuData.coffee, ...this.menuData.pastries, ...this.menuData.sandwiches];
        const item = allItems.find(i => i.id === itemId);
        
        if (item) {
            this.state.currentEditingItem = item;
            document.getElementById('menuModalTitle').textContent = 'Edit Menu Item';
            document.getElementById('saveButtonText').textContent = 'Update Item';
            
            document.getElementById('itemName').value = item.name;
            document.getElementById('itemPrice').value = item.price;
            document.getElementById('itemCategory').value = item.category;
            document.getElementById('itemImage').value = item.image;
            document.getElementById('itemDescription').value = item.description;
            
            this.showModal('menuItemModal');
        }
    }

    editInventoryItem(itemId) {
        const item = this.state.inventoryItems.find(i => i.id === itemId);
        
        if (item) {
            this.state.currentEditingInventory = item;
            document.getElementById('inventoryModalTitle').textContent = 'Edit Inventory Item';
            document.getElementById('invSaveButtonText').textContent = 'Update Item';
            
            document.getElementById('invItemName').value = item.name;
            document.getElementById('invItemCategory').value = item.category;
            document.getElementById('invItemStock').value = item.stock;
            document.getElementById('invItemUnit').value = item.unit;
            document.getElementById('invItemLowStock').value = item.lowStockAlert;
            document.getElementById('invItemCost').value = item.cost;
            
            this.showModal('inventoryItemModal');
        }
    }

    openAddItemModal() {
        this.state.currentEditingItem = null;
        document.getElementById('menuModalTitle').textContent = 'Add New Menu Item';
        document.getElementById('saveButtonText').textContent = 'Add Item';
        document.getElementById('menuItemForm').reset();
        this.showModal('menuItemModal');
    }

    openAddInventoryModal() {
        this.state.currentEditingInventory = null;
        document.getElementById('inventoryModalTitle').textContent = 'Add Inventory Item';
        document.getElementById('invSaveButtonText').textContent = 'Add Item';
        document.getElementById('inventoryItemForm').reset();
        this.showModal('inventoryItemModal');
    }

    showModal(modalId) {
        document.getElementById('modalOverlay').classList.remove('hidden');
        document.querySelectorAll('#modalOverlay > div').forEach(modal => {
            modal.classList.add('hidden');
        });
        document.getElementById(modalId).classList.remove('hidden');
    }

    closeModal() {
        document.getElementById('modalOverlay').classList.add('hidden');
        this.state.currentEditingItem = null;
        this.state.currentEditingInventory = null;
    }

    saveMenuItem(event) {
        event.preventDefault();
        
        const name = document.getElementById('itemName').value;
        const price = parseFloat(document.getElementById('itemPrice').value);
        const category = document.getElementById('itemCategory').value;
        const image = document.getElementById('itemImage').value;
        const description = document.getElementById('itemDescription').value;
        
        if (this.state.currentEditingItem) {
            // Update existing item
            this.state.currentEditingItem.name = name;
            this.state.currentEditingItem.price = price;
            this.state.currentEditingItem.description = description;
            this.state.currentEditingItem.image = image;
            
            // If category changed, move item to new category
            if (this.state.currentEditingItem.category !== category) {
                const oldCategory = this.state.currentEditingItem.category;
                const itemIndex = this.menuData[oldCategory].findIndex(i => i.id === this.state.currentEditingItem.id);
                if (itemIndex !== -1) {
                    this.menuData[oldCategory].splice(itemIndex, 1);
                    this.state.currentEditingItem.category = category;
                    this.menuData[category].push(this.state.currentEditingItem);
                }
            }
            
            Utils.showNotification('Menu item updated successfully!', 'success');
        } else {
            // Add new item
            const newId = Math.max(...Object.values(this.menuData).flat().map(i => i.id)) + 1;
            const newItem = {
                id: newId,
                name: name,
                price: price,
                category: category,
                image: image,
                description: description
            };
            
            this.menuData[category].push(newItem);
            Utils.showNotification('New menu item added successfully!', 'success');
        }
        
        this.closeModal();
        if (this.state.currentScreen === 'menu-management') {
            this.loadMenu();
        }
        customerApp.loadMenu(); // Update customer menu as well
    }

    saveInventoryItem(event) {
        event.preventDefault();
        
        const name = document.getElementById('invItemName').value;
        const category = document.getElementById('invItemCategory').value;
        const stock = parseInt(document.getElementById('invItemStock').value);
        const unit = document.getElementById('invItemUnit').value;
        const lowStockAlert = parseInt(document.getElementById('invItemLowStock').value);
        const cost = parseFloat(document.getElementById('invItemCost').value);
        
        if (this.state.currentEditingInventory) {
            // Update existing item
            this.state.currentEditingInventory.name = name;
            this.state.currentEditingInventory.category = category;
            this.state.currentEditingInventory.stock = stock;
            this.state.currentEditingInventory.unit = unit;
            this.state.currentEditingInventory.lowStockAlert = lowStockAlert;
            this.state.currentEditingInventory.cost = cost;
            
            Utils.showNotification('Inventory item updated successfully!', 'success');
        } else {
            // Add new item
            const newId = Math.max(...this.state.inventoryItems.map(i => i.id)) + 1;
            const newItem = {
                id: newId,
                name: name,
                category: category,
                stock: stock,
                unit: unit,
                lowStockAlert: lowStockAlert,
                cost: cost,
                image: Utils.getCategoryIcon(category)
            };
            
            this.state.inventoryItems.push(newItem);
            Utils.showNotification('New inventory item added successfully!', 'success');
        }
        
        this.closeModal();
        if (this.state.currentScreen === 'inventory') {
            this.loadInventory();
        }
    }

    generateInventoryReport() {
        const lowStockItems = this.state.inventoryItems.filter(item => item.stock <= item.lowStockAlert);
        const outOfStockItems = this.state.inventoryItems.filter(item => item.stock === 0);
        const totalValue = this.state.inventoryItems.reduce((sum, item) => sum + (item.stock * item.cost), 0);
        
        let reportMessage = `📊 Inventory Report\n\n`;
        reportMessage += `Total Items: ${this.state.inventoryItems.length}\n`;
        reportMessage += `Total Value: $${totalValue.toFixed(2)}\n`;
        reportMessage += `Low Stock Items: ${lowStockItems.length}\n`;
        reportMessage += `Out of Stock Items: ${outOfStockItems.length}\n\n`;
        
        if (lowStockItems.length > 0) {
            reportMessage += `⚠️ Items needing restock:\n`;
            lowStockItems.forEach(item => {
                reportMessage += `• ${item.name}: ${item.stock} ${item.unit} (Alert: ${item.lowStockAlert})\n`;
            });
        }
        
        Utils.showNotification('Inventory report generated! Check console for details.', 'success');
        console.log(reportMessage);
    }
}

// ==================== APP CONTROLLER ====================
class AppController {
    constructor() {
        this.customerApp = new CustomerApp();
        this.ownerApp = new OwnerApp();
    }

    init() {
        this.customerApp.init();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Modal close events
        document.addEventListener('click', (e) => {
            if (e.target.id === 'modalOverlay') {
                this.ownerApp.closeModal();
            }
        });

        // Form submissions
        const menuForm = document.getElementById('menuItemForm');
        if (menuForm) {
            menuForm.addEventListener('submit', (e) => this.ownerApp.saveMenuItem(e));
        }

        const inventoryForm = document.getElementById('inventoryItemForm');
        if (inventoryForm) {
            inventoryForm.addEventListener('submit', (e) => this.ownerApp.saveInventoryItem(e));
        }
    }

    switchToOwnerApp() {
        document.getElementById('customerApp').style.display = 'none';
        document.getElementById('ownerApp').style.display = 'block';
        this.ownerApp.init();
    }

    switchToCustomerApp() {
        document.getElementById('ownerApp').style.display = 'none';
        document.getElementById('customerApp').style.display = 'block';
    }
}

// ==================== GLOBAL FUNCTIONS (for HTML onclick handlers) ====================
let customerApp, ownerApp, appController;

// Customer App Functions
function selectDiningOption(option) { customerApp.selectDiningOption(option); }
function selectPartySize(size) { customerApp.selectPartySize(size); }
function selectCustomerTable(tableNumber) { customerApp.selectTable(tableNumber); }
function proceedToMenu() { customerApp.proceedToMenu(); }
function proceedToPickupTime() { customerApp.proceedToPickupTime(); }
function selectPickupOption(option) { customerApp.selectPickupOption(option); }
function selectTimeSlot(time, buttonElement) { customerApp.selectTimeSlot(time, buttonElement); }
function goBackFromPickupTime() { customerApp.goBackFromPickupTime(); }
function proceedToCheckout() { customerApp.proceedToCheckout(); }
function showCategory(category) { customerApp.showCategory(category); }
function addToCart(itemId) { customerApp.addToCart(itemId); }
function removeFromCart(itemId) { customerApp.removeFromCart(itemId); }
function toggleOrderSummary() { customerApp.toggleOrderSummary(); }
function resetToWelcome() { customerApp.resetToWelcome(); }
function showScreen(screenName) { customerApp.showScreen(screenName); }

// Owner App Functions
function showOwnerScreen(screenName) { ownerApp.showScreen(screenName); }
function updateOwnerOrderStatus(orderId, newStatus) { ownerApp.updateOrderStatus(orderId, newStatus); }
function filterOwnerOrders(status) { ownerApp.filterOrders(status); }
function editMenuItem(itemId) { ownerApp.editMenuItem(itemId); }
function openAddItemModal() { ownerApp.openAddItemModal(); }
function editInventoryItem(itemId) { ownerApp.editInventoryItem(itemId); }
function openAddInventoryModal() { ownerApp.openAddInventoryModal(); }
function filterInventory(filter) { ownerApp.filterInventory(filter); }
function adjustInventoryStock(itemId, change) { ownerApp.adjustInventoryStock(itemId, change); }
function generateInventoryReport() { ownerApp.generateInventoryReport(); }
function closeModal() { ownerApp.closeModal(); }
function saveMenuItem(event) { ownerApp.saveMenuItem(event); }
function saveInventoryItem(event) { ownerApp.saveInventoryItem(event); }

// App Switching Functions
function switchToOwnerApp() { appController.switchToOwnerApp(); }
function switchToCustomerApp() { appController.switchToCustomerApp(); }

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    appController = new AppController();
    customerApp = appController.customerApp;
    ownerApp = appController.ownerApp;
    appController.init();
});

SpeedInsights();