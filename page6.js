
// ==========================================
// WEDDING PHOTO GALLERY
// Persistent IndexedDB Storage
// ==========================================

let currentSlide = 0;
let autoplayInterval = null;
let isAutoplayOn = true;
let isPlaying = false;

let photos = [];
let db = null;

const objectURLs = new Map();

// ==========================================
// DEFAULT PHOTOS
// ==========================================

const defaultPhotos = [
    {
        id: "default-1",
        url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
        caption: "The Grand Celebration"
    },
    {
        id: "default-2",
        url: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80",
        caption: "Traditional Rituals & Blessings"
    },
    {
        id: "default-3",
        url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80",
        caption: "Joyful Moments Together"
    },
    {
        id: "default-4",
        url: "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=80",
        caption: "A New Journey Begins"
    }
];

// ==========================================
// OPEN INDEXEDDB
// ==========================================

function openDatabase() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open("WeddingPhotoGalleryDB", 1);

        request.onupgradeneeded = function(event) {

            const database = event.target.result;

            if (!database.objectStoreNames.contains("gallery")) {
                database.createObjectStore("gallery", {
                    keyPath: "key"
                });
            }
        };

        request.onsuccess = function(event) {
            resolve(event.target.result);
        };

        request.onerror = function() {
            reject(request.error);
        };

    });
}

// ==========================================
// SAVE PHOTOS PERMANENTLY
// ==========================================

function savePhotos() {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction("gallery", "readwrite");

        const store = transaction.objectStore("gallery");

        store.put({
            key: "current",
            photos: photos
        });

        transaction.oncomplete = function() {
            resolve(true);
        };

        transaction.onerror = function() {
            reject(transaction.error);
        };

        transaction.onabort = function() {
            reject(transaction.error);
        };

    });
}

// ==========================================
// LOAD SAVED PHOTOS
// ==========================================

function loadPhotos() {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction("gallery", "readonly");

        const store = transaction.objectStore("gallery");

        const request = store.get("current");

        request.onsuccess = function() {

            if (request.result) {

                photos = request.result.photos || [];

            } else {

                photos = defaultPhotos.map(photo => ({ ...photo }));

            }

            resolve(photos);
        };

        request.onerror = function() {
            reject(request.error);
        };

    });
}

// ==========================================
// GET IMAGE URL
// ==========================================

function getPhotoURL(photo) {

    if (photo.blob) {

        if (!objectURLs.has(photo.id)) {

            objectURLs.set(
                photo.id,
                URL.createObjectURL(photo.blob)
            );
        }

        return objectURLs.get(photo.id);
    }

    return photo.url;
}

// ==========================================
// RELEASE REMOVED IMAGE URLS
// ==========================================

function cleanObjectURLs() {

    const activeIDs = new Set(
        photos.filter(photo => photo.blob).map(photo => photo.id)
    );

    for (const [id, url] of objectURLs.entries()) {

        if (!activeIDs.has(id)) {

            URL.revokeObjectURL(url);
            objectURLs.delete(id);
        }
    }
}

// ==========================================
// INITIALIZE GALLERY
// ==========================================

function initGallery() {

    const track = document.getElementById("carouselTrack");
    const dotsContainer = document.getElementById("paginationDots");

    if (!track || !dotsContainer) return;

    track.innerHTML = "";
    dotsContainer.innerHTML = "";

    if (photos.length === 0) {

        currentSlide = 0;

        const message = document.createElement("p");
        message.textContent = "No photos available. Upload photos to begin.";

        track.appendChild(message);

        updateCaption();
        stopAutoplay();

        return;
    }

    currentSlide = Math.max(
        0,
        Math.min(currentSlide, photos.length - 1)
    );

    photos.forEach((photo, index) => {

        const slide = document.createElement("div");

        slide.className = "slide";

        const img = document.createElement("img");

        img.src = getPhotoURL(photo);
        img.alt = photo.caption;

        img.onerror = function() {
            this.alt = "Unable to load this image";
        };

        slide.appendChild(img);
        track.appendChild(slide);

        const dot = document.createElement("button");

        dot.type = "button";
        dot.className = "dot";

        dot.setAttribute("aria-label", "Go to photo " + (index + 1));

        dot.onclick = () => goToSlide(index);

        dotsContainer.appendChild(dot);

    });

    updateCarousel();

    if (isAutoplayOn) {
        startAutoplay();
    }

    cleanObjectURLs();
}

// ==========================================
// UPDATE CAROUSEL
// ==========================================

function updateCarousel() {

    const track = document.getElementById("carouselTrack");

    if (!track || photos.length === 0) {
        updateCaption();
        return;
    }

    track.style.transform =
        `translateX(-${currentSlide * 100}%)`;

    const dots = document.querySelectorAll(
        "#paginationDots button"
    );

    dots.forEach((dot, index) => {

        dot.style.backgroundColor =
            index === currentSlide ? "#d4af37" : "#cbd5e1";

    });

    updateCaption();
}

// ==========================================
// UPDATE CAPTION
// ==========================================

function updateCaption() {

    const caption = document.getElementById("caption");

    if (!caption) return;

    caption.textContent = photos.length > 0
        ? photos[currentSlide].caption
        : "Upload your wedding photos";
}

// ==========================================
// NEXT / PREVIOUS
// ==========================================

function nextSlide() {

    if (photos.length === 0) return;

    currentSlide = (currentSlide + 1) % photos.length;

    updateCarousel();
}

function prevSlide() {

    if (photos.length === 0) return;

    currentSlide =
        (currentSlide - 1 + photos.length) % photos.length;

    updateCarousel();
}

function goToSlide(index) {

    if (index < 0 || index >= photos.length) return;

    currentSlide = index;

    updateCarousel();
}

// ==========================================
// AUTOPLAY
// ==========================================

function toggleAutoplay() {

    const button = document.getElementById("autoBtn");

    isAutoplayOn = !isAutoplayOn;

    if (isAutoplayOn) {

        startAutoplay();

        if (button) {
            button.textContent = "Auto-Slide: On";
        }

    } else {

        stopAutoplay();

        if (button) {
            button.textContent = "Auto-Slide: Off";
        }
    }
}

function startAutoplay() {

    stopAutoplay();

    if (!isAutoplayOn || photos.length <= 1) return;

    autoplayInterval = setInterval(nextSlide, 4000);
}

function stopAutoplay() {

    if (autoplayInterval !== null) {

        clearInterval(autoplayInterval);
        autoplayInterval = null;
    }
}

// ==========================================
// OPEN UPLOAD MODAL
// ==========================================

function openUploadModal() {

    const modal = document.getElementById("uploadModal");

    if (!modal) return;

    modal.classList.remove("hidden");

    renderUploadSlots();
}

// ==========================================
// CLOSE UPLOAD MODAL
// ==========================================

function closeUploadModal() {

    const modal = document.getElementById("uploadModal");

    if (modal) {
        modal.classList.add("hidden");
    }
}

// ==========================================
// DISPLAY PHOTO SLOTS
// ==========================================

function renderUploadSlots() {

    const container = document.getElementById("photoSlotsList");

    if (!container) return;

    container.innerHTML = "";

    if (photos.length === 0) {

        container.textContent = "No photos uploaded.";

        return;
    }

    photos.forEach((photo, index) => {

        const item = document.createElement("div");

        item.className = "photo-item";

        const img = document.createElement("img");

        img.src = getPhotoURL(photo);
        img.alt = photo.caption;

        const caption = document.createElement("span");

        caption.textContent =
            `Photo ${index + 1}: ${photo.caption}`;

        const removeButton = document.createElement("button");

        removeButton.type = "button";
        removeButton.textContent = "Remove";

        removeButton.onclick = () => removePhoto(index);

        item.appendChild(img);
        item.appendChild(caption);
        item.appendChild(removeButton);

        container.appendChild(item);

    });
}

// ==========================================
// UPLOAD MULTIPLE PHOTOS
// ==========================================

async function handlePhotoUpload(event) {

    const files = Array.from(event.target.files || []);

    if (files.length === 0) return;

    const validFiles = files.filter(file =>
        file.type.startsWith("image/")
    );

    if (validFiles.length === 0) {

        showToast("Please select valid image files");

        event.target.value = "";
        return;
    }

    const previousLength = photos.length;

    try {

        for (const file of validFiles) {

            photos.push({

                id: "upload-" + Date.now() + "-" +
                    Math.random().toString(36).slice(2),

                caption: file.name.replace(/\.[^/.]+$/, ""),

                blob: file

            });
        }

        await savePhotos();

        currentSlide = previousLength;

        renderUploadSlots();

        initGallery();

        showToast(validFiles.length + " photo(s) saved successfully");

    } catch (error) {

        console.error("Photo upload error:", error);

        photos.splice(previousLength);

        showToast("Unable to save photos. Storage may be full.");

    }

    event.target.value = "";
}

// ==========================================
// REMOVE PHOTO
// ==========================================

async function removePhoto(index) {

    if (index < 0 || index >= photos.length) return;

    const removedPhoto = photos[index];

    photos.splice(index, 1);

    try {

        await savePhotos();

        if (removedPhoto.blob && objectURLs.has(removedPhoto.id)) {

            URL.revokeObjectURL(objectURLs.get(removedPhoto.id));

            objectURLs.delete(removedPhoto.id);
        }

        if (photos.length === 0) {

            currentSlide = 0;

        } else if (currentSlide >= photos.length) {

            currentSlide = photos.length - 1;
        }

        renderUploadSlots();
        initGallery();

        showToast("Photo removed successfully");

    } catch (error) {

        console.error(error);

        photos.splice(index, 0, removedPhoto);

        renderUploadSlots();
        initGallery();

        showToast("Unable to remove photo");
    }
}

// ==========================================
// RESET TO DEFAULT PHOTOS
// ==========================================

async function resetPhotos() {

    const previousPhotos = photos;

    photos = defaultPhotos.map(photo => ({ ...photo }));

    currentSlide = 0;

    try {

        await savePhotos();

        cleanObjectURLs();

        renderUploadSlots();
        initGallery();

        showToast("Default wedding photos restored");

    } catch (error) {

        photos = previousPhotos;

        renderUploadSlots();
        initGallery();

        showToast("Unable to reset photos");
    }
}

// ==========================================
// TOAST MESSAGE
// ==========================================

let toastTimeout = null;

function showToast(message) {

    const toast = document.getElementById("toastMessage");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);
}

// ==========================================
// BACKGROUND MUSIC
// ==========================================

const bgAudio = new Audio(
    "https://www.bensound.com/bensound-music/bensound-tenderness.mp3"
);

bgAudio.loop = true;

async function toggleMusic() {

    if (!isPlaying) {

        try {

            await bgAudio.play();

            isPlaying = true;

            showToast("♫ Playing background melody");

        } catch (error) {

            showToast("Unable to play music");

        }

    } else {

        bgAudio.pause();

        isPlaying = false;

        showToast("♫ Music paused");
    }
}

// ==========================================
// PAGE INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", async function() {

    const bulkInput = document.getElementById("bulkPhotoInput");

    if (bulkInput) {

        bulkInput.addEventListener(
            "change",
            handlePhotoUpload
        );
    }

    try {

        if (!window.indexedDB) {
            throw new Error("IndexedDB is not supported");
        }

        db = await openDatabase();

        await loadPhotos();

        initGallery();

        renderUploadSlots();

        const autoButton = document.getElementById("autoBtn");

        if (autoButton) {
            autoButton.textContent = "Auto-Slide: On";
        }

        showToast("Wedding gallery loaded successfully");

    } catch (error) {

        console.error("Database initialization error:", error);

        photos = defaultPhotos.map(photo => ({ ...photo }));

        initGallery();

        showToast("Saved storage unavailable. Uploads may not persist.");
    }

});

// ==========================================
// CLEAN UP IMAGE URLS
// ==========================================

window.addEventListener("pagehide", function() {

    stopAutoplay();

    for (const url of objectURLs.values()) {
        URL.revokeObjectURL(url);
    }

    objectURLs.clear();

});
