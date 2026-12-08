/**
 * Save The Date | J ❤️ D
 * Scratch hearts, reveal date, confetti, music and navigation
 */

const state = {
    dayRevealed: false,
    monthRevealed: false,
    celebrated: false,
    isPlayingMusic: false,
    audioCtx: null,
    chimeInterval: null
};

/* Draw Heart Shape */
function traceHeartPath(ctx, w, h) {
    ctx.beginPath();

    ctx.moveTo(w * 0.5, h * 0.93);

    ctx.bezierCurveTo(
        w * 0.5, h * 0.93,
        w * 0.065, h * 0.64,
        w * 0.065, h * 0.32
    );

    ctx.bezierCurveTo(
        w * 0.065, h * 0.15,
        w * 0.19, h * 0.055,
        w * 0.315, h * 0.055
    );

    ctx.bezierCurveTo(
        w * 0.40, h * 0.055,
        w * 0.467, h * 0.105,
        w * 0.5, h * 0.175
    );

    ctx.bezierCurveTo(
        w * 0.533, h * 0.105,
        w * 0.60, h * 0.055,
        w * 0.685, h * 0.055
    );

    ctx.bezierCurveTo(
        w * 0.81, h * 0.055,
        w * 0.935, h * 0.15,
        w * 0.935, h * 0.32
    );

    ctx.bezierCurveTo(
        w * 0.935, h * 0.64,
        w * 0.5, h * 0.93,
        w * 0.5, h * 0.93
    );

    ctx.closePath();
}

/* Initialize Scratch Heart */
function initScratchHeart(canvasId, labelText, onRevealedCallback) {

    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d', {
        willReadFrequently: true
    });

    const w = canvas.width;
    const h = canvas.height;

    // Clip everything to heart shape
    ctx.save();

    traceHeartPath(ctx, w, h);
    ctx.clip();

    // Metallic Gold Gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);

    grad.addColorStop(0, '#e8c987');
    grad.addColorStop(0.28, '#d49b7e');
    grad.addColorStop(0.55, '#f0d69c');
    grad.addColorStop(0.82, '#c58b6e');
    grad.addColorStop(1, '#dfc07c');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Metallic Grain and Sparkles
    for (let i = 0; i < 420; i++) {

        const rx = Math.random() * w;
        const ry = Math.random() * h;

        ctx.fillStyle = Math.random() > 0.5
            ? 'rgba(255,255,255,0.22)'
            : 'rgba(120,75,45,0.12)';

        ctx.fillRect(rx, ry, 1.5, 1.5);
    }

    // Inner Heart Border
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.55)';

    traceHeartPath(ctx, w, h);
    ctx.stroke();

    // Scratch Text
    ctx.fillStyle = '#fffdf9';
    ctx.font = '600 13px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(95, 58, 32, 0.45)';
    ctx.shadowBlur = 4;

    ctx.fillText('SCRATCH', w / 2, h * 0.43);

    ctx.font = '500 11px Montserrat, sans-serif';
    ctx.fillText(labelText, w / 2, h * 0.57);

    ctx.restore();

    // Scratch Interaction State
    let isDrawing = false;
    let lastPoint = null;
    let checkCounter = 0;

    /* Get Mouse or Touch Coordinates */
    function getCoords(e) {

        const rect = canvas.getBoundingClientRect();

        const clientX = e.touches
            ? e.touches[0].clientX
            : e.clientX;

        const clientY = e.touches
            ? e.touches[0].clientY
            : e.clientY;

        return {
            x: (clientX - rect.left) * (w / rect.width),
            y: (clientY - rect.top) * (h / rect.height)
        };
    }

    /* Scratch Canvas */
    function scratchAt(pt) {

        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 26;

        ctx.beginPath();

        if (lastPoint) {

            ctx.moveTo(lastPoint.x, lastPoint.y);
            ctx.lineTo(pt.x, pt.y);

        } else {

            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
        }

        ctx.stroke();

        lastPoint = pt;

        // Check Progress
        checkCounter++;

        if (checkCounter % 8 === 0) {
            evaluateScratchProgress();
        }
    }

    /* Check How Much Is Scratched */
    function evaluateScratchProgress() {

        const imgData = ctx.getImageData(0, 0, w, h).data;

        let transparentPixels = 0;

        const totalSampled = imgData.length / 64;

        for (let i = 3; i < imgData.length; i += 64) {

            if (imgData[i] < 128) {
                transparentPixels++;
            }
        }

        const percentCleared =
            (transparentPixels / totalSampled) * 100;

        if (percentCleared > 68) {
            onRevealedCallback();
        }
    }

    /* Mouse Events */
    canvas.addEventListener('mousedown', (e) => {

        isDrawing = true;
        lastPoint = getCoords(e);

        scratchAt(lastPoint);
    });

    window.addEventListener('mousemove', (e) => {

        if (!isDrawing) return;

        scratchAt(getCoords(e));
    });

    window.addEventListener('mouseup', () => {

        isDrawing = false;
        lastPoint = null;
    });

    /* Touch Events */
    canvas.addEventListener('touchstart', (e) => {

        e.preventDefault();

        isDrawing = true;
        lastPoint = getCoords(e);

        scratchAt(lastPoint);

    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {

        e.preventDefault();

        if (!isDrawing) return;

        scratchAt(getCoords(e));

    }, { passive: false });

    canvas.addEventListener('touchend', () => {

        isDrawing = false;
        lastPoint = null;
    });
}

/* Mark Heart as Revealed */
function markHeartRevealed(which) {

    if (which === 'day' && !state.dayRevealed) {

        state.dayRevealed = true;

        document.getElementById('dayScratch')
            .classList.add('cleared');

        document.getElementById('daySlot')
            .classList.add('revealed');

    } else if (which === 'month' && !state.monthRevealed) {

        state.monthRevealed = true;

        document.getElementById('monthScratch')
            .classList.add('cleared');

        document.getElementById('monthSlot')
            .classList.add('revealed');
    }

    if (
        state.dayRevealed &&
        state.monthRevealed &&
        !state.celebrated
    ) {
        triggerFullCelebration();
    }
}

/* Reveal Date Button */
function revealDate() {

    markHeartRevealed('day');
    markHeartRevealed('month');

    if (!state.celebrated) {
        triggerFullCelebration();
    } else {
        launchConfetti();
    }
}

/* Full Celebration */
function triggerFullCelebration() {

    state.celebrated = true;

    document.getElementById('scratchHint').textContent =
        '❤️ We Cannot Wait To Celebrate With You ❤️';

    document.getElementById('revealedBanner')
        .classList.remove('hidden');

    const btn = document.getElementById('revealBtn');

    btn.innerHTML = '🎉 15 DEC 2026 Saved! 🎉';

    showToast('✨ Save the Date: 15 DEC 2026! ✨');

    launchConfetti();

    playCelebrationChime();
}

/* Confetti Animation */
function launchConfetti() {

    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');

    const card = document.getElementById('invitationCard');

    canvas.width = card.offsetWidth;
    canvas.height = card.offsetHeight;

    const colors = [
        '#c59b48',
        '#e6c88a',
        '#d48c84',
        '#f3cfc8',
        '#ffffff',
        '#b58938'
    ];

    const particles = Array.from({ length: 75 }, () => ({

        x: canvas.width * 0.5 + (Math.random() - 0.5) * 140,
        y: canvas.height * 0.45,

        vx: (Math.random() - 0.5) * 9,
        vy: (Math.random() - 1.2) * 10 - 2,

        size: Math.random() * 6 + 4,

        color: colors[Math.floor(Math.random() * colors.length)],

        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,

        isHeart: Math.random() > 0.65
    }));

    let frame = 0;

    function animate() {

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let active = false;

        particles.forEach(p => {

            p.x += p.vx;
            p.y += p.vy;

            p.vy += 0.24;
            p.vx *= 0.985;

            p.rotation += p.vRot;

            if (p.y < canvas.height + 20) {
                active = true;
            }

            ctx.save();

            ctx.translate(p.x, p.y);

            ctx.rotate((p.rotation * Math.PI) / 180);

            ctx.fillStyle = p.color;

            if (p.isHeart) {

                ctx.font = `${p.size + 6}px serif`;
                ctx.fillText('♥', -p.size / 2, p.size / 2);

            } else {

                ctx.fillRect(
                    -p.size / 2,
                    -p.size / 2,
                    p.size,
                    p.size * 0.6
                );
            }

            ctx.restore();
        });

        frame++;

        if (active && frame < 180) {

            requestAnimationFrame(animate);

        } else {

            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    animate();
}

/* Music Toggle */
function toggleMusic() {

    const audioEl = document.getElementById('weddingMusic');
    const btn = document.getElementById('btnMusic');

    if (state.isPlayingMusic) {

        state.isPlayingMusic = false;

        btn.classList.remove('music-playing');

        audioEl.pause();

        if (state.chimeInterval) {

            clearInterval(state.chimeInterval);
            state.chimeInterval = null;
        }

        showToast('🔇 Music Paused');

        return;
    }

    state.isPlayingMusic = true;

    btn.classList.add('music-playing');

    // Try MP3 first
    const playPromise = audioEl.play();

    if (playPromise !== undefined) {

        playPromise.then(() => {

            showToast('🎵 Playing Wedding Melody');

        }).catch(() => {

            startRomanticSynthMelody();

            showToast('🎵 Playing Romantic Chimes');
        });

    } else {

        startRomanticSynthMelody();
    }
}

/* Romantic Synthesized Music */
function startRomanticSynthMelody() {

    if (!state.audioCtx) {

        state.audioCtx = new (
            window.AudioContext ||
            window.webkitAudioContext
        )();
    }

    if (state.audioCtx.state === 'suspended') {
        state.audioCtx.resume();
    }

    const notes = [
        523.25, 659.25, 783.99, 659.25,
        493.88, 587.33, 739.99, 587.33,
        440.00, 523.25, 659.25, 523.25
    ];

    let step = 0;

    const playNote = () => {

        if (!state.isPlayingMusic) return;

        const now = state.audioCtx.currentTime;

        const osc = state.audioCtx.createOscillator();
        const gain = state.audioCtx.createGain();

        osc.type = 'sine';

        osc.frequency.setValueAtTime(
            notes[step % notes.length],
            now
        );

        gain.gain.setValueAtTime(0.001, now);

        gain.gain.exponentialRampToValueAtTime(
            0.08,
            now + 0.08
        );

        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + 1.4
        );

        osc.connect(gain);
        gain.connect(state.audioCtx.destination);

        osc.start(now);
        osc.stop(now + 1.45);

        step++;
    };

    playNote();

    state.chimeInterval = setInterval(playNote, 650);
}

/* Celebration Chime */
function playCelebrationChime() {

    try {

        if (!state.audioCtx) {

            state.audioCtx = new (
                window.AudioContext ||
                window.webkitAudioContext
            )();
        }

        const chord = [
            523.25,
            659.25,
            783.99,
            1046.50
        ];

        chord.forEach((freq, idx) => {

            const now =
                state.audioCtx.currentTime + idx * 0.09;

            const osc = state.audioCtx.createOscillator();
            const gain = state.audioCtx.createGain();

            osc.type = 'triangle';

            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.001, now);

            gain.gain.exponentialRampToValueAtTime(
                0.09,
                now + 0.05
            );

            gain.gain.exponentialRampToValueAtTime(
                0.0001,
                now + 1.2
            );

            osc.connect(gain);
            gain.connect(state.audioCtx.destination);

            osc.start(now);
            osc.stop(now + 1.25);
        });

    } catch (e) {
        // Safely ignore audio errors
    }
}

/* Open Modal */
function openModal(htmlContent) {

    document.getElementById('modalBody').innerHTML =
        htmlContent;

    document.getElementById('modalBackdrop')
        .classList.add('open');
}

/* Close Modal */
function closeModal() {

    document.getElementById('modalBackdrop')
        .classList.remove('open');
}

/* Close Modal When Clicking Outside */
function closeModalOnBackdrop(e) {

    if (e.target.id === 'modalBackdrop') {
        closeModal();
    }
}

/* Map Navigation */
function openMap() {

    openModal(`
        <div class="text-center">

            <span class="text-2xl">📍</span>

            <h3 class="font-serif-wedding text-2xl font-bold text-[#5c3e35] mt-1">
                Venue & Directions
            </h3>

            <p class="text-xs uppercase tracking-widest text-[#9b752b] font-semibold mt-1">
                The Royal Orchid Gardens
            </p>

            <p class="text-sm text-[#6d534b] mt-3 leading-relaxed">
                742 Rosewater Boulevard, Heritage Palace Grounds<br>
                Valet parking available at the Grand North Gate.
            </p>

            <div class="mt-4 p-4 rounded-2xl bg-[#f7ebe6] border border-[#c59b48]/30 flex flex-col items-center">

                <div class="text-xs font-medium text-[#5c3e35] mb-2">
                    📌 Coordinates: 12.9716° N, 77.5946° E
                </div>

                <a href="https://maps.google.com/?q=The+Royal+Orchid+Gardens"
                   target="_blank"
                   rel="noopener noreferrer"
                   class="inline-block px-5 py-2.5 rounded-full bg-[#7c5822] text-white text-xs font-semibold uppercase tracking-wider shadow hover:bg-[#5e4117] transition">

                    Open in Google Maps ↗

                </a>

            </div>

        </div>
    `);
}

/* Wedding Dates */
function openDates() {

    openModal(`
        <div class="text-center">

            <span class="text-2xl">📅</span>

            <h3 class="font-serif-wedding text-2xl font-bold text-[#5c3e35] mt-1">
                Wedding Itinerary
            </h3>

            <p class="text-xs uppercase tracking-widest text-[#9b752b] font-semibold mt-1">
                14 – 15 December 2026
            </p>

            <div class="mt-4 space-y-3 text-left">

                <div class="p-3 rounded-xl bg-[#fcf4ee] border border-[#c59b48]/25">

                    <div class="flex justify-between items-center">

                        <span class="font-serif-wedding font-bold text-base text-[#5c3e35]">
                            Welcome Sangeet & Cocktails
                        </span>

                        <span class="text-xs font-semibold text-[#9b752b]">
                            14 DEC • 7:00 PM
                        </span>

                    </div>

                    <p class="text-xs text-[#7d625a] mt-0.5">
                        Courtyard Lawn • Festive Ethnic Attire
                    </p>

                </div>

                <div class="p-3 rounded-xl bg-[#fcf4ee] border border-[#c59b48]/40">

                    <div class="flex justify-between items-center">

                        <span class="font-serif-wedding font-bold text-base text-[#5c3e35]">
                            The Wedding Ceremony
                        </span>

                        <span class="text-xs font-semibold text-[#9b752b]">
                            15 DEC • 6:00 PM
                        </span>

                    </div>

                    <p class="text-xs text-[#7d625a] mt-0.5">
                        Grand Pavilion • Formal / Traditional
                    </p>

                </div>

                <div class="p-3 rounded-xl bg-[#fcf4ee] border border-[#c59b48]/25">

                    <div class="flex justify-between items-center">

                        <span class="font-serif-wedding font-bold text-base text-[#5c3e35]">
                            Starlight Reception Dinner
                        </span>

                        <span class="text-xs font-semibold text-[#9b752b]">
                            15 DEC • 8:30 PM
                        </span>

                    </div>

                    <p class="text-xs text-[#7d625a] mt-0.5">
                        Crystal Ballroom • Dinner & Dancing
                    </p>

                </div>

            </div>

            <button onclick="downloadICS()"
                class="mt-4 w-full py-2.5 rounded-xl bg-[#c59b48] text-white text-xs font-semibold uppercase tracking-wider shadow hover:bg-[#a88136] transition">

                + Add 15 DEC to Calendar

            </button>

        </div>
    `);
}

/* More and RSVP */
function openMore() {

    openModal(`
        <div class="text-center">

            <span class="text-2xl text-[#d48c84]">♥</span>

            <h3 class="font-script text-4xl text-[#5c3e35]">
                J & D
            </h3>

            <p class="text-xs uppercase tracking-widest text-[#9b752b] font-semibold">
                Our Story & RSVP
            </p>

            <p class="font-serif-wedding italic text-base text-[#6d534b] mt-3 leading-relaxed">
                "Two souls with but a single thought, two hearts that beat as one."
            </p>

            <p class="text-xs text-[#7d625a] mt-2 leading-relaxed">
                Formal invitation to follow. Kindly let us know if you will be joining us to celebrate our forever!
            </p>

            <div class="mt-4 flex gap-2">

                <button onclick="confirmRSVP('Joyfully Accepts')"
                    class="flex-1 py-2.5 rounded-xl bg-[#7c5822] text-white text-xs font-semibold uppercase tracking-wider shadow">

                    Joyfully Accept ❤️

                </button>

                <button onclick="confirmRSVP('Warm Wishes')"
                    class="flex-1 py-2.5 rounded-xl border border-[#c59b48] text-[#7c5822] text-xs font-semibold uppercase tracking-wider">

                    Send Wishes 💌

                </button>

            </div>

        </div>
    `);
}

/* RSVP Response */
function confirmRSVP(response) {

    closeModal();

    showToast(`💌 Thank you! Recorded: ${response}`);

    launchConfetti();
}

/* Download Calendar Event */
function downloadICS() {

    const icsContent = [

        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Save The Date J & D//EN',
        'BEGIN:VEVENT',
        'DTSTART:20261215T180000',
        'DTEND:20261215T230000',
        'SUMMARY:Save the Date: J & D Wedding',
        'DESCRIPTION:Join us to celebrate the wedding of J & D!',
        'LOCATION:The Royal Orchid Gardens',
        'END:VEVENT',
        'END:VCALENDAR'

    ].join('\r\n');

    const blob = new Blob(
        [icsContent],
        { type: 'text/calendar;charset=utf-8' }
    );

    const link = document.createElement('a');

    link.href = URL.createObjectURL(blob);

    link.download = 'Save-The-Date-J-and-D.ics';

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    showToast('📅 Calendar invite downloaded!');
}

/* Toast Notification */
function showToast(msg) {

    const toast = document.getElementById('toastMsg');

    toast.textContent = msg;

    toast.classList.add('show');

    clearTimeout(toast._timer);

    toast._timer = setTimeout(() => {

        toast.classList.remove('show');

    }, 3000);
}

/* Initialize Scratch Hearts */
window.addEventListener('DOMContentLoaded', () => {

    initScratchHeart(
        'dayScratch',
        'DAY',
        () => markHeartRevealed('day')
    );

    initScratchHeart(
        'monthScratch',
        'MONTH',
        () => markHeartRevealed('month')
    );

});