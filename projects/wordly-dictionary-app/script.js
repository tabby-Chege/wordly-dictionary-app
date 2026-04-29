const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const results = document.getElementById("results");

let favorites = JSON.parse(localStorage.getItem("wordlyFavorites") || "[]");
let currentData = null;

function saveFavorites() {
    localStorage.setItem("wordlyFavorites", JSON.stringify(favorites));
}

function showMessage(message) {
    results.innerHTML = `<p class="message">${message}</p>`;
}

function render(data) {
    currentData = data;

    const phonetic = data.phonetic || data.phonetics?.find(p => p.text)?.text || "N/A";
    const isFav = favorites.includes(data.word.toLowerCase());
    const audioObj = (data.phonetics || []).find(p => p.audio);

    results.innerHTML = `
        <h2>
            ${data.word}
            <button class="fav-btn" onclick="toggleFav('${data.word}')">
                ${isFav ? "★" : "☆"}
            </button>
        </h2>

        <p><strong>Pronunciation:</strong> ${phonetic}</p>

        ${audioObj?.audio ? `
            <button class="audio-btn" onclick="new Audio('${audioObj.audio}').play()">
                🔊 Listen
            </button>
        ` : ""}

        ${data.meanings.map(m => `
            <div class="meaning">
                <h3>${m.partOfSpeech}</h3>
                ${m.definitions.map(d => `
                    <div class="definition">
                        <p>${d.definition}</p>
                        ${d.example ? `<p class="example">"${d.example}"</p>` : ""}
                        ${d.synonyms?.length ? `<small>Synonyms: ${d.synonyms.join(", ")}</small>` : ""}
                    </div>
                `).join("")}
            </div>
        `).join("")}
    `;
}

function toggleFav(word) {
    const normalized = word.toLowerCase();
    const index = favorites.indexOf(normalized);

    if (index === -1) {
        favorites.push(normalized);
    } else {
        favorites.splice(index, 1);
    }

    saveFavorites();

    if (currentData && currentData.word.toLowerCase() === normalized) {
        render(currentData);
    }
}

async function lookupWord(word) {
    if (!word) {
        showMessage("Please enter a word to search.");
        return;
    }

    showMessage("Searching...");

    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);

        if (!response.ok) {
            if (response.status === 404) {
                showMessage(`No definition found for "${word}".`);
                return;
            }
            throw new Error("Failed to load dictionary results.");
        }

        const json = await response.json();
        render(json[0]);
    } catch (error) {
        console.error(error);
        showMessage("Something went wrong while searching. Please try again.");
    }
}

searchForm.addEventListener("submit", event => {
    event.preventDefault();
    lookupWord(searchInput.value.trim());
});

window.toggleFav = toggleFav;

showMessage("Enter a word and press Search to begin.");
