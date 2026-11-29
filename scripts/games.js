import { loadHeaderFooter, rawg_url } from "./utils.mjs";

loadHeaderFooter();


export default async function getGames() {
    const response = await fetch(rawg_url);
    if (!response.ok) {
        throw new Error(`Game API request failed with status ${response.status}.`);
    }

    const data = await response.json();
    if (!Array.isArray(data.results)) {
        throw new Error("Game API response did not contain a results list.");
    }

    return data;
}