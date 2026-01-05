// Main Application Logic
class MunchMovieApp {
    constructor() {
        this.api = window.movieAPI;
        this.utils = window.Utils;
        this.config = window.AppConfig;
        this.currentPage = 1;
        this.currentCategory = 'popular';
        this.searchQuery = '';
        this.isLoading = false;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.checkOnlineStatus();
        this.loadInitialData();
    }
    
    setupEventListeners() {
        // Online/Offline detection
        window.addEventListener('online', () => this.handleOnline());
        window.addEventListener('offline', () => this.handleOffline());
        
        // Search functionality (if search input exists)
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
        }
        
        // Infinite scroll
        window.addEventListener('scroll', () => this.handleScroll());
    }
    
    async loadInitialData() {
        // Load home page if on index.html
        if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
            await this.loadHomePage();
        }
        
        // Load movies page if on movies.html
        if (window.location.pathname.includes('movies.html')) {
            await this.loadMoviesPage();
        }
        
        // Load watch page if on watch.html
        if (window.location.pathname.includes('watch.html')) {
            await this.loadWatchPage();
        }
    }
    
    async loadHomePage() {
        try {
            // Load trending movies
            const trendingMovies = await this.api.getTrendingMovies();
            this.displayMovies(trendingMovies.slice(0, 8), 'trendingMovies');
            
            // Load latest movies
            const latestMovies = await this.api.getMoviesByCategory('now_playing');
            this.displayMovies(latestMovies.movies.slice(0, 8), 'latestMovies');
            
        } catch (error) {
            console.error('Error loading home page:', error);
            this.utils.showNotification(this.utils.ErrorMessages.API_FAILED, 'error');
            
            // Show fallback data
            const fallbackMovies = this.api.getFallbackMovies();
            this.displayMovies(fallbackMovies, 'trendingMovies');
            this.displayMovies(fallbackMovies, 'latestMovies');
        }
    }
    
    async loadMoviesPage() {
        try {
            const movies = await this.api.getMoviesByCategory(this.currentCategory, this.currentPage);
            this.displayMovies(movies.movies, 'moviesGrid');
        } catch (error) {
            console.error('Error loading movies:', error);
            this.utils.showNotification(this.utils.ErrorMessages.API_FAILED, 'error');
            
            const fallbackMovies = this.api.getFallbackMovies();
            this.displayMovies(fallbackMovies, 'moviesGrid');
        }
    }
    
    async loadWatchPage() {
        const urlParams = new URLSearchParams(window.location.search);
        const movieId = urlParams.get('id');
        
        if (!movieId) {
            this.utils.showNotification(this.utils.ErrorMessages.INVALID_ID, 'error');
            setTimeout(() => window.location.href = 'index.html', 2000);
            return;
        }
        
        try {
            const movie = await this.api.getMovieDetails(movieId);
            this.displayMovieDetails(movie);
        } catch (error) {
            console.error('Error loading movie details:', error);
            this.utils.showNotification(this.utils.ErrorMessages.API_FAILED, 'error');
        }
    }
    
    displayMovies(movies, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        if (!movies || movies.length === 0) {
            container.innerHTML = `
                <div class="no-movies">
                    <i class="fas fa-film" style="font-size: 48px; margin-bottom: 20px;"></i>
                    <p>${this.utils.ErrorMessages.NO_MOVIES}</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = movies.map(movie => `
            <div class="movie-card" onclick="window.watchMovie(${movie.id})">
                <img src="${movie.poster || this.utils.getImageUrl(null)}" 
                     alt="${movie.title}" 
                     loading="lazy"
                     onerror="this.src='https://via.placeholder.com/300x450/1a1a2e/ffffff?text=No+Image'">
                <div class="movie-info">
                    <h4>${this.utils.truncateText(movie.title, 30)}</h4>
                    <div class="movie-meta">
                        <span>${movie.year || 'N/A'}</span>
                        <span class="quality">${movie.vote_average ? `${movie.vote_average.toFixed(1)}/10` : 'HD'}</span>
                    </div>
                    <button class="btn-watch-small" onclick="event.stopPropagation(); window.watchMovie(${movie.id})">
                        <i class="fas fa-play"></i> Watch
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    displayMovieDetails(movie) {
        const container = document.getElementById('movieDetails');
        if (!container) return;
        
        const trailer = movie.videos?.find(v => v.type === 'Trailer') || movie.videos?.[0];
        
        container.innerHTML = `
            <div class="movie-details-container">
                <div class="movie-backdrop" style="background-image: url('${movie.backdrop || movie.poster || ''}')"></div>
                <div class="movie-content">
                    <div class="movie-poster">
                        <img src="${movie.poster || this.utils.getImageUrl(null)}" alt="${movie.title}">
                    </div>
                    <div class="movie-info-details">
                        <h1>${movie.title}</h1>
                        ${movie.tagline ? `<p class="tagline">${movie.tagline}</p>` : ''}
                        
                        <div class="movie-meta-details">
                            ${movie.year ? `<span><i class="fas fa-calendar"></i> ${movie.year}</span>` : ''}
                            ${movie.runtime ? `<span><i class="fas fa-clock"></i> ${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m</span>` : ''}
                            ${movie.vote_average ? `<span><i class="fas fa-star"></i> ${movie.vote_average.toFixed(1)}/10</span>` : ''}
                        </div>
                        
                        ${movie.genres.length > 0 ? `
                            <div class="genres">
                                ${movie.genres.map(genre => `<span class="genre">${genre.name}</span>`).join('')}
                            </div>
                        ` : ''}
                        
                        <div class="overview">
                            <h3>Overview</h3>
                            <p>${movie.overview || 'No overview available.'}</p>
                        </div>
                        
                        ${trailer ? `
                            <div class="trailer">
                                <h3>Trailer</h3>
                                <div class="trailer-container">
                                    <iframe 
                                        width="100%" 
                                        height="315" 
                                        src="https://www.youtube.com/embed/${trailer.key}" 
                                        frameborder="0" 
                                        allowfullscreen>
                                    </iframe>
                                </div>
                            </div>
                        ` : ''}
                        
                        <div class="actions">
                            <button class="btn-watch-large" onclick="window.startWatching(${movie.id})">
                                <i class="fas fa-play"></i> Watch Now
                            </button>
                            <button class="btn-favorite" onclick="window.toggleFavorite(${movie.id})">
                                <i class="fas fa-heart"></i> Add to Favorites
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    handleSearch(query) {
        this.searchQuery = query.trim();
        this.currentPage = 1;
        
        if (this.searchTimer) clearTimeout(this.searchTimer);
        
        this.searchTimer = setTimeout(async () => {
            if (this.searchQuery.length >= 2) {
                await this.performSearch();
            }
        }, 500);
    }
    
    async performSearch() {
        try {
            const results = await this.api.searchMovies(this.searchQuery, this.currentPage);
            this.displayMovies(results.movies, 'searchResults');
        } catch (error) {
            console.error('Error searching:', error);
        }
    }
    
    handleScroll() {
        if (this.isLoading) return;
        
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        
        if (scrollTop + windowHeight >= documentHeight - 100) {
            this.loadMoreMovies();
        }
    }
    
    async loadMoreMovies() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        this.currentPage++;
        
        try {
            let movies;
            if (this.searchQuery) {
                const result = await this.api.searchMovies(this.searchQuery, this.currentPage);
                movies = result.movies;
            } else {
                const result = await this.api.getMoviesByCategory(this.currentCategory, this.currentPage);
                movies = result.movies;
            }
            
            this.appendMovies(movies);
        } catch (error) {
            console.error('Error loading more movies:', error);
            this.currentPage--;
        } finally {
            this.isLoading = false;
        }
    }
    
    appendMovies(movies) {
        const container = document.getElementById('moviesGrid') || 
                         document.getElementById('trendingMovies') || 
                         document.getElementById('latestMovies');
        
        if (!container) return;
        
        movies.forEach(movie => {
            const movieElement = document.createElement('div');
            movieElement.className = 'movie-card';
            movieElement.innerHTML = `
                <img src="${movie.poster || this.utils.getImageUrl(null)}" 
                     alt="${movie.title}" 
                     loading="lazy">
                <div class="movie-info">
                    <h4>${this.utils.truncateText(movie.title, 30)}</h4>
                    <div class="movie-meta">
                        <span>${movie.year || 'N/A'}</span>
                        <span class="quality">HD</span>
                    </div>
                    <button class="btn-watch-small" onclick="window.watchMovie(${movie.id})">
                        <i class="fas fa-play"></i> Watch
                    </button>
                </div>
            `;
            movieElement.onclick = () => window.watchMovie(movie.id);
            container.appendChild(movieElement);
        });
    }
    
    checkOnlineStatus() {
        if (!this.utils.isOnline()) {
            this.handleOffline();
        }
    }
    
    handleOnline() {
        this.utils.showNotification('You are back online!', 'success');
    }
    
    handleOffline() {
        this.utils.showNotification(this.utils.ErrorMessages.OFFLINE, 'error');
    }
    
    // Public methods
    setCategory(category) {
        this.currentCategory = category;
        this.currentPage = 1;
        this.loadMoviesPage();
    }
}

// Global functions for HTML onclick handlers
window.watchMovie = function(movieId) {
    window.location.href = `watch.html?id=${movieId}`;
};

window.startWatching = function(movieId) {
    // In a real app, this would redirect to the actual video player
    alert(`Starting movie playback. In a real app, this would play movie ID: ${movieId}`);
    // Save to watch history
    const history = window.Utils.loadFromStorage(window.AppConfig.STORAGE_KEYS.WATCH_HISTORY) || [];
    history.unshift({ id: movieId, timestamp: new Date().toISOString() });
    window.Utils.saveToStorage(window.AppConfig.STORAGE_KEYS.WATCH_HISTORY, history.slice(0, 50));
};

window.toggleFavorite = function(movieId) {
    const favorites = window.Utils.loadFromStorage(window.AppConfig.STORAGE_KEYS.FAVORITES) || [];
    const index = favorites.findIndex(fav => fav.id === movieId);
    
    if (index === -1) {
        favorites.push({ id: movieId, added: new Date().toISOString() });
        window.Utils.showNotification('Added to favorites!', 'success');
    } else {
        favorites.splice(index, 1);
        window.Utils.showNotification('Removed from favorites', 'info');
    }
    
    window.Utils.saveToStorage(window.AppConfig.STORAGE_KEYS.FAVORITES, favorites);
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new MunchMovieApp();
});

// Export for other scripts
window.MunchMovieApp = MunchMovieApp;