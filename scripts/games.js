import { loadHeaderFooter, rawg_url, getFavorites, isFavorite, toggleFavorite, observeCatalogCards, formatDate } from "./utils.mjs";

loadHeaderFooter();

const gamesPerPage = 12;
const gamesApiPageSize = 20;
const popularGamesCacheKey = "popularGamesCache";
const popularGamesCacheDuration = 10 * 60 * 1000;
const gameResultCache = new Map();

function readPopularGamesCache() {
    try {
        const cached = JSON.parse(sessionStorage.getItem(popularGamesCacheKey));
        if (!cached || Date.now() - cached.savedAt > popularGamesCacheDuration
            || !Array.isArray(cached.results)) {
            return null;
        }
        return cached;
    } catch (error) {
        console.error("Unable to read cached popular games.", error);
        return null;
    }
}

function savePopularGamesCache(data) {
    try {
        sessionStorage.setItem(popularGamesCacheKey, JSON.stringify({
            savedAt: Date.now(),
            count: data.count || 0,
            results: data.results
                .filter((game) => game.background_image)
                .map(({ id, name, background_image, released, rating }) => ({
                    id,
                    name,
                    background_image,
                    released,
                    rating
                }))
        }));
    } catch (error) {
        console.error("Unable to cache popular games.", error);
    }
}

async function fetchGamePage(page = 1, query = "") {
    const url = new URL(rawg_url);
    url.searchParams.set("page", page);
    url.searchParams.set("page_size", gamesApiPageSize);
    if (query) {
        url.searchParams.set("search", query);
    } else {
        url.searchParams.delete("search");
    }

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Game API request failed with status ${response.status}.`);
    }

    const data = await response.json();
    if (!Array.isArray(data.results)) {
        throw new Error("Game API response did not contain a results list.");
    }
    if (page === 1 && !query) {
        savePopularGamesCache(data);
    }
    return data;
}

export default async function getGames(page = 1, query = "") {
    return fetchGamePage(page, query);
}

async function fetchGameResultsPage(page, query) {
    const cacheKey = query.trim().toLowerCase();
    let cache = gameResultCache.get(cacheKey);
    if (!cache) {
        const cachedPopularGames = cacheKey === "" ? readPopularGamesCache() : null;
        cache = {
            results: cachedPopularGames?.results || [],
            nextApiPage: cachedPopularGames ? 2 : 1,
            apiTotalPages: cachedPopularGames
                ? Math.max(1, Math.ceil(cachedPopularGames.count / gamesApiPageSize))
                : Infinity,
            totalResults: cachedPopularGames?.count || 0,
            pending: null
        };
        gameResultCache.set(cacheKey, cache);
    }

    while (cache.results.length < page * gamesPerPage + 1
        && cache.nextApiPage <= cache.apiTotalPages) {
        if (cache.pending) {
            await cache.pending;
            continue;
        }

        const apiPage = cache.nextApiPage++;
        cache.pending = fetchGamePage(apiPage, query).then((data) => {
            cache.apiTotalPages = Math.max(1, Math.ceil((data.count || 0) / gamesApiPageSize));
            cache.totalResults = data.count || 0;
            cache.results.push(...data.results.filter((game) => game.background_image));
        }).finally(() => {
            cache.pending = null;
        });
        await cache.pending;
    }

    return {
        results: cache.results.slice((page - 1) * gamesPerPage, page * gamesPerPage),
        total_results: cache.totalResults,
        total_pages: Math.max(1, Math.ceil(cache.results.length / gamesPerPage))
    };
}

async function getGameDetails(id) {
    const url = new URL(rawg_url);
    url.pathname = `/api/games/${id}`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Game details failed with status ${response.status}.`);
    }
    return response.json();
}

const grid = document.querySelector("#game-grid");
const statusElement = document.querySelector("#game-status");
const pagination = document.querySelector("#game-pagination");
const favoritesGrid = document.querySelector("#game-favorites-grid");
const favoritesEmpty = document.querySelector("#game-favorites-empty");
const favoritesPanel = document.querySelector("#game-favorites-panel");
const favoritesToggle = document.querySelector("#game-favorites-toggle");
const searchForm = document.querySelector("#game-search");
const dialog = document.querySelector("#game-dialog");
const detailElement = document.querySelector("#game-detail");
const closeButton = document.querySelector("#game-dialog-close");
let gameListRequest = 0;
let gameDetailRequest = 0;
let currentPage = 1;
let currentQuery = "";
let totalPages = 1;

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function createGameCard(game) {
    const card = makeElement("article", "catalog-card game-card");
    card.tabIndex = 0;

    const cover = makeElement("img");
    cover.loading = "lazy";
    cover.src = game.background_image;
    cover.alt = `${game.name} cover`;

    const cardInfo = makeElement("div", "catalog-card-info");
    cardInfo.append(makeElement("h3", "catalog-card-title", game.name));

    const favorite = makeElement("button", "favorite-star");
    favorite.type = "button";
    favorite.dataset.favoriteId = game.id;
    favorite.dataset.favoriteTitle = game.name;
    const saved = isFavorite("game", game.id);
    favorite.innerHTML = saved ? "&#9733;" : "&#9734;";
    favorite.setAttribute("aria-label", saved
        ? `Remove ${game.name} from favorites`
        : `Add ${game.name} to favorites`);
    favorite.addEventListener("click", (event) => {
        event.stopPropagation();
        try {
            toggleFavorite("game", {
                id: game.id,
                name: game.name,
                background_image: game.background_image,
                released: game.released,
                rating: game.rating
            });
            updateGameFavoriteButtons(game.id);
            renderFavorites();
        } catch (error) {
            console.error("Unable to update game favorites.", error);
            statusElement.textContent = "Could not update favorites. Please try again.";
        }
    });

    card.append(cover, cardInfo, favorite);
    card.addEventListener("click", () => showGameDetails(game.id));
    card.addEventListener("keydown", (event) => {
        if (event.target !== card) return;
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            showGameDetails(game.id);
        }
    });
    return card;
}

function updateGameFavoriteButtons(id) {
    document.querySelectorAll(".favorite-star[data-favorite-id]").forEach((button) => {
        if (button.dataset.favoriteId !== String(id)) return;
        const saved = isFavorite("game", id);
        const title = button.dataset.favoriteTitle;
        button.innerHTML = saved ? "&#9733;" : "&#9734;";
        button.setAttribute("aria-label", saved
            ? `Remove ${title} from favorites`
            : `Add ${title} to favorites`);
    });
}

function renderGames(games) {
    grid.replaceChildren();
    games.filter((game) => game.background_image)
        .forEach((game) => grid.appendChild(createGameCard(game)));
    observeCatalogCards(grid);
}

function renderFavorites() {
    const favorites = getFavorites("game").filter((game) => game.background_image);
    favoritesGrid.replaceChildren();
    favoritesEmpty.hidden = favorites.length > 0;
    favorites.forEach((game) => favoritesGrid.appendChild(createGameCard(game)));
    observeCatalogCards(favoritesGrid);
}

function renderPagination() {
    pagination.replaceChildren();
    if (totalPages <= 1) return;

    const addPageButton = (page, label = String(page), current = false) => {
        const button = makeElement("button", current ? "current" : "", label);
        button.type = "button";
        button.disabled = current;
        if (current) button.setAttribute("aria-current", "page");
        button.addEventListener("click", () => loadGames(page, currentQuery));
        pagination.appendChild(button);
    };

    if (currentPage > 1) addPageButton(currentPage - 1, "Previous");

    const startPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
    const endPage = Math.min(totalPages, startPage + 4);
    if (startPage > 1) {
        addPageButton(1);
        if (startPage > 2) pagination.appendChild(makeElement("span", "page-gap", "…"));
    }
    for (let page = startPage; page <= endPage; page += 1) {
        addPageButton(page, String(page), page === currentPage);
    }
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) pagination.appendChild(makeElement("span", "page-gap", "…"));
        addPageButton(totalPages);
    }

    if (currentPage < totalPages) addPageButton(currentPage + 1, "Next");
}

async function loadGames(page = 1, query = "") {
    const requestId = ++gameListRequest;
    statusElement.textContent = "Loading video games...";
    try {
        const data = await fetchGameResultsPage(page, query);
        if (requestId !== gameListRequest) return;
        currentPage = page;
        currentQuery = query;
        totalPages = Math.max(1, data.total_pages || 1);
        renderGames(data.results);
        statusElement.textContent = grid.children.length ? "" : "No games with covers found.";
        renderPagination();
    } catch (error) {
        if (requestId !== gameListRequest) return;
        console.error(error);
        statusElement.textContent = "Video games are temporarily unavailable.";
    }
}

async function showGameDetails(id) {
    const requestId = ++gameDetailRequest;
    detailElement.textContent = "Loading details...";
    dialog.showModal();
    try {
        const game = await getGameDetails(id);
        if (requestId !== gameDetailRequest) return;

        const layout = makeElement("div", "detail-layout");
        const cover = makeElement("img");
        cover.src = game.background_image
            || "https://placehold.co/500x750/252525/f5f5f5?text=No+Cover";
        cover.alt = `${game.name} cover`;

        const content = makeElement("div");
        const description = makeElement("p");
        description.textContent = game.description_raw || "No description available.";
        content.append(
            makeElement("h2", "", game.name),
            makeElement("p", "", `Release: ${formatDate(game.released)}`),
            makeElement("p", "", `Rating: ${game.rating ? game.rating.toFixed(1) : "N/A"}`),
            makeElement("p", "", `Genres: ${game.genres?.map((genre) => genre.name).join(", ") || "Unavailable"}`),
            makeElement("p", "", `Platforms: ${game.platforms?.map((item) => item.platform.name).join(", ") || "Unavailable"}`),
            description
        );
        layout.append(cover, content);
        detailElement.replaceChildren(layout);
    } catch (error) {
        if (requestId !== gameDetailRequest) return;
        console.error(error);
        detailElement.textContent = "Video game details are temporarily unavailable.";
    }
}

searchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = document.querySelector("#game-query").value.trim();
    loadGames(1, query);
});

favoritesToggle?.addEventListener("click", () => {
    const isExpanded = favoritesToggle.getAttribute("aria-expanded") === "true";
    favoritesToggle.setAttribute("aria-expanded", String(!isExpanded));
    favoritesToggle.textContent = isExpanded ? "Show favorite games" : "Hide favorite games";
    favoritesPanel.hidden = isExpanded;
    if (!isExpanded) renderFavorites();
});

closeButton?.addEventListener("click", () => dialog.close());

if (grid && pagination && favoritesGrid && favoritesEmpty) {
    loadGames();
}
