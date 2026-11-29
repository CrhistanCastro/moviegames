import {tmdbApiKey, rawgApiKey } from "./apis.js";

export const tmdb_url = `https://api.themoviedb.org/3/movie/popular?api_key=${tmdbApiKey}`;
export const rawg_url = `https://api.rawg.io/api/games?key=${rawgApiKey}`;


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
  const headerTemplate = await loadTemplate("./headerfooter/header.html");
  const footerTemplate = await loadTemplate("./headerfooter/footer.html");

  const headerElement = document.querySelector("#main-header");
  const footerElement = document.querySelector("#main-footer");

  renderWithTemplate(headerTemplate, headerElement);
  renderWithTemplate(footerTemplate, footerElement);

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