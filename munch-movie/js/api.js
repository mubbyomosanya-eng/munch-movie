// Movie API Service
class MovieAPI {
    constructor() {
        this.config = window.AppConfig;
        this.cache = new Map();
        this.cacheDuration = 5 * 60 * 1000; // 5 minutes cache
    }
    
    // Get trending movies
    async getTrendingMovies(timeWindow = 'week') {
        const cacheKey = `trending_${timeWindow}`;
        const cached = this.getFromCache(cacheKey);
        if (cached) return cached;
        
        try {
            const url = `${this.config.TMDB_BASE_URL}/trending/movie/${timeWindow}?api_key=${this.config.TMDB_API_KEY}`;
            const response = await fetch(url);
            
            if (!response.ok) throw new Error(`API Error: ${response.status}`);
            
            const data = await response.json();
            const movies = data.results.map(movie => this.formatMovie(movie));
            
            this.saveToCache(cacheKey, movies);
            return movies;
        } catch (error) {
            console.error('Error fetching trending movies:', error);
            return this.getFallbackMovies();
        }
    }
    
    // Get movies by category
    async getMoviesByCategory(category, page = 1) {
        const cacheKey = `${category}_${page}`;
        const cached = this.getFromCache(cacheKey);
        if (cached) return cached;
        
        try {
            let endpoint = '';
            switch(category) {
                case 'popular':
                    endpoint = 'movie/popular';
                    break;
                case 'now_playing':
                    endpoint = 'movie/now_playing';
                    break;
                case 'top_rated':
                    endpoint = 'movie/top_rated';
                    break;
                case 'upcoming':
                    endpoint = 'movie/upcoming';
                    break;
                default:
                    endpoint = 'movie/popular';
            }
            
            const url = `${this.config.TMDB_BASE_URL}/${endpoint}?api_key=${this.config.TMDB_API_KEY}&page=${page}`;
            const response = await fetch(url);
            
            if (!response.ok) throw new Error(`API Error: ${response.status}`);
            
            const data = await response.json();
            const result = {
                movies: data.results.map(movie => this.formatMovie(movie)),
                totalPages: data.total_pages,
                totalResults: data.total_results,
                page: data.page
            };
            
            this.saveToCache(cacheKey, result);
            return result;
        } catch (error) {
            console.error(`Error fetching ${category} movies:`, error);
            return { movies: this.getFallbackMovies(), totalPages: 1, totalResults: 20, page: 1 };
        }
    }
    
    // Search movies
    async searchMovies(query, page = 1) {
        if (!query || query.trim().length < 2) {
            return { movies: [], totalPages: 0, totalResults: 0, page: 1 };
        }
        
        const cacheKey = `search_${query}_${page}`;
        const cached = this.getFromCache(cacheKey);
        if (cached) return cached;
        
        try {
            const url = `${this.config.TMDB_BASE_URL}/search/movie?api_key=${this.config.TMDB_API_KEY}&query=${encodeURIComponent(query)}&page=${page}`;
            const response = await fetch(url);
            
            if (!response.ok) throw new Error(`API Error: ${response.status}`);
            
            const data = await response.json();
            const result = {
                movies: data.results.map(movie => this.formatMovie(movie)),
                totalPages: data.total_pages,
                totalResults: data.total_results,
                page: data.page
            };
            
            this.saveToCache(cacheKey, result);
            return result;
        } catch (error) {
            console.error('Error searching movies:', error);
            return { movies: [], totalPages: 0, totalResults: 0, page: 1 };
        }
    }
    
    // Get movie details
    async getMovieDetails(movieId) {
        const cacheKey = `movie_${movieId}`;
        const cached = this.getFromCache(cacheKey);
        if (cached) return cached;
        
        try {
            const url = `${this.config.TMDB_BASE_URL}/movie/${movieId}?api_key=${this.config.TMDB_API_KEY}&append_to_response=videos,credits`;
            const response = await fetch(url);
            
            if (!response.ok) throw new Error(`API Error: ${response.status}`);
            
            const data = await response.json();
            const movie = this.formatMovieDetails(data);
            
            this.saveToCache(cacheKey, movie);
            return movie;
        } catch (error) {
            console.error('Error fetching movie details:', error);
            return this.getFallbackMovieDetails(movieId);
        }
    }
    
    // Format movie data
    formatMovie(movie) {
        return {
            id: movie.id,
            title: movie.title || movie.original_title,
            original_title: movie.original_title,
            overview: movie.overview,
            poster: movie.poster_path ? this.config.TMDB_IMAGE_BASE + movie.poster_path : null,
            backdrop: movie.backdrop_path ? this.config.TMDB_IMAGE_BASE + movie.backdrop_path : null,
            release_date: movie.release_date,
            year: movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A',
            vote_average: movie.vote_average,
            vote_count: movie.vote_count,
            genre_ids: movie.genre_ids || [],
            popularity: movie.popularity,
            adult: movie.adult || false
        };
    }
    
    // Format movie details
    formatMovieDetails(data) {
        return {
            ...this.formatMovie(data),
            runtime: data.runtime,
            genres: data.genres || [],
            tagline: data.tagline,
            status: data.status,
            budget: data.budget,
            revenue: data.revenue,
            homepage: data.homepage,
            imdb_id: data.imdb_id,
            videos: data.videos?.results || [],
            credits: data.credits || { cast: [], crew: [] },
            production_companies: data.production_companies || [],
            production_countries: data.production_countries || [],
            spoken_languages: data.spoken_languages || []
        };
    }
    
    // Fallback data for demo purposes
    getFallbackMovies() {
        return [
            {
                id: 1,
                title: 'The Avengers',
                overview: 'Earth\'s mightiest heroes must come together.',
                poster: 'https://image.tmdb.org/t/p/w500/RYMX2wcKCBAr24UyPD7xwmjaTn.jpg',
                year: 2012,
                vote_average: 7.5
            },
            {
                id: 2,
                title: 'Spider-Man: No Way Home',
                overview: 'Peter Parker seeks help from Doctor Strange.',
                poster: 'https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg',
                year: 2021,
                vote_average: 8.0
            },
            {
                id: 3,
                title: 'The Dark Knight',
                overview: 'Batman faces the Joker in Gotham City.',
                poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
                year: 2008,
                vote_average: 8.5
            },
            {
                id: 4,
                title: 'Inception',
                overview: 'A thief who steals corporate secrets.',
                poster: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
                year: 2010,
                vote_average: 8.3
            }
        ];
    }
    
    getFallbackMovieDetails(id) {
        const fallback = this.getFallbackMovies().find(m => m.id === id) || this.getFallbackMovies()[0];
        return {
            ...fallback,
            runtime: 148,
            genres: [{ id: 1, name: 'Action' }, { id: 2, name: 'Adventure' }],
            tagline: 'An epic adventure',
            status: 'Released',
            videos: [{ key: 'dQw4w9WgXcQ', type: 'Trailer' }],
            credits: {
                cast: [
                    { name: 'Actor One', character: 'Main Character' },
                    { name: 'Actor Two', character: 'Supporting Role' }
                ]
            }
        };
    }
    
    // Cache management
    getFromCache(key) {
        const cached = this.cache.get(key);
        if (cached && Date.now() - cached.timestamp < this.cacheDuration) {
            return cached.data;
        }
        this.cache.delete(key);
        return null;
    }
    
    saveToCache(key, data) {
        this.cache.set(key, {
            data: data,
            timestamp: Date.now()
        });
    }
    
    clearCache() {
        this.cache.clear();
    }
}

// Initialize and expose API
window.movieAPI = new MovieAPI();