import { loadHeaderFooter, tmdb_url } from "./utils.mjs";

loadHeaderFooter();

export default async function getMovies() {
    const response = await fetch(tmdb_url);
    if (!response.ok) {
        throw new Error(`Movie API request failed with status ${response.status}.`);
    }

    const data = await response.json();
    if (!Array.isArray(data.results)) {
        throw new Error("Movie API response did not contain a results list.");
    }

    return data;
}