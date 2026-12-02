import { loadHeaderFooter } from "./utils.mjs";
import getMovies from "./movies.js";
import getGames from "./games.js";

loadHeaderFooter();

async function loadAboutImages() {
    const aboutImages = document.querySelector(".about-images");

    try {
        const [movie, game] = await Promise.all([
            getMovies(),
            getGames()
        ]);
        const movieResults = movie.results;
        const gameResults = game.results;
        const images = [];

        if (movieResults[0]?.poster_path) {
            images.push({
                src: `https://image.tmdb.org/t/p/w342${movieResults[1].poster_path}`,
                alt: movieResults[1].title,
            });
        }
        if (gameResults[0]?.background_image) {
            images.push({
                src: gameResults[0].background_image,
                alt: gameResults[0].name,
            });
        }
        if (movieResults[7]?.poster_path) {
            images.push({
                src: `https://image.tmdb.org/t/p/w342${movieResults[4].poster_path}`,
                alt: movieResults[4].title,
            });
        }

        if (images.length === 0) {
            throw new Error("The APIs returned no displayable images.");
        }

        images.forEach((item) => {
            const imageContainer = document.createElement("div");
            const img = document.createElement("img");
            const title = document.createElement("h3");

            imageContainer.classList.add("about-card");
            img.loading = "lazy";
            img.decoding = "async";
            img.src = item.src;
            img.alt = item.alt;

            title.textContent = item.alt;
            title.classList.add("about-title");

            imageContainer.appendChild(img);
            imageContainer.appendChild(title);
            aboutImages.appendChild(imageContainer);
        });
    } catch (error) {
        console.error("Unable to load the movie and game images.", error);
        aboutImages.textContent = "Movie and game images are temporarily unavailable.";
    }
}
loadAboutImages();

const dialogueBox = document.querySelector("#dilog");
const openFeed = document.querySelector("#openFeed");
const closeFeed = document.querySelector("#closeFeed");

openFeed.addEventListener("click", () => {
    dialogueBox.showModal();
})
closeFeed.addEventListener("click", () => {
    dialogueBox.close();
})

const form = document.querySelector("form");

if (form) {
    form.addEventListener("input", () => {
        const data = {
            name: document.querySelector("#fName").value,
            email: document.querySelector("#email").value,
            feedback: document.querySelector("#feedback").value
        };
        localStorage.setItem("formData", JSON.stringify(data));
    })

    const savedForm = JSON.parse(localStorage.getItem("formData"));
    if (savedForm) {
        const nameInput = document.querySelector("#fName");
        const emailInput = document.querySelector("#email");
        const feedbackInput = document.querySelector("#feedback");

        if (nameInput) nameInput.value = savedForm.name || "";
        if (emailInput) emailInput.value = savedForm.email || "";
        if (feedbackInput) feedbackInput.value = savedForm.feedback || "";
    }

    form.addEventListener("submit", () => {
        localStorage.removeItem("formData");
    })
}