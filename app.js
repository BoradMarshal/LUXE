var app = angular.module('ecommerceApp', ['ngRoute']);

// Routing configuration
app.config(['$routeProvider', function($routeProvider) {
    $routeProvider
        .when('/home', {
            templateUrl: 'pages/home.html',
            controller: 'HomeController'
        })
        .when('/login', {
            templateUrl: 'pages/login.html',
            controller: 'LoginController'
        })
        .when('/register', {
            templateUrl: 'pages/register.html',
            controller: 'RegisterController'
        })
        .when('/cart', {
            templateUrl: 'pages/cart.html',
            controller: 'CartController'
        })
        .when('/checkout', {
            templateUrl: 'pages/checkout.html',
            controller: 'CheckoutController'
        })
        .when('/profile', {
            templateUrl: 'pages/profile.html',
            controller: 'ProfileController'
        })
        .otherwise({
            redirectTo: '/home'
        });
}]);

// Service to manage cart data across controllers
app.service('CartService', function() {
    var cart = [];
    
    this.addToCart = function(product) {
        var existingItem = cart.find(item => item.id === product.id);
        if(existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({...product, quantity: 1});
        }
    };
    
    this.getCart = function() {
        return cart;
    };
    
    this.getCartCount = function() {
        return cart.reduce((total, item) => total + item.quantity, 0);
    };
    
    this.getCartTotal = function() {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    this.removeFromCart = function(productId) {
        cart = cart.filter(item => item.id !== productId);
    };
    
    this.updateQuantity = function(productId, quantity) {
        var item = cart.find(i => i.id === productId);
        if(item) {
            item.quantity = quantity;
            if(item.quantity <= 0) {
                this.removeFromCart(productId);
            }
        }
    };

    this.clearCart = function() {
        cart.length = 0; // Empty the array without changing reference
    };
});

// Service to manage authentication
app.service('AuthService', function() {
    var currentUser = null;
    var successMessage = null;
    
    this.login = function(user) {
        currentUser = {
            name: user.name || user.email.split('@')[0],
            email: user.email,
            orders: []
        };
    };

    this.register = function(user) {
        currentUser = {
            name: user.name,
            email: user.email,
            orders: []
        };
    };

    this.logout = function() {
        currentUser = null;
    };

    this.isLoggedIn = function() {
        return currentUser !== null;
    };

    this.getCurrentUser = function() {
        return currentUser;
    };
    
    this.addOrder = function(order) {
        if(currentUser) {
            currentUser.orders.push(order);
        }
    };
    
    this.setSuccessMessage = function(msg) {
        successMessage = msg;
    };
    
    this.getSuccessMessage = function() {
        return successMessage;
    };
    
    this.clearSuccessMessage = function() {
        successMessage = null;
    };
});

// Nav Controller
app.controller('NavController', ['$scope', '$location', 'CartService', 'AuthService', function($scope, $location, CartService, AuthService) {
    $scope.isActive = function(viewLocation) {
        return $location.path() === viewLocation;
    };
    $scope.cartService = CartService;
    $scope.authService = AuthService;

    $scope.logout = function() {
        AuthService.logout();
        $location.path('/login');
    };
}]);

// Home/Products Controller
app.controller('HomeController', ['$scope', 'CartService', function($scope, CartService) {
    $scope.products = [
        { id: 1, name: 'Minimalist Watch', price: 199.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400', category: 'Accessories' },
        { id: 2, name: 'Premium Wireless Headphones', price: 299.50, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=400', category: 'Electronics' },
        { id: 3, name: 'Leather Messenger Bag', price: 149.00, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=400', category: 'Accessories' },
        { id: 4, name: 'Smart Home Speaker', price: 89.99, image: 'https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&q=80&w=400', category: 'Electronics' },
        { id: 5, name: 'Classic Sunglasses', price: 129.00, image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=400', category: 'Accessories' },
        { id: 6, name: 'Modern Desk Lamp', price: 79.99, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=400', category: 'Home' }
    ];

    $scope.searchTerm = '';
    
    $scope.addToCart = function(product) {
        CartService.addToCart(product);
        // Alert will be fired to show item added
        alert(product.name + " added to cart!");
    };
}]);

// Login Controller
app.controller('LoginController', ['$scope', '$location', 'AuthService', function($scope, $location, AuthService) {
    $scope.user = { email: '', password: '' };
    $scope.loginError = false;

    $scope.login = function() {
        if($scope.loginForm.$valid) {
            AuthService.login($scope.user);
            $location.path('/profile');
        } else {
            $scope.loginError = true;
        }
    };
}]);

// Register Controller
app.controller('RegisterController', ['$scope', '$location', 'AuthService', function($scope, $location, AuthService) {
    $scope.user = { name: '', email: '', password: '', confirmPassword: '' };
    $scope.registerError = false;

    $scope.register = function() {
        if($scope.registerForm.$valid && $scope.user.password === $scope.user.confirmPassword) {
            AuthService.register($scope.user);
            $location.path('/profile');
        } else {
            $scope.registerError = true;
        }
    };
}]);

// Cart Controller
app.controller('CartController', ['$scope', 'CartService', function($scope, CartService) {
    $scope.cart = CartService.getCart();
    
    $scope.getCartTotal = function() {
        return CartService.getCartTotal();
    };

    $scope.removeItem = function(productId) {
        CartService.removeFromCart(productId);
        $scope.cart = CartService.getCart();
    };

    $scope.updateQuantity = function(productId, quantity) {
        CartService.updateQuantity(productId, quantity);
        $scope.cart = CartService.getCart();
    };
    
    $scope.checkout = function() {
        if($scope.cart.length > 0) {
            window.location.hash = '#!/checkout';
        } else {
            alert("Your cart is empty!");
        }
    };
}]);

// Profile Controller
app.controller('ProfileController', ['$scope', '$location', 'AuthService', function($scope, $location, AuthService) {
    if(!AuthService.isLoggedIn()) {
        $location.path('/login');
        return;
    }
    
    $scope.user = AuthService.getCurrentUser();
    $scope.orders = $scope.user.orders || [];
    
    $scope.successMessage = AuthService.getSuccessMessage();
    if($scope.successMessage) {
        AuthService.clearSuccessMessage();
    }
}]);

// Checkout Controller
app.controller('CheckoutController', ['$scope', '$location', 'CartService', 'AuthService', function($scope, $location, CartService, AuthService) {
    if(!AuthService.isLoggedIn()) {
        alert("Please login first to proceed to checkout!");
        $location.path('/login');
        return;
    }
    
    if(CartService.getCartCount() === 0) {
        $location.path('/cart');
        return;
    }

    $scope.cartService = CartService;
    $scope.payment = { name: '', cardNumber: '', expiry: '', cvv: '' };

    $scope.processPayment = function() {
        if($scope.checkoutForm.$valid) {
            var newOrder = {
                id: 'ORD-' + Math.floor(Math.random() * 1000000),
                date: new Date(),
                items: angular.copy(CartService.getCart()),
                total: CartService.getCartTotal()
            };
            AuthService.addOrder(newOrder);
            AuthService.setSuccessMessage("Payment processed successfully! Your order has been placed.");
            
            CartService.clearCart();
            $location.path('/profile');
        }
    };
}]);
