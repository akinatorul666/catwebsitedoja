// Sample metal music tracks database
let tracks = [
    {
        id: 1,
        name: "Raging Inferno",
        artist: "The Metalheads",
        genre: "heavy",
        duration: "4:23",
        url: "tracks/sample1.mp3"
    },
    {
        id: 2,
        name: "Death's Embrace",
        artist: "Cryptic Shadows",
        genre: "death",
        duration: "5:12",
        url: "tracks/sample2.mp3"
    },
    {
        id: 3,
        name: "Thrashing Through Chaos",
        artist: "Storm Breaker",
        genre: "thrash",
        duration: "4:45",
        url: "tracks/sample3.mp3"
    },
    {
        id: 4,
        name: "Darkened Skies",
        artist: "Black Legion",
        genre: "black",
        duration: "5:30",
        url: "tracks/sample4.mp3"
    },
    {
        id: 5,
        name: "Temporal Dimensions",
        artist: "Progressive Void",
        genre: "progressive",
        duration: "7:15",
        url: "tracks/sample5.mp3"
    },
    {
        id: 6,
        name: "Weight of Eternity",
        artist: "Doom Carriers",
        genre: "doom",
        duration: "6:40",
        url: "tracks/sample6.mp3"
    }
];

// Load tracks from localStorage
function loadTracks() {
    const stored = localStorage.getItem('metalTracks');
    if (stored) {
        tracks = JSON.parse(stored);
    }
}

// Save tracks to localStorage
function saveTracks() {
    localStorage.setItem('metalTracks', JSON.stringify(tracks));
}

// Display tracks
function displayTracks(tracksToShow = tracks) {
    const grid = document.getElementById('tracksGrid');
    grid.innerHTML = '';

    if (tracksToShow.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #d4af37; font-size: 1.2em;">No tracks found. Try another search!</p>';
        return;
    }

    tracksToShow.forEach(track => {
        const card = document.createElement('div');
        card.className = 'track-card';
        card.innerHTML = `
            <h3>${track.name}</h3>
            <p class="artist">by ${track.artist}</p>
            <span class="genre">${getGenreLabel(track.genre)}</span>
            <audio controls>
                <source src="${track.url}" type="audio/mpeg">
                Your browser does not support the audio element.
            </audio>
            <button class="download-btn" onclick="downloadTrack('${track.name}', '${track.artist}')">
                ⬇️ Download MP3
            </button>
        `;
        grid.appendChild(card);
    });
}

// Get genre label
function getGenreLabel(genre) {
    const labels = {
        heavy: 'Heavy Metal',
        death: 'Death Metal',
        thrash: 'Thrash Metal',
        black: 'Black Metal',
        progressive: 'Progressive Metal',
        doom: 'Doom Metal'
    };
    return labels[genre] || genre;
}

// Search and filter
function filterTracks() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const genreFilter = document.getElementById('genreFilter').value;

    const filtered = tracks.filter(track => {
        const matchesSearch = track.name.toLowerCase().includes(searchTerm) ||
                            track.artist.toLowerCase().includes(searchTerm);
        const matchesGenre = !genreFilter || track.genre === genreFilter;
        return matchesSearch && matchesGenre;
    });

    displayTracks(filtered);
}

// Download track
function downloadTrack(trackName, artist) {
    alert(`🎸 Preparing download for "${trackName}" by ${artist}...\n\nIn a real application, this would trigger a download.\n\nNote: To enable actual downloads, host your MP3 files on a server and update the URLs in the tracks database.`);
}

// Upload form handler
document.getElementById('uploadForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const trackName = document.getElementById('trackName').value;
    const artistName = document.getElementById('artistName').value;
    const genre = document.getElementById('trackGenre').value;
    const audioFile = document.getElementById('audioFile').files[0];

    if (!audioFile) {
        alert('Please select an audio file');
        return;
    }

    // Create new track object
    const newTrack = {
        id: tracks.length + 1,
        name: trackName,
        artist: artistName,
        genre: genre,
        duration: '0:00',
        url: URL.createObjectURL(audioFile)
    };

    tracks.push(newTrack);
    saveTracks();

    // Reset form
    this.reset();

    // Refresh display
    filterTracks();

    alert('✅ Track uploaded successfully! 🎸');
});

// Search input listener
document.getElementById('searchInput').addEventListener('input', filterTracks);
document.getElementById('genreFilter').addEventListener('change', filterTracks);

// Smooth scrolling for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Initialize
loadTracks();
displayTracks();