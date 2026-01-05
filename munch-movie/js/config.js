// API Configuration
const API_CONFIG = {
    // TMDB API Configuration
    TMDB_API_KEY: '0209f88b342ef4abece6b8108a691a00', // This is a demo key - replace with your own
    TMDB_BASE_URL: 'https://api.themoviedb.org/3',
    TMDB_IMAGE_BASE: 'https://image.tmdb.org/t/p/w500',
    
    // Fallback API (if TMDB fails)
    FALLBACK_API: 'https://api.sampleapis.com/movies/animation',
    
    // App Settings
    APP_NAME: 'MunchMovie',
    VERSION: '1.0.0',
    
    // Local Storage Keys
    STORAGE_KEYS: {
        FAVORITES: 'munchmovie_favorites',
        WATCH_HISTORY: 'munchmovie_watch_history',
        SETTINGS: 'munchmovie_settings'
    }
};

// Movie Categories
const MOVIE_CATEGORIES = {
    TRENDING: 'trending',
    POPULAR: 'popular',
    NOW_PLAYING: 'now_playing',
    TOP_RATED: 'top_rated',
    UPCOMING: 'upcoming'
};

// Error Messages
const ERROR_MESSAGES = {
    API_FAILED: 'Failed to load movies. Please check your internet connection.',
    NO_MOVIES: 'No movies found.',
    OFFLINE: 'You are offline. Some features may not work.',
    INVALID_ID: 'Invalid movie ID.'
};

// Utility Functions
const Utils = {
    // Get full image URL
    getImageUrl: (path, size = 'w500') => {
        if (!path) return 'https://via.placeholder.com/300x450/1a1a2e/ffffff?text=No+Image';
        return `https://image.tmdb.org/t/p/${size}${path}`;
    },
    
    // Format movie year from date
    getYearFromDate: (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).getFullYear();
    },
    
    // Truncate text
    truncateText: (text, maxLength = 100) => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    },
    
    // Save to localStorage
    saveToStorage: (key, data) => {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('Error saving to localStorage:', e);
            return false;
        }
    },
    
    // Load from localStorage
    loadFromStorage: (key) => {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Error loading from localStorage:', e);
            return null;
        }
    },
    
    // Show notification
    showNotification: (message, type = 'info') => {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'error' ? '#ff4444' : type === 'success' ? '#44ff44' : '#4444ff'};
            color: white;
            border-radius: 5px;
            z-index: 9999;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    },
    
    // Check if online
    isOnline: () => navigator.onLine,
    
    // Generate random ID
    generateId: () => Date.now().toString(36) + Math.random().toString(36).substr(2)
};

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Export configuration
window.AppConfig = API_CONFIG;
window.MovieCategories = MOVIE_CATEGORIES;
window.ErrorMessages = ERROR_MESSAGES;
window.Utils = Utils;