// JokeAPI Configuration
const JOKE_API_URL = 'https://v2.jokeapi.dev/joke';

let currentJoke = null;
let selectedJokeType = 'any';
let favorites = [];

// Load favorites from localStorage
function loadFavorites() {
    const stored = localStorage.getItem('favoriteJokes');
    if (stored) {
        favorites = JSON.parse(stored);
        displayFavorites();
    }
}

// Save favorites to localStorage
function saveFavorites() {
    localStorage.setItem('favoriteJokes', JSON.stringify(favorites));
}

// Fetch a random joke
async function generateJoke() {
    const jokeContainer = document.getElementById('jokeContainer');
    jokeContainer.innerHTML = '<p class="joke-loading">Loading a joke... 😄</p>';

    try {
        const endpoint = selectedJokeType === 'any' 
            ? `${JOKE_API_URL}/Any` 
            : `${JOKE_API_URL}/${selectedJokeType}`;

        const response = await fetch(endpoint);
        
        if (!response.ok) {
            throw new Error('Failed to fetch joke');
        }

        const data = await response.json();

        if (data.error) {
            jokeContainer.innerHTML = '<p class="joke-loading">Error loading joke. Please try again!</p>';
            return;
        }

        currentJoke = data;
        displayJoke(data);
        updateJokeType(data.type);
    } catch (error) {
        console.error('Error fetching joke:', error);
        jokeContainer.innerHTML = '<p class="joke-loading">⚠️ Failed to load joke. Please check your connection and try again!</p>';
    }
}

// Display the joke
function displayJoke(joke) {
    const jokeContainer = document.getElementById('jokeContainer');
    let jokeHTML = '';

    if (joke.type === 'twopart') {
        jokeHTML = `
            <button class="favorite-btn" onclick="toggleFavorite()">♡</button>
            <p class="setup">${escapeHtml(joke.setup)}</p>
            <p class="delivery">${escapeHtml(joke.delivery)}</p>
        `;
    } else {
        jokeHTML = `
            <button class="favorite-btn" onclick="toggleFavorite()">♡</button>
            <p>${escapeHtml(joke.joke)}</p>
        `;
    }

    jokeContainer.innerHTML = jokeHTML;
    updateFavoritesButton();
}

// Update joke type display
function updateJokeType(type) {
    const typeDisplay = document.getElementById('jokeType');
    const typeLabel = {
        'twopart': 'Setup/Delivery',
        'single': 'Single Punchline'
    }[type] || type;
    
    typeDisplay.textContent = `Type: ${typeLabel}`;
}

// Toggle favorite status
function toggleFavorite() {
    if (!currentJoke) return;

    const jokeString = JSON.stringify(currentJoke);
    const isFavorited = favorites.some(fav => JSON.stringify(fav) === jokeString);

    if (isFavorited) {
        favorites = favorites.filter(fav => JSON.stringify(fav) !== jokeString);
    } else {
        favorites.push(currentJoke);
    }

    saveFavorites();
    updateFavoritesButton();
    displayFavorites();
}

// Update favorite button appearance
function updateFavoritesButton() {
    const btn = document.querySelector('.favorite-btn');
    if (!btn || !currentJoke) return;

    const jokeString = JSON.stringify(currentJoke);
    const isFavorited = favorites.some(fav => JSON.stringify(fav) === jokeString);

    if (isFavorited) {
        btn.textContent = '❤️';
        btn.classList.add('favorited');
    } else {
        btn.textContent = '♡';
        btn.classList.remove('favorited');
    }
}

// Display favorites
function displayFavorites() {
    const list = document.getElementById('favoritesList');

    if (favorites.length === 0) {
        list.innerHTML = '<p class="no-favorites">No favorites yet. Click the heart icon to save jokes!</p>';
        return;
    }

    list.innerHTML = favorites.map((joke, index) => {
        let jokeText = '';
        if (joke.type === 'twopart') {
            jokeText = `<strong>${escapeHtml(joke.setup)}</strong><br>${escapeHtml(joke.delivery)}`;
        } else {
            jokeText = escapeHtml(joke.joke);
        }

        return `
            <div class="favorite-item">
                <p>${jokeText}</p>
                <button class="remove-favorite" onclick="removeFavorite(${index})">✕</button>
            </div>
        `;
    }).join('');
}

// Remove a favorite
function removeFavorite(index) {
    favorites.splice(index, 1);
    saveFavorites();
    displayFavorites();
    updateFavoritesButton();
}

// Clear all favorites
function clearFavorites() {
    if (confirm('Are you sure you want to clear all favorites?')) {
        favorites = [];
        saveFavorites();
        displayFavorites();
        updateFavoritesButton();
    }
}

// Escape HTML special characters
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Share joke
function shareJoke() {
    if (!currentJoke) {
        alert('No joke to share! Generate one first.');
        return;
    }

    let jokeText = '';
    if (currentJoke.type === 'twopart') {
        jokeText = `${currentJoke.setup}\n\n${currentJoke.delivery}`;
    } else {
        jokeText = currentJoke.joke;
    }

    const shareText = `Check out this joke:\n\n${jokeText}\n\n😂 From Random Joke Generator`;

    if (navigator.share) {
        navigator.share({
            title: 'Random Joke',
            text: shareText,
        }).catch(err => console.log('Error sharing:', err));
    } else {
        // Fallback: Copy to clipboard
        navigator.clipboard.writeText(shareText).then(() => {
            alert('✓ Joke copied to clipboard!');
        }).catch(() => {
            alert('Joke:\n\n' + jokeText);
        });
    }
}

// Change joke type
function changeJokeType(type) {
    selectedJokeType = type;

    // Update button styles
    document.querySelectorAll('.type-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.type === type) {
            btn.classList.add('active');
        }
    });

    // Generate new joke with selected type
    generateJoke();
}

// Cycle to next joke type
function nextJokeType() {
    const types = ['any', 'general', 'programming', 'knock-knock'];
    const currentIndex = types.indexOf(selectedJokeType);
    const nextIndex = (currentIndex + 1) % types.length;
    changeJokeType(types[nextIndex]);
}

// Event listeners
document.getElementById('generateBtn').addEventListener('click', generateJoke);
document.getElementById('shareBtn').addEventListener('click', shareJoke);
document.getElementById('nextBtn').addEventListener('click', nextJokeType);
document.getElementById('clearFavoritesBtn').addEventListener('click', clearFavorites);

// Type selector buttons
document.querySelectorAll('.type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        changeJokeType(btn.dataset.type);
    });
});

// Keyboard shortcut - Press space to generate joke
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && document.activeElement === document.body) {
        e.preventDefault();
        generateJoke();
    }
});

// Initialize
loadFavorites();
console.log('Joke Generator ready! Press space bar to generate a joke, or click the button.');

// Auto-generate first joke
generateJoke();