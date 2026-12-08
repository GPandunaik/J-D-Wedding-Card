
// =================================
// OPEN WEDDING INVITATION
// =================================

function openInvitation() {

    const envelope = document.getElementById("envelope");

    if (envelope) {
        envelope.classList.add("open");
    }

}


// =================================
// NAVIGATE TO NEXT WEDDING PAGE
// =================================

function openNextPage(event, page) {

    event.preventDefault();

    window.parent.postMessage({

        type: "WEDDING_NAVIGATE",
        page: page

    }, "*");

}

// Play wedding music from permanent parent iframe

function playWeddingMusic() {

    const musicFrame = window.parent.document.getElementById("musicFrame");

    if (musicFrame && musicFrame.contentWindow) {

        musicFrame.contentWindow.postMessage(
            "PLAY_MUSIC",
            "*"
        );

    } else {

        console.error("Music player not found");

    }

}
