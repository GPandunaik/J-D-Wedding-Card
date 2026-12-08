function openMap() {
    window.open(
        "https://www.google.com/maps/search/?api=1&query=Sandur%2C%20Ballari%2C%20Karnataka",
        "_blank"
    );
}

function openDates() {
    alert("Wedding dates and events will be displayed here.");
}

let musicPlaying = false;

function toggleMusic() {

    if (!musicPlaying) {
        alert("Add your wedding background music to play here.");
        musicPlaying = true;
    } else {
        musicPlaying = false;
    }

}

function openMore() {
    alert("More wedding details coming soon!");
}