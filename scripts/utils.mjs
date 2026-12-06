import {tmdbApiKey, rawgApiKey } from "./apis.js";

export const tmdb_url = `https://api.themoviedb.org/3/movie/popular?api_key=${tmdbApiKey}`;
export const rawg_url = `https://api.rawg.io/api/games?key=${rawgApiKey}`;

export function formatDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!match) return "Unavailable";

  const [, year, month, day] = match;
  const parsedDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (parsedDate.getUTCFullYear() !== Number(year)
    || parsedDate.getUTCMonth() !== Number(month) - 1
    || parsedDate.getUTCDate() !== Number(day)) {
    return "Unavailable";
  }

  return `${month}/${day}/${year}`;
}

export function getFavorites(type) {
  try {
    const storedFavorites = JSON.parse(localStorage.getItem(`${type}Favorites`));
    if (storedFavorites === null) return [];
    if (!Array.isArray(storedFavorites)) {
      throw new Error(`Stored ${type} favorites are not a list.`);
    }
    return storedFavorites;
  } catch (error) {
    console.error(`Unable to read ${type} favorites from local storage.`, error);
    return [];
  }
}

export function isFavorite(type, id) {
  return getFavorites(type).some((item) => item.id === id);
}

export function toggleFavorite(type, item) {
  const favorites = getFavorites(type);

  if (favorites.some((favorite) => favorite.id === item.id)) {
    const updated = favorites.filter((favorite) => favorite.id !== item.id);
    localStorage.setItem(`${type}Favorites`, JSON.stringify(updated));
    return false;
  }

  favorites.push(item);
  localStorage.setItem(`${type}Favorites`, JSON.stringify(favorites));
  return true;
}

let catalogCardObserver;

export function observeCatalogCards(container) {
  const cards = container.querySelectorAll(".catalog-card:not(.is-visible)");
  if (!("IntersectionObserver" in window)) {
    cards.forEach((card) => card.classList.add("is-visible"));
    return;
  }

  if (!catalogCardObserver) {
    catalogCardObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
  }

  cards.forEach((card) => catalogCardObserver.observe(card));
}

export function renderWithTemplate(template, parentElement, data, callback) {
  parentElement.innerHTML = template;
  if (callback) {
    callback(data);
  }
}

export async function loadTemplate(path) {
  const res = await fetch(path);
  const template = await res.text();
  return template;
}

export async function loadHeaderFooter() {
  const projectRoot = new URL("../", import.meta.url);
  const headerTemplate = await loadTemplate(new URL("../headerfooter/header.html", import.meta.url));
  const footerTemplate = await loadTemplate(new URL("../headerfooter/footer.html", import.meta.url));

  const headerElement = document.querySelector("#main-header");
  const footerElement = document.querySelector("#main-footer");

  renderWithTemplate(headerTemplate, headerElement);
  renderWithTemplate(footerTemplate, footerElement);

  [headerElement, footerElement].forEach((container) => {
    container.querySelectorAll("[href^='/'], [src^='/']").forEach((element) => {
      ["href", "src"].forEach((attribute) => {
        const path = element.getAttribute(attribute);
        if (path?.startsWith("/") && !path.startsWith("//")) {
          element.setAttribute(attribute, new URL(path.slice(1), projectRoot).href);
        }
      });
    });
  });

  const navButton = document.querySelector('#nav-button');
  const navBar = document.querySelector('#nav-bar');

  navButton.addEventListener('click', () => {
      navButton.classList.toggle('show');
      navBar.classList.toggle('show');
  });

  const currentYear = new Date().getFullYear();

  const yearSpan = document.getElementById('currentyear');
  if (yearSpan) {
      yearSpan.textContent = `© ${currentYear}`;
  }
}