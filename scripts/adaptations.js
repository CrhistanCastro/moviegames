import { loadHeaderFooter, tmdb_url, rawg_url, formatDate, getFavorites, isFavorite, toggleFavorite, observeCatalogCards } from "./utils.mjs";

loadHeaderFooter();

const movieToGameAdaptations = [
    { movie: "The Lord of the Rings: The Fellowship of the Ring", movieYear: 2001, game: "The Lord of the Rings: The Two Towers", gameYear: 2002 },
    { movie: "Harry Potter and the Philosopher's Stone", movieYear: 2001, game: "Harry Potter and the Philosopher's Stone", gameYear: 2001 },
    { movie: "Spider-Man", movieYear: 2002, game: "Spider-Man", gameYear: 2002 },
    { movie: "The Chronicles of Narnia: The Lion, the Witch and the Wardrobe", movieYear: 2005, game: "The Chronicles of Narnia: The Lion, the Witch and the Wardrobe", gameYear: 2005 },
    { movie: "Star Wars: Episode I - The Phantom Menace", movieYear: 1999, game: "Star Wars: Episode I Racer", gameYear: 1999 },
    { movie: "Alien", movieYear: 1979, game: "Alien: Isolation", gameYear: 2014 },
    { movie: "Batman", movieYear: 1989, game: "Batman: The Video Game", gameYear: 1989 },
    { movie: "Jurassic Park", movieYear: 1993, game: "Jurassic Park", gameYear: 1993 },
    { movie: "GoldenEye", movieYear: 1995, game: "GoldenEye 007", gameYear: 1997 },
    { movie: "The Hobbit: An Unexpected Journey", movieYear: 2012, game: "The Hobbit", gameYear: 2012 },
    { movie: "World War Z", movieYear: 2013, game: "World War Z", gameYear: 2019 },
    { movie: "Mad Max: Fury Road", movieYear: 2015, game: "Mad Max", gameYear: 2015 },
    { movie: "The Matrix", movieYear: 1999, game: "Enter the Matrix", gameYear: 2003 },
    { movie: "The Chronicles of Riddick", movieYear: 2004, game: "The Chronicles of Riddick: Escape from Butcher Bay", gameYear: 2004 },
    { movie: "Pirates of the Caribbean: The Curse of the Black Pearl", movieYear: 2003, game: "Pirates of the Caribbean: The Legend of Jack Sparrow", gameYear: 2006 },
    { movie: "King Kong", movieYear: 2005, game: "Peter Jackson's King Kong", gameYear: 2005 },
    { movie: "The Incredibles", movieYear: 2004, game: "The Incredibles", gameYear: 2004 },
    { movie: "Cars", movieYear: 2006, game: "Cars", gameYear: 2006 },
    { movie: "Transformers", movieYear: 2007, game: "Transformers", gameYear: 2007 },
    { movie: "Iron Man", movieYear: 2008, game: "Iron Man", gameYear: 2008 },
    { movie: "The Hobbit: The Desolation of Smaug", movieYear: 2013, game: "Lego The Hobbit", gameYear: 2014 },
    { movie: "X-Men", movieYear: 2000, game: "X-Men: Mutant Academy 2", gameYear: 2001 },
    { movie: "Avatar", movieYear: 2009, game: "James Cameron's Avatar: The Game", gameYear: 2009 },
    { movie: "The Lego Movie", movieYear: 2014, game: "The LEGO Movie Videogame", gameYear: 2014 },
    { movie: "The Avengers", movieYear: 2012, game: "Marvel's Avengers", gameYear: 2020 },
    { movie: "Toy Story", movieYear: 1995, game: "Toy Story 3", gameYear: 2010 },
    { movie: "Finding Nemo", movieYear: 2003, game: "Finding Nemo", gameYear: 2003 },
    { movie: "Ice Age", movieYear: 2002, game: "Ice Age", gameYear: 2002 },
    { movie: "Shrek", movieYear: 2001, game: "Shrek", gameYear: 2001 },
    { movie: "Wallace & Gromit: The Curse of the Were-Rabbit", movieYear: 2005, game: "Wallace & Gromit: The Curse of the Were-Rabbit", gameYear: 2005 },
    { movie: "Fantastic Four", movieYear: 2005, game: "Fantastic Four", gameYear: 2005 },
    { movie: "The Warriors", movieYear: 1979, game: "The Warriors", gameYear: 2005 },
    { movie: "The Godfather", movieYear: 1972, game: "The Godfather", gameYear: 2006 },
    { movie: "Scarface", movieYear: 1983, game: "Scarface: The World Is Yours", gameYear: 2006 },
    { movie: "The Thing", movieYear: 1982, game: "The Thing", gameYear: 2002 },
    { movie: "Jaws", movieYear: 1975, game: "Jaws Unleashed", gameYear: 2006 },
    { movie: "The Mummy", movieYear: 1999, game: "The Mummy", gameYear: 2000 },
    { movie: "Ghostbusters", movieYear: 1984, game: "Ghostbusters", gameYear: 2009 },
    { movie: "Blade Runner", movieYear: 1982, game: "Blade Runner", gameYear: 1997 },
    { movie: "The Simpsons Movie", movieYear: 2007, game: "The Simpsons Game", gameYear: 2007 },
    { movie: "RoboCop", movieYear: 1987, game: "RoboCop", gameYear: 1988 },
    { movie: "Home Alone", movieYear: 1990, game: "Home Alone", gameYear: 1991 }
];

const gameToMovieAdaptations = [
    { game: "Resident Evil", gameYear: 1996, movie: "Resident Evil", movieYear: 2002 },
    { game: "Mortal Kombat", gameYear: 1992, movie: "Mortal Kombat", movieYear: 1995 },
    { game: "Tomb Raider", gameYear: 1996, movie: "Lara Croft: Tomb Raider", movieYear: 2001 },
    { game: "Assassin's Creed", gameYear: 2007, movie: "Assassin's Creed", movieYear: 2016 },
    { game: "Sonic the Hedgehog", gameYear: 1991, movie: "Sonic the Hedgehog", movieYear: 2020 },
    { game: "Detective Pikachu", gameDisplayName: "Pokémon Detective Pikachu", gameYear: 2016, movie: "Pokémon Detective Pikachu", movieYear: 2019 },
    { game: "Need for Speed", gameYear: 1994, movie: "Need for Speed", movieYear: 2014 },
    { game: "Prince of Persia: The Sands of Time", gameYear: 2003, movie: "Prince of Persia: The Sands of Time", movieYear: 2010 },
    { game: "Rampage", gameYear: 1986, movie: "Rampage", movieYear: 2018 },
    { game: "Hitman", gameYear: 2000, movie: "Hitman", movieYear: 2007 },
    { game: "Warcraft", gameYear: 1994, movie: "Warcraft", movieYear: 2016 },
    { game: "Doom", gameYear: 1993, movie: "Doom", movieYear: 2005 },
    { game: "Silent Hill", gameYear: 1999, movie: "Silent Hill", movieYear: 2006 },
    { game: "Super Mario Bros.", gameYear: 1985, movie: "Super Mario Bros.", movieYear: 1993 },
    { game: "Alone in the Dark", gameYear: 1992, movie: "Alone in the Dark", movieYear: 2005 },
    { game: "Far Cry", gameYear: 2004, movie: "Far Cry", movieYear: 2008 },
    { game: "Max Payne", gameYear: 2001, movie: "Max Payne", movieYear: 2008 },
    { game: "Postal", gameYear: 1997, movie: "Postal", movieYear: 2007 },
    { game: "BloodRayne", gameYear: 2002, movie: "BloodRayne", movieYear: 2005 },
    { game: "The House of the Dead", gameYear: 1996, movie: "House of the Dead", movieYear: 2003 },
    { game: "Wing Commander", gameYear: 1990, movie: "Wing Commander", movieYear: 1999 },
    { game: "Street Fighter", gameYear: 1987, movie: "Street Fighter", movieYear: 1994 },
    { game: "Double Dragon", gameYear: 1987, movie: "Double Dragon", movieYear: 1994 },
    { game: "Tekken", gameYear: 1994, movie: "Tekken", movieYear: 2009 },
    { game: "Uncharted", gameYear: 2007, movie: "Uncharted", movieYear: 2022 },
    { game: "Werewolves Within", gameYear: 2016, movie: "Werewolves Within", movieYear: 2021 },
    { game: "The Angry Birds", gameYear: 2009, movie: "The Angry Birds Movie", movieYear: 2016 },
    { game: "Five Nights at Freddy's", gameYear: 2014, movie: "Five Nights at Freddy's", movieYear: 2023 },
    { game: "Gran Turismo", gameYear: 1997, movie: "Gran Turismo", movieYear: 2023 },
    { game: "Minecraft", gameYear: 2011, movie: "A Minecraft Movie", movieYear: 2025 }
];

const cardsPerPage = 6;
const targetCardsPerSection = 24;

const statusElement = document.querySelector("#adaptations-status");
const movieToGameGrid = document.querySelector("#movies-to-games-grid");
const gameToMovieGrid = document.querySelector("#games-to-movies-grid");
const movieToGamePagination = document.querySelector("#movies-to-games-pagination");
const gameToMoviePagination = document.querySelector("#games-to-movies-pagination");
const movieToGameFavoritesToggle = document.querySelector("#movies-to-games-favorites-toggle");
const gameToMovieFavoritesToggle = document.querySelector("#games-to-movies-favorites-toggle");
const movieToGameFavoritesPanel = document.querySelector("#movies-to-games-favorites-panel");
const gameToMovieFavoritesPanel = document.querySelector("#games-to-movies-favorites-panel");
const movieToGameFavoritesGrid = document.querySelector("#movies-to-games-favorites-grid");
const gameToMovieFavoritesGrid = document.querySelector("#games-to-movies-favorites-grid");
const movieToGameFavoritesEmpty = document.querySelector("#movies-to-games-favorites-empty");
const gameToMovieFavoritesEmpty = document.querySelector("#games-to-movies-favorites-empty");
const dialog = document.querySelector("#adaptation-dialog");
const detailElement = document.querySelector("#adaptation-detail");
const closeButton = document.querySelector("#adaptation-dialog-close");
let detailRequest = 0;
let movieToGamePairs = [];
let gameToMoviePairs = [];
let movieToGamePage = 1;
let gameToMoviePage = 1;

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

async function searchMovie(title, year) {
    const url = new URL(tmdb_url);
    url.pathname = "/3/search/movie";
    url.searchParams.set("query", title);
    url.searchParams.set("page", "1");
    url.searchParams.set("year", year);

    const response = await fetch(url);
    if (!response.ok) throw new Error(`TMDB search failed with status ${response.status}.`);
    const data = await response.json();
    const matches = data.results?.filter((movie) => (
        movie.release_date?.startsWith(`${year}-`) && movie.poster_path
    )) || [];
    return findTitleMatch(matches, title, (movie) => movie.title);
}

async function searchGame(title, year) {
    const url = new URL(rawg_url);
    url.searchParams.set("search", title);
    url.searchParams.set("page", "1");
    url.searchParams.set("page_size", "20");
    url.searchParams.set("dates", `${year}-01-01,${year}-12-31`);

    const response = await fetch(url);
    if (!response.ok) throw new Error(`RAWG search failed with status ${response.status}.`);
    const data = await response.json();
    const matches = data.results?.filter((game) => (
        game.released?.startsWith(`${year}-`) && game.background_image
    )) || [];
    return findTitleMatch(matches, title, (game) => game.name);
}

function normalizeTitle(title) {
    return title.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function findTitleMatch(results, requestedTitle, getTitle) {
    const normalizedRequest = normalizeTitle(requestedTitle);
    return results.find((result) => normalizeTitle(getTitle(result)) === normalizedRequest)
        || results.find((result) => {
            const resultTitle = normalizeTitle(getTitle(result));
            return resultTitle.includes(normalizedRequest)
                || normalizedRequest.includes(resultTitle);
        })
        || null;
}

function isChronological(movie, game, direction) {
    const movieRelease = Date.parse(movie.release_date);
    const gameRelease = Date.parse(game.released);
    if (!Number.isFinite(movieRelease) || !Number.isFinite(gameRelease)) return false;
    return direction === "movie-to-game"
        ? movieRelease < gameRelease
        : gameRelease < movieRelease;
}

async function getMovieDetails(id) {
    const url = new URL(tmdb_url);
    url.pathname = `/3/movie/${id}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`TMDB details failed with status ${response.status}.`);
    return response.json();
}

async function getGameDetails(id) {
    const url = new URL(rawg_url);
    url.pathname = `/api/games/${id}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`RAWG details failed with status ${response.status}.`);
    return response.json();
}

function createCard(pair, direction) {
    const card = makeElement("article", "catalog-card adaptation-card");
    card.tabIndex = 0;
    const adaptationId = `${direction}-${pair.movie.id}-${pair.game.id}`;
    pair.direction = direction;
    pair.id = adaptationId;

    const gameTitle = pair.gameDisplayName || pair.game.name;
    const sourceTitle = direction === "movie-to-game" ? pair.movie.title : gameTitle;
    const targetTitle = direction === "movie-to-game" ? gameTitle : pair.movie.title;
    const sourceImage = direction === "movie-to-game"
        ? (pair.movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${pair.movie.poster_path}`
            : "https://placehold.co/500x750/252525/f5f5f5?text=No+Poster")
        : pair.game.background_image;
    const targetImage = direction === "movie-to-game"
        ? pair.game.background_image
        : (pair.movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${pair.movie.poster_path}`
            : "https://placehold.co/500x750/252525/f5f5f5?text=No+Poster");

    const sourcePanel = makeElement("div", "adaptation-side");
    sourcePanel.append(
        makeElement("span", "adaptation-label", direction === "movie-to-game" ? "Movie" : "Video game"),
        makeElement("img", "", undefined),
        makeElement("h3", "adaptation-title", sourceTitle)
    );
    sourcePanel.querySelector("img").src = sourceImage;
    sourcePanel.querySelector("img").alt = `${sourceTitle} cover`;

    const targetPanel = makeElement("div", "adaptation-side");
    targetPanel.append(
        makeElement("span", "adaptation-label", direction === "movie-to-game" ? "Video game" : "Movie"),
        makeElement("img", "", undefined),
        makeElement("h3", "adaptation-title", targetTitle)
    );
    targetPanel.querySelector("img").src = targetImage;
    targetPanel.querySelector("img").alt = `${targetTitle} cover`;

    const favorite = makeElement("button", "adaptation-favorite");
    favorite.type = "button";
    favorite.dataset.favoriteId = adaptationId;
    const saved = isFavorite("adaptation", adaptationId);
    favorite.innerHTML = saved ? "&#9733;" : "&#9734;";
    favorite.setAttribute("aria-label", saved
        ? `Remove ${sourceTitle} and ${targetTitle} from favorites`
        : `Add ${sourceTitle} and ${targetTitle} to favorites`);
    favorite.addEventListener("click", (event) => {
        event.stopPropagation();
        try {
            toggleFavorite("adaptation", pair);
            renderAllFavoritePanels();
            updateFavoriteButtons(adaptationId);
        } catch (error) {
            console.error("Unable to update adaptation favorites.", error);
            statusElement.textContent = "Could not update favorites. Please try again.";
        }
    });

    card.append(
        sourcePanel,
        makeElement("span", "adaptation-arrow", "\u2192"),
        targetPanel,
        favorite
    );
    card.addEventListener("click", () => showAdaptationDetails(pair, direction));
    card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            showAdaptationDetails(pair, direction);
        }
    });
    return card;
}

async function showAdaptationDetails(pair, direction) {
    const requestId = ++detailRequest;
    detailElement.textContent = "Loading adaptation details...";
    dialog.showModal();

    try {
        const [movie, game] = await Promise.all([
            getMovieDetails(pair.movie.id),
            getGameDetails(pair.game.id)
        ]);
        if (requestId !== detailRequest) return;

        const layout = makeElement("div", "adaptation-detail-layout");

        const moviePanel = makeElement("article", "adaptation-detail-item");
        moviePanel.append(
            makeElement("h2", "", "Movie"),
            makeElement("img", "", undefined),
            makeElement("h3", "", movie.title),
            makeElement("p", "", `Release: ${formatDate(movie.release_date)}`),
            makeElement("p", "", `Rating: ${movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}`),
            makeElement("p", "", `Genres: ${movie.genres?.map((genre) => genre.name).join(", ") || "Unavailable"}`),
            makeElement("p", "", movie.overview || "No description available.")
        );
        moviePanel.querySelector("img").src = movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : "https://placehold.co/500x750/252525/f5f5f5?text=No+Poster";
        moviePanel.querySelector("img").alt = `${movie.title} poster`;

        const gamePanel = makeElement("article", "adaptation-detail-item");
        gamePanel.append(
            makeElement("h2", "", "Video game"),
            makeElement("img", "", undefined),
            makeElement("h3", "", pair.gameDisplayName || game.name),
            makeElement("p", "", `Release: ${formatDate(game.released)}`),
            makeElement("p", "", `Rating: ${game.rating ? game.rating.toFixed(1) : "N/A"}`),
            makeElement("p", "", `Genres: ${game.genres?.map((genre) => genre.name).join(", ") || "Unavailable"}`),
            makeElement("p", "", `Platforms: ${game.platforms?.map((item) => item.platform.name).join(", ") || "Unavailable"}`),
            makeElement("p", "", game.description_raw || "No description available.")
        );
        gamePanel.querySelector("img").src = game.background_image
            || "https://placehold.co/500x750/252525/f5f5f5?text=No+Cover";
        gamePanel.querySelector("img").alt = `${game.name} cover`;

        layout.append(...(direction === "movie-to-game"
            ? [moviePanel, gamePanel]
            : [gamePanel, moviePanel]));
        detailElement.replaceChildren(layout);
    } catch (error) {
        if (requestId !== detailRequest) return;
        console.error(error);
        detailElement.textContent = "Adaptation details are temporarily unavailable.";
    }
}

async function loadSection(adaptations, direction, grid) {
    const results = await Promise.all(adaptations.map(async (adaptation) => {
        try {
            if (direction === "movie-to-game") {
                const [movie, game] = await Promise.all([
                    searchMovie(adaptation.movie, adaptation.movieYear),
                    searchGame(adaptation.game, adaptation.gameYear)
                ]);
                return movie && game && isChronological(movie, game, direction)
                    ? { movie, game, gameDisplayName: adaptation.gameDisplayName }
                    : null;
            }

            const [game, movie] = await Promise.all([
                searchGame(adaptation.game, adaptation.gameYear),
                searchMovie(adaptation.movie, adaptation.movieYear)
            ]);
            return movie && game && isChronological(movie, game, direction)
                ? { movie, game, gameDisplayName: adaptation.gameDisplayName }
                : null;
        } catch (error) {
            console.error(`Unable to load the ${adaptation.movie || adaptation.game} adaptation.`, error);
            return null;
        }
    }));
    return results.filter(Boolean).slice(0, targetCardsPerSection);
}

function updateFavoriteButtons(adaptationId) {
    document.querySelectorAll(".adaptation-favorite").forEach((button) => {
        if (button.dataset.favoriteId !== adaptationId) return;
        const saved = isFavorite("adaptation", adaptationId);
        const title = button.closest(".adaptation-card")
            ?.textContent?.replace(/\s+/g, " ").trim() || "adaptation";
        button.innerHTML = saved ? "&#9733;" : "&#9734;";
        button.setAttribute("aria-label", saved
            ? `Remove ${title} from favorites`
            : `Add ${title} to favorites`);
    });
}

function renderFavoritePanel(direction, grid, emptyElement) {
    const favorites = getFavorites("adaptation")
        .filter((item) => item.direction === direction);
    grid.replaceChildren();
    emptyElement.hidden = favorites.length > 0;
    favorites.forEach((pair) => grid.appendChild(createCard(pair, direction)));
    observeCatalogCards(grid);
}

function renderAllFavoritePanels() {
    renderFavoritePanel("movie-to-game", movieToGameFavoritesGrid, movieToGameFavoritesEmpty);
    renderFavoritePanel("game-to-movie", gameToMovieFavoritesGrid, gameToMovieFavoritesEmpty);
}

function renderPage(direction, page) {
    const pairs = direction === "movie-to-game" ? movieToGamePairs : gameToMoviePairs;
    const grid = direction === "movie-to-game" ? movieToGameGrid : gameToMovieGrid;
    const pagination = direction === "movie-to-game"
        ? movieToGamePagination
        : gameToMoviePagination;
    const totalPages = Math.max(1, Math.ceil(pairs.length / cardsPerPage));
    const currentPage = Math.min(page, totalPages);

    if (direction === "movie-to-game") movieToGamePage = currentPage;
    else gameToMoviePage = currentPage;

    grid.replaceChildren();
    const start = (currentPage - 1) * cardsPerPage;
    pairs.slice(start, start + cardsPerPage).forEach((pair) => {
        grid.appendChild(createCard(pair, direction));
    });
    observeCatalogCards(grid);

    pagination.replaceChildren();
    for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) {
        const button = makeElement("button", pageNumber === currentPage ? "current" : "", String(pageNumber));
        button.type = "button";
        button.disabled = pageNumber === currentPage;
        if (pageNumber === currentPage) button.setAttribute("aria-current", "page");
        button.addEventListener("click", () => renderPage(direction, pageNumber));
        pagination.appendChild(button);
    }
}

async function initializeAdaptations() {
    statusElement.textContent = "Loading adaptations...";
    try {
        const [movieToGameResults, gameToMovieResults] = await Promise.all([
            loadSection(movieToGameAdaptations, "movie-to-game", movieToGameGrid),
            loadSection(gameToMovieAdaptations, "game-to-movie", gameToMovieGrid)
        ]);
        const equalCount = Math.min(movieToGameResults.length, gameToMovieResults.length);
        movieToGamePairs = movieToGameResults.slice(0, equalCount);
        gameToMoviePairs = gameToMovieResults.slice(0, equalCount);
        renderPage("movie-to-game", 1);
        renderPage("game-to-movie", 1);
        renderAllFavoritePanels();

        statusElement.textContent = equalCount
            ? ""
            : "Adaptations are temporarily unavailable.";
    } catch (error) {
        console.error(error);
        statusElement.textContent = "Adaptations are temporarily unavailable.";
    }
}

closeButton?.addEventListener("click", () => dialog.close());

dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
});

function setupFavoritesToggle(toggle, panel) {
    toggle?.addEventListener("click", () => {
        const isExpanded = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!isExpanded));
        toggle.textContent = isExpanded
            ? "Show favorite adaptations"
            : "Hide favorite adaptations";
        panel.hidden = isExpanded;
        if (!isExpanded) renderAllFavoritePanels();
    });
}

setupFavoritesToggle(movieToGameFavoritesToggle, movieToGameFavoritesPanel);
setupFavoritesToggle(gameToMovieFavoritesToggle, gameToMovieFavoritesPanel);

initializeAdaptations();