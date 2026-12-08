const audio = document.getElementById("weddingSong");

let musicPlaying = false;


// MUSIC PLAY / PAUSE

function toggleMusic(button) {

    if (musicPlaying) {

        audio.pause();

        musicPlaying = false;

        document.getElementById("musicIcon").innerText = "♫";

    } else {

        audio.play().then(() => {

            musicPlaying = true;

            document.getElementById("musicIcon").innerText = "Ⅱ";

        }).catch(error => {

            console.log("Music error:", error);

            alert("Please check your song.mp3 file.");

        });

    }

}


// NAVIGATION

function showSection(id, button) {

    document.getElementById("home").classList.add("hidden");

    document.querySelectorAll(".section").forEach(section => {

        section.classList.add("hidden");

    });

    document.getElementById(id).classList.remove("hidden");

    document.querySelectorAll(".nav-item").forEach(item => {

        item.classList.remove("active");

    });

    button.classList.add("active");

    window.scrollTo(0, 0);

}


// SCROLL BUTTON

function scrollDown() {

    document.getElementById("home").classList.add("hidden");

    document.querySelectorAll(".section").forEach(section => {

        section.classList.add("hidden");

    });

    document.getElementById("dates").classList.remove("hidden");

    document.querySelectorAll(".nav-item").forEach(item => {

        item.classList.remove("active");

    });

    document.querySelectorAll(".nav-item")[1].classList.add("active");

    window.scrollTo(0, 0);

}


// GOOGLE MAPS

function openMap() {

    window.open(
        "https://www.google.com/maps/search/?api=1&query=Kudathini%2C+Karnataka",
        "_blank"
    );

}