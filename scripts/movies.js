import {loadHeaderFooter, tmdb_url, getFavorites, isFavorite, toggleFavorite, observeCatalogCards, formatDate} from "./utils.mjs";

loadHeaderFooter();

const moviesPerPage = 12;
const movieResultCache = new Map();

async function fetchMoviePage(page = 1, query = "") {
    const url = new URL(tmdb_url);
    url.pathname = query ? "/3/search/movie" : "/3/movie/popular";
    url.searchParams.set("page", page);
    if (query) {
        url.searchParams.set("query", query);
    } else {
        url.searchParams.delete("query");
    }

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Movie API request failed with status ${response.status}.`);
    }

    const data = await response.json();
    if (!Array.isArray(data.results)) {
        throw new Error("Movie API response did not contain a results list.");
    }
    return data;
}

export default async function getMovies(page = 4, query = "") {
    return fetchMoviePage(page, query);
}

async function fetchMovieResultsPage(page, query) {
    const cacheKey = query.trim().toLowerCase();
    let cache = movieResultCache.get(cacheKey);
    if (!cache) {
        cache = {
            results: [],
            nextApiPage: 1,
            apiTotalPages: Infinity,
            totalResults: 0,
            pending: null
        };
        movieResultCache.set(cacheKey, cache);
    }

    while (cache.results.length < page * moviesPerPage + 1
        && cache.nextApiPage <= cache.apiTotalPages) {
        if (cache.pending) {
            await cache.pending;
            continue;
        }

        const apiPage = cache.nextApiPage++;
        cache.pending = fetchMoviePage(apiPage, query).then((data) => {
            cache.apiTotalPages = Math.max(1, data.total_pages || 1);
            cache.totalResults = data.total_results || 0;
            cache.results.push(...data.results.filter((movie) => movie.poster_path));
        }).finally(() => {
            cache.pending = null;
        });
        await cache.pending;
    }

    return {
        results: cache.results.slice((page - 1) * moviesPerPage, page * moviesPerPage),
        total_results: cache.totalResults,
        total_pages: Math.max(1, Math.ceil(cache.results.length / moviesPerPage))
    };
}

async function getMovieDetails(id) {
    const url = new URL(tmdb_url);
    url.pathname = `/3/movie/${id}`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Movie details failed with status ${response.status}.`);
    }
    return response.json();
}

const grid = document.querySelector("#movie-grid");
const statusElement = document.querySelector("#movie-status");
const pagination = document.querySelector("#movie-pagination");
const favoritesGrid = document.querySelector("#movie-favorites-grid");
const favoritesEmpty = document.querySelector("#movie-favorites-empty");
const favoritesPanel = document.querySelector("#movie-favorites-panel");
const favoritesToggle = document.querySelector("#movie-favorites-toggle");
const searchForm = document.querySelector("#movie-search");
const dialog = document.querySelector("#movie-dialog");
const detailElement = document.querySelector("#movie-detail");
const closeButton = document.querySelector("#movie-dialog-close");
let movieListRequest = 0;
let movieDetailRequest = 0;
let currentPage = 1;
let currentQuery = "";
let totalPages = 1;

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function createMovieCard(movie) {
    const card = makeElement("article", "catalog-card");
    card.tabIndex = 0;

    const poster = makeElement("img");
    poster.loading = "lazy";
    poster.src = `https://image.tmdb.org/t/p/w500${movie.poster_path}`;
    poster.alt = `${movie.title} poster`;

    const favorite = makeElement("button", "favorite-star");
    favorite.type = "button";
    favorite.dataset.favoriteId = movie.id;
    favorite.dataset.favoriteTitle = movie.title;
    const saved = isFavorite("movie", movie.id);
    favorite.innerHTML = saved ? "&#9733;" : "&#9734;";
    favorite.setAttribute("aria-label", saved
        ? `Remove ${movie.title} from favorites`
        : `Add ${movie.title} to favorites`);
    favorite.addEventListener("click", (event) => {
        event.stopPropagation();
        try {
            toggleFavorite("movie", {
                id: movie.id,
                title: movie.title,
                poster_path: movie.poster_path,
                release_date: movie.release_date,
                vote_average: movie.vote_average
            });
            updateMovieFavoriteButtons(movie.id);
            renderFavorites();
        } catch (error) {
            console.error("Unable to update movie favorites.", error);
            statusElement.textContent = "Could not update favorites. Please try again.";
        }
    });

    card.append(poster, favorite);
    card.addEventListener("click", () => showMovieDetails(movie.id));
    card.addEventListener("keydown", (event) => {
        if (event.target !== card) return;
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            showMovieDetails(movie.id);
        }
    });
    return card;
}

function updateMovieFavoriteButtons(id) {
    document.querySelectorAll(".favorite-star[data-favorite-id]").forEach((button) => {
        if (button.dataset.favoriteId !== String(id)) return;
        const saved = isFavorite("movie", id);
        const title = button.dataset.favoriteTitle;
        button.innerHTML = saved ? "&#9733;" : "&#9734;";
        button.setAttribute("aria-label", saved
            ? `Remove ${title} from favorites`
            : `Add ${title} to favorites`);
    });
}

function renderMovies(movies) {
    grid.replaceChildren();
    movies.filter((movie) => movie.poster_path)
        .forEach((movie) => grid.appendChild(createMovieCard(movie)));
    observeCatalogCards(grid);
}

function renderFavorites() {
    const favorites = getFavorites("movie").filter((movie) => movie.poster_path);
    favoritesGrid.replaceChildren();
    favoritesEmpty.hidden = favorites.length > 0;
    favorites.forEach((movie) => favoritesGrid.appendChild(createMovieCard(movie)));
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
        button.addEventListener("click", () => loadMovies(page, currentQuery));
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

async function loadMovies(page = 1, query = "") {
    const requestId = ++movieListRequest;
    statusElement.textContent = "Loading movies...";
    try {
        const data = await fetchMovieResultsPage(page, query);
        if (requestId !== movieListRequest) return;
        currentPage = page;
        currentQuery = query;
        totalPages = Math.max(1, data.total_pages || 1);
        renderMovies(data.results);
        statusElement.textContent = grid.children.length ? "" : "No movies with posters found.";
        renderPagination();
    } catch (error) {
        if (requestId !== movieListRequest) return;
        console.error(error);
        statusElement.textContent = "Movies are temporarily unavailable.";
    }
}

async function showMovieDetails(id) {
    const requestId = ++movieDetailRequest;
    detailElement.textContent = "Loading details...";
    dialog.showModal();
    try {
        const movie = await getMovieDetails(id);
        if (requestId !== movieDetailRequest) return;

        const layout = makeElement("div", "detail-layout");
        const poster = makeElement("img");
        poster.src = movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : "https://placehold.co/500x750/252525/f5f5f5?text=No+Poster";
        poster.alt = `${movie.title} poster`;

        const content = makeElement("div");
        content.append(
            makeElement("h2", "", movie.title),
            makeElement("p", "", `Release: ${formatDate(movie.release_date)}`),
            makeElement("p", "", `Rating: ${movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}`),
            makeElement("p", "", `Genres: ${movie.genres?.map((genre) => genre.name).join(", ") || "Unavailable"}`),
            makeElement("p", "", movie.overview || "No description available.")
        );
        layout.append(poster, content);
        detailElement.replaceChildren(layout);
    } catch (error) {
        if (requestId !== movieDetailRequest) return;
        console.error(error);
        detailElement.textContent = "Movie details are temporarily unavailable.";
    }
}

searchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = document.querySelector("#movie-query").value.trim();
    loadMovies(1, query);
});

favoritesToggle?.addEventListener("click", () => {
    const isExpanded = favoritesToggle.getAttribute("aria-expanded") === "true";
    favoritesToggle.setAttribute("aria-expanded", String(!isExpanded));
    favoritesToggle.textContent = isExpanded ? "Show favorite movies" : "Hide favorite movies";
    favoritesPanel.hidden = isExpanded;
    if (!isExpanded) renderFavorites();
});

closeButton?.addEventListener("click", () => dialog.close());

if (grid && pagination && favoritesGrid && favoritesEmpty) {
    loadMovies();
}
