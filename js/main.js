document.addEventListener("DOMContentLoaded", () => {
    const progress = document.getElementById("readingProgress");

    const updateProgress = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        progress.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
    };

    addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    const menu = document.getElementById("mobileNav");

    document
        .getElementById("menuToggle")
        ?.addEventListener("click", () => menu.classList.toggle("active"));

    menu
        ?.querySelectorAll("a")
        .forEach((a) =>
            a.addEventListener("click", () => menu.classList.remove("active")),
        );

    const finalEnvelope = document.getElementById("finalEnvelope");

    finalEnvelope?.addEventListener("click", () => {
        if (finalEnvelope.disabled) return;

        finalEnvelope.classList.toggle("open");
        document.getElementById("finalLetter").classList.toggle("hidden");
    });

    const letters = [...document.querySelectorAll(".cipher-letter")],
        slots = [...document.querySelectorAll(".cipher-slot")];

    let placed = ["", "", "", ""];

    function resetCipher() {
        placed = ["", "", "", ""];

        slots.forEach((x) => {
            x.textContent = "";
            x.classList.remove("filled");
        });

        letters.forEach((x) => {
            x.classList.remove("used");
            x.dataset.used = "false";
        });

        document.getElementById("cipherSuccess").hidden = true;
        document.getElementById("cipherHint").dataset.i18n = "cipher_reset";

        document.getElementById("cipherHint").textContent =
            translations[
                document.documentElement.lang === "ar" ? "ar" : "en"
            ].cipher_reset;
    }

    function complete() {
        if (placed.join("") === "بحبك") {
            document.getElementById("cipherSuccess").hidden = false;
            document.getElementById("cipherHint").dataset.i18n = "cipher_done";

            document.getElementById("cipherHint").textContent =
                translations[
                    document.documentElement.lang === "ar" ? "ar" : "en"
                ].cipher_done;

            finalEnvelope.disabled = false;
            finalEnvelope.classList.remove("locked");

            finalEnvelope.querySelector(".envelope-label").textContent =
                translations[
                    document.documentElement.lang === "ar" ? "ar" : "en"
                ].open_letter;

        } else if (placed.every(Boolean)) {
            resetCipher();
        }
    }

    function place(letter, slotIndex = null) {
        if (letter.dataset.used === "true") return;

        let index = slotIndex === null ? placed.findIndex((x) => !x) : slotIndex;

        if (index < 0 || placed[index]) return;

        placed[index] = letter.dataset.char;
        slots[index].textContent = letter.dataset.char;
        slots[index].classList.add("filled");

        letter.dataset.used = "true";
        letter.classList.add("used");

        complete();
    }

    letters.forEach((letter) => {
        letter.dataset.used = "false";
        letter.setAttribute("draggable", "true");

        letter.addEventListener("click", () => place(letter));

        letter.addEventListener("dragstart", (e) => {
            e.dataTransfer.setData("text/plain", letter.dataset.id);
        });
    });

    slots.forEach((slot, index) => {
        slot.addEventListener("dragover", (e) => e.preventDefault());

        slot.addEventListener("drop", (e) => {
            e.preventDefault();

            const letter = letters.find(
                (x) => x.dataset.id === e.dataTransfer.getData("text/plain"),
            );

            if (letter) place(letter, index);
        });
    });
});



/* ==========================================
   SONG PLAYER + SYNCHRONIZED LYRICS
========================================== */

const audio = document.getElementById("ourSong");
const playBtn = document.getElementById("songPlayBtn");
const progress = document.getElementById("songProgress");

const currentTimeText = document.getElementById("songCurrentTime");
const durationText = document.getElementById("songDuration");

const lyricsPrevious = document.getElementById("lyricsPrevious");
const lyricsCurrent = document.getElementById("lyricsCurrent");
const lyricsNext = document.getElementById("lyricsNext");

if (
    audio &&
    playBtn &&
    progress &&
    currentTimeText &&
    durationText &&
    lyricsPrevious &&
    lyricsCurrent &&
    lyricsNext
) {

    const startAt = 140;

    
const lyrics = [
    { time: 14, text: "غار القمر من حبه فيا" },
    { time: 20, text: "خبى النهار عن البشر" },
    { time: 25, text: "والشمس مكسوفة من الغزل" },
    { time: 31, text: "بين النجوم اسمي اتشهر" },
    { time: 38, text: "غار القمر من حبه فيا" },
    { time: 44, text: "خبى النهار عن البشر" },
    { time: 50, text: "والشمس مكسوفة من الغزل" },
    { time: 55, text: "بين النجوم اسمي اتشهر" },
    { time: 62.5, text: "وسلام سلام لأيام زمان" },
    { time: 70, text: "وامانة عليك يا هوا" },
    { time: 74, text: "حب ينادينا يراهن علينا" },
    { time: 81, text: "يعلينا فوق للسما" },
    { time: 84.7, text: "وننسى اللي كان وأيام زمان" },
    { time: 92, text: "وامانة عليك يا هوا" },
    { time: 96, text: "احكي علينا اكتب أسامينا" },
    { time: 103, text: "للدنيا والناس كلها" },
    { time: 124, text: "ضحك البكى طبطب عليا" },
    { time: 129, text: "والصبر على الصبر صبر" },
    { time: 134.5, text: "واليأس يرقص من الأمل" },
    { time: 140, text: "لما الحبيب قلبه انتصر", special: true },
    { time: 147.3, text: "وسلام سلام لأيام زمان" },
    { time: 155, text: "وامانة عليك يا هوا" },
    { time: 158.5, text: "حب ينادينا يراهن علينا" },
    { time: 166, text: "يعلينا فوق للسما" },
    { time: 169.5, text: "وننسى اللي كان وأيام زمان" },
    { time: 177, text: "وامانة عليك يا هوا" },
    { time: 181, text: "احكي علينا اكتب أسامينا" },
    { time: 188.5, text: "للدنيا والناس كلها" }
];


    let currentIndex = -1;
    let startPositionSet = false;

    function formatSongTime(seconds) {
        if (!Number.isFinite(seconds)) return "0:00";

        const minutes = Math.floor(seconds / 60);
        const remaining = Math.floor(seconds % 60);

        return `${minutes}:${String(remaining).padStart(2, "0")}`;
    }

    function findCurrentLine(time) {
        let index = -1;

        for (let i = 0; i < lyrics.length; i++) {
            if (time >= lyrics[i].time) {
                index = i;
            } else {
                break;
            }
        }

        return index;
    }

    function updateLyrics(force = false) {
        const newIndex = findCurrentLine(audio.currentTime);

        if (newIndex === currentIndex && !force) return;

        currentIndex = newIndex;

        const previous = lyrics[currentIndex - 1];
        const current = lyrics[currentIndex];
        const next = lyrics[currentIndex + 1];

        lyricsPrevious.textContent = previous ? previous.text : "";
        lyricsNext.textContent = next ? next.text : "";

        lyricsCurrent.classList.remove("special-line");

        // Restart transition
        lyricsCurrent.classList.remove("lyrics-enter");

        void lyricsCurrent.offsetWidth;

        lyricsCurrent.textContent = current ? current.text : "";

        if (current && current.special) {
            lyricsCurrent.classList.add("special-line");
        }

        lyricsCurrent.classList.add("lyrics-enter");
    }

    function updatePlayer() {
        progress.value = audio.currentTime;

        currentTimeText.textContent = formatSongTime(
            audio.currentTime
        );

        updateLyrics();
    }

    // Load audio metadata
    audio.addEventListener("loadedmetadata", () => {

        progress.max = audio.duration;

        if (!startPositionSet) {
            audio.currentTime = Math.min(startAt, audio.duration);
            startPositionSet = true;
        }

        progress.value = audio.currentTime;

        currentTimeText.textContent = formatSongTime(
            audio.currentTime
        );

        durationText.textContent = formatSongTime(
            audio.duration
        );

        updateLyrics(true);
    });

    // Play / Pause
    playBtn.addEventListener("click", async () => {

        if (audio.paused) {
            try {
                await audio.play();
            } catch (error) {
                console.error("Audio playback failed:", error);
            }
        } else {
            audio.pause();
        }

    });

    audio.addEventListener("play", () => {
        playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        playBtn.setAttribute("aria-label", "إيقاف مؤقت");
    });

    audio.addEventListener("pause", () => {
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        playBtn.setAttribute("aria-label", "تشغيل الأغنية");
    });

    // Sync lyrics and progress
    audio.addEventListener("timeupdate", updatePlayer);
    audio.addEventListener("seeked", () => updatePlayer());

    // Seek
    progress.addEventListener("input", () => {
        audio.currentTime = Number(progress.value);
        updatePlayer();
    });

    // Audio ended
    audio.addEventListener("ended", () => {
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        playBtn.setAttribute("aria-label", "تشغيل الأغنية");
    });

}


/* ==========================================
   LOVE MEASURE — CANVAS BACKGROUND ENGINE
========================================== */

(() => {
    "use strict";

    const section = document.getElementById("love-measure");

    if (!section || section.dataset.lmInitialized === "true") return;

    section.dataset.lmInitialized = "true";

    const canvas = section.querySelector("#lm-canvas");
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) {
        console.error("Love Measure: Canvas not found.");
        return;
    }

    /* ==========================================
       HTML ELEMENTS
    ========================================== */

    const intro = section.querySelector('[data-screen="intro"]');
    const sceneScreen = section.querySelector('[data-screen="scene"]');
    const endingScreen = section.querySelector('[data-screen="ending"]');

    const bottom = section.querySelector(".lm-bottom");

    const startButton = section.querySelector("#lm-start");
    const backButton = section.querySelector("#lm-back");
    const nextButton = section.querySelector("#lm-next");

    const numberElement = section.querySelector("#lm-number");
    const titleElement = section.querySelector("#lm-title");
    const descriptionElement = section.querySelector("#lm-description");
    const endingElement = section.querySelector("#lm-ending");

    if (
        !intro || !sceneScreen || !endingScreen ||
        !bottom || !startButton || !backButton ||
        !nextButton || !numberElement || !titleElement ||
        !descriptionElement || !endingElement
    ) {
        console.error("Love Measure: One or more HTML elements are missing.");
        return;
    }

    /* ==========================================
       SCENE CONTENT
    ========================================== */

    const scenes = [
        {
            title: "قد الكون؟",
            text: `قد هالمساحات الضخمه اللي مش معروف إلها بداية من نهاية؟
قد كل المجرّات والنجوم والكواكب اللي لسه ما اكتشفت؟
قد كل هالعظمة والمعجزات الي فيه، الي محدش قادر يستوعبها؟

بتعرفي؟ مهما كان الكون كبير حبي إلك أكبر منه ومن اي وصف ممكن يخطر ببال حد.

وكل ما أفكر قديش الكون كبير، بستغرب كيف شخص واحد قدر ياخد كل هالمكان بقلبي وهو انتي.`
        },
        {
            title: "طيب قد البحار والمحيطات؟",
            text: `قد كل قطرة مي فيهم؟
قد امواجهم اللي بتوقفش، وقد عمقهم الي لحد هلقيت محدش قدر يكتشف 1 بالميه منهم؟
وقد امتدادهم اللي بخليكي تضلي تتطلعي فيه وما تملي وما تعرفي اخره وين؟

حتى البحر والمحيط، بكل هدوئهم وهيبتهم وكبرهم وضخامتهم، في إلهم شط بيوصلك لعندهم...

بس أنا كل يوم بلاقي بحبي إلك مساحة أكبر وبحاول اكتشف كيف ممكن اعبرلك عن حبي، وكل يوم بحس إنه لسه في كلام ومشاعر أكثر بدي أحكيلك إياها. بعتقد هيكتشفو البحار والمحيطات وانا لسه مش عارف كيف اخليكي تعرفي حبي الك`
        },
        {
            title: "طيب ممكن قد السما ونجومها؟",
            text: `قد كل نجمة بتلمع بالليل، وكل ضو بعيد بنشوفه من سنين؟
قد جمال السما لما تكون مليانة نجوم، وقد اللحظات اللي بتضلي تتأملي فيها؟
وقد كل مرة شفت القمر فيها وضليت سرحان فيه، وشايفك فيه؟

لو قدرت أعدّ كل نجمة بالسما، يمكن أوصل لرقم ضخم...

بس مستحيل أقدر أعدّ كل مرة خطرتي فيها ببالي، أو كل مرة ابتسمت فيها بس لأني تذكرتك.

ولو قلتلك إني بحبك بعدد كل نجمة بالسما، برضه مش هتكفي... لأن حتى السما بكل نجومها واسرارها وضخامتها بتقدرش توصف قديش بحبك.`
        },
        {
            title: "معقول قد الوقت؟",
            text: `قد كل ثانية مرّت من عمري؟
قد الأيام اللي راحت، والسنين اللي عشتها، والمستقبل المجهول؟
قد كل الوقت اللي ممكن يمر من أول عمري لآخره؟

الوقت بيمشي، والأيام بتتغير، وكل إشي حوالينا بيتغير...

بس في إشي واحد مش بس بضل زي ما هو، بالعكس، مع كل يوم وكل ثانية بيزيد أكتر، وهو حبي إلك.

ولو قضيت كل عمري معك، مستحيل أملّ منك، أو يقل حبي إلك بيوم من الأيام.`
        },
        {
            title: "طيب قد المطر؟",
            text: `طيب قد الشعور الحلو اللي بحسّه وقت المطر؟
قد هدوءه، وصوته، وريحته، وجمال السما والراحة الي بحسها وقت المطر؟

صح أنا بحب المطر، بس فش مقارنة بينك وبينه؛ أنا بحب الشعور اللي بيجيني وقت المطر، بس إنتِ بحبك كُلّك، بكل تفاصيلك.`
        },
        {
            title: "طيب بتعرفي شو أصعب إشي؟",
            text: `إني مهما حاولت أوصفلك قديش بحبك، ومهما اخترت كلمات، بحس إنها قليلة عليكِ.

لأنه في مشاعر أكبر من إنها تنحكى، وإنتِ عندي كل هالمشاعر بحبكككك.`
        }
    ];

    const endingText = `بتعرفي شو؟

بعد كل هالمقارنات، اكتشفت إنه فش إشي بالدنيا ممكن أقارن حبي إلك فيه...

الي خلق الكون بعظمته، زرع حبك بقلبي، وخلّى إشي جواي يكبر كل يوم أكثر من اللي قبله (حبك).

حبي إلك أعمق من أعماق البحار و المحيطات، وأكبر من كل المساحات اللي ممكن تتخيليها.

السما إلها قمر، وإنتِ قمري، والنور اللي بخلّي أيامي أحلى.

وأحلى أوقات حياتي هي الأوقات اللي بقضيها معك، واللحظات اللي بتكوني فيها.

وشعور المطر حلو، بس شعوري معك أحلى بكتيير... وبتمنى ييجي يوم تكوني فيه جنبي وتمطر.

لأنه كل إشي كنت أحكيلك إنه قدّه، إله حدود...
إلا حبي إلك، كل يوم بيكبر، وكل يوم بلاقي حالي بحبك أكثر من اليوم اللي قبله.

أنا مش بس بحبك...
أنا بعشقك، ومغرم فيكي، ودايب فيكي.

وبختارك إنتِ، بكل مرة، وبكل عمر وبكل كون وبكل وقت وبكل سما تكوني قمري وبكل بحر تكوني هدوئي`;

    /* ==========================================
       STATE
    ========================================== */

    let currentScene = -1;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let elapsed = 0;
    let lastTime = 0;
    let animationId = null;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const burgundy = "#681c36";
    const red = "#a52d50";
    const pink = "#e5a8ba";

    /* ==========================================
       PARTICLES
    ========================================== */

    const stars = Array.from({ length: 180 }, () => ({
        x: Math.random(),
        y: Math.random(),
        size: Math.random() * 1.5 + 0.4,
        alpha: Math.random() * 0.55 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 1.4 + 0.3
    }));

    const rain = Array.from({ length: 130 }, () => ({
        x: Math.random(),
        y: Math.random(),
        speed: Math.random() * 0.55 + 0.35,
        length: Math.random() * 17 + 9,
        alpha: Math.random() * 0.3 + 0.12
    }));

    /* ==========================================
       CANVAS SIZE
    ========================================== */

    function resizeCanvas() {
        const rect = section.getBoundingClientRect();

        width = rect.width;
        height = rect.height;

        if (!width || !height) return;

        dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        drawBackground();
    }

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(section);

    window.addEventListener("resize", resizeCanvas, {
        passive: true
    });

    /* ==========================================
       DRAWING HELPERS
    ========================================== */

    function clearCanvas() {
        ctx.clearRect(0, 0, width, height);

        ctx.fillStyle = "#080609";
        ctx.fillRect(0, 0, width, height);
    }

    function radialGlow(x, y, radius, color, opacity = 1) {
        const gradient = ctx.createRadialGradient(
            x, y, 0,
            x, y, radius
        );

        gradient.addColorStop(
            0,
            color.replace("OPACITY", opacity)
        );

        gradient.addColorStop(1, "rgba(0,0,0,0)");

        ctx.fillStyle = gradient;

        ctx.fillRect(
            x - radius,
            y - radius,
            radius * 2,
            radius * 2
        );
    }

    function drawStars(power = 1) {
        stars.forEach(star => {
            const twinkle = reducedMotion
                ? 0.8
                : 0.65 + Math.sin(
                    elapsed * star.speed + star.phase
                ) * 0.35;

            ctx.beginPath();

            ctx.arc(
                star.x * width,
                star.y * height,
                star.size,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(255,235,245,${star.alpha * twinkle * power})`;

            ctx.fill();
        });
    }

    /* ==========================================
       BACKGROUND 1 — GALAXY
    ========================================== */

    function drawGalaxy() {
        const cx = width * 0.5;
        const cy = height * 0.49;

        radialGlow(
            cx, cy,
            Math.max(width, height) * 0.65,
            "rgba(104,28,54,OPACITY)",
            0.55
        );

        radialGlow(
            cx, cy,
            Math.min(width, height) * 0.32,
            "rgba(165,45,80,OPACITY)",
            0.3
        );

        const rotation = reducedMotion ? 0 : elapsed * 0.035;

        for (let arm = 0; arm < 3; arm++) {
            for (let i = 0; i < 170; i++) {
                const t = i / 170;

                const angle =
                    t * Math.PI * 5 +
                    arm * Math.PI * 2 / 3 +
                    rotation;

                const radius = t * Math.min(width, height) * 0.4;

                const x = cx + Math.cos(angle) * radius;
                const y = cy + Math.sin(angle) * radius * 0.55;

                ctx.beginPath();

                ctx.arc(
                    x,
                    y,
                    0.6 + (1 - t) * 0.7,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle =
                    `rgba(229,168,186,${0.12 + (1 - t) * 0.48})`;

                ctx.fill();
            }
        }

        radialGlow(
            cx, cy, 45,
            "rgba(229,168,186,OPACITY)",
            0.8
        );

        drawStars(0.9);
    }

    /* ==========================================
       BACKGROUND 2 — OCEAN
    ========================================== */

    function drawOcean() {
        const horizon = height * 0.45;

        const sky = ctx.createLinearGradient(0, 0, 0, height);

        sky.addColorStop(0, "#09070b");
        sky.addColorStop(0.45, "#321323");
        sky.addColorStop(1, "#080609");

        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        radialGlow(
            width * 0.5,
            horizon,
            width * 0.55,
            "rgba(165,45,80,OPACITY)",
            0.3
        );

        const ocean = ctx.createLinearGradient(
            0, horizon, 0, height
        );

        ocean.addColorStop(0, "#40192c");
        ocean.addColorStop(0.5, "#1b0d19");
        ocean.addColorStop(1, "#080609");

        ctx.fillStyle = ocean;
        ctx.fillRect(0, horizon, width, height - horizon);

        for (let layer = 0; layer < 16; layer++) {
            const baseY = horizon + layer * height * 0.038;

            ctx.beginPath();

            for (let x = 0; x <= width; x += 5) {
                const wave =
                    Math.sin(
                        x * 0.009 +
                        elapsed * (0.8 + layer * 0.035) +
                        layer
                    ) * (5 + layer * 0.8);

                const y = baseY + wave;

                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }

            ctx.strokeStyle =
                `rgba(229,168,186,${0.07 + layer * 0.009})`;

            ctx.lineWidth = 1;
            ctx.stroke();
        }

        drawStars(0.3);
    }

    /* ==========================================
       BACKGROUND 3 — MOON
    ========================================== */

    function drawMoon() {
        const sky = ctx.createLinearGradient(0, 0, 0, height);

        sky.addColorStop(0, "#080609");
        sky.addColorStop(0.55, "#21101e");
        sky.addColorStop(1, "#4a1930");

        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        drawStars(1);

        const cx = width * 0.5;
        const cy = height * 0.42;
        const radius = Math.min(width, height) * 0.105;

        radialGlow(
            cx, cy,
            radius * 3.5,
            "rgba(229,168,186,OPACITY)",
            0.3
        );

        const moonGradient = ctx.createRadialGradient(
            cx - radius * 0.3,
            cy - radius * 0.3,
            radius * 0.1,
            cx, cy, radius
        );

        moonGradient.addColorStop(0, "#fff5f7");
        moonGradient.addColorStop(0.7, "#e5a8ba");
        moonGradient.addColorStop(1, "#a52d50");

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);

        ctx.fillStyle = moonGradient;
        ctx.fill();

        ctx.beginPath();

        ctx.arc(
            cx + radius * 0.43,
            cy - radius * 0.13,
            radius * 0.9,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#21101e";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);

        ctx.strokeStyle = "rgba(255,235,245,0.2)";
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    /* ==========================================
       BACKGROUND 4 — TIME
    ========================================== */

    function drawClock() {
        const cx = width * 0.5;
        const cy = height * 0.47;

        radialGlow(
            cx, cy,
            Math.min(width, height) * 0.45,
            "rgba(104,28,54,OPACITY)",
            0.35
        );

        const radius = Math.min(width, height) * 0.22;

        for (let i = 0; i < 5; i++) {
            ctx.beginPath();

            ctx.arc(
                cx, cy,
                radius + i * 17,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle = `rgba(229,168,186,${0.12 - i * 0.015})`;
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);

        ctx.strokeStyle = "rgba(229,168,186,0.55)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        for (let i = 0; i < 60; i++) {
            const angle = i * Math.PI / 30;

            const inner = radius - (i % 5 === 0 ? 12 : 5);
            const outer = radius - 1;

            ctx.beginPath();

            ctx.moveTo(
                cx + Math.sin(angle) * inner,
                cy - Math.cos(angle) * inner
            );

            ctx.lineTo(
                cx + Math.sin(angle) * outer,
                cy - Math.cos(angle) * outer
            );

            ctx.strokeStyle = "rgba(250,241,245,0.55)";
            ctx.lineWidth = i % 5 === 0 ? 1.5 : 0.7;
            ctx.stroke();
        }

        function hand(angle, length, lineWidth) {
            ctx.beginPath();

            ctx.moveTo(cx, cy);

            ctx.lineTo(
                cx + Math.sin(angle) * length,
                cy - Math.cos(angle) * length
            );

            ctx.strokeStyle = pink;
            ctx.lineWidth = lineWidth;
            ctx.lineCap = "round";
            ctx.stroke();
        }

        const minuteAngle = elapsed * 0.05;
        const secondAngle = elapsed * 0.5;

        hand(minuteAngle, radius * 0.63, 3);
        hand(secondAngle, radius * 0.85, 1);

        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);

        ctx.fillStyle = "#faf1f5";
        ctx.fill();
    }

    /* ==========================================
       BACKGROUND 5 — RAIN
    ========================================== */

    function drawRain() {
        const sky = ctx.createLinearGradient(0, 0, 0, height);

        sky.addColorStop(0, "#100b13");
        sky.addColorStop(0.6, "#28111f");
        sky.addColorStop(1, "#080609");

        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        radialGlow(
            width * 0.5,
            height * 0.58,
            width * 0.5,
            "rgba(104,28,54,OPACITY)",
            0.28
        );

        rain.forEach(drop => {
            if (!reducedMotion) {
                drop.y += drop.speed * 0.012;

                if (drop.y > 1.1) {
                    drop.y = -0.1;
                    drop.x = Math.random();
                }
            }

            const x = drop.x * width;
            const y = drop.y * height;

            ctx.beginPath();

            ctx.moveTo(x, y);
            ctx.lineTo(x - 2, y + drop.length);

            ctx.strokeStyle =
                `rgba(229,168,186,${drop.alpha})`;

            ctx.lineWidth = 1;
            ctx.stroke();
        });

        const ground = height * 0.82;

        const reflection = ctx.createLinearGradient(
            0, ground, 0, height
        );

        reflection.addColorStop(0, "rgba(165,45,80,0.15)");
        reflection.addColorStop(1, "rgba(8,6,9,0)");

        ctx.fillStyle = reflection;
        ctx.fillRect(0, ground, width, height - ground);

        for (let i = 0; i < 13; i++) {
            ctx.beginPath();

            ctx.ellipse(
                width * 0.5,
                ground + i * 9,
                25 + i * 13,
                1.5,
                0,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle =
                `rgba(229,168,186,${0.13 - i * 0.007})`;

            ctx.stroke();
        }
    }

    /* ==========================================
       BACKGROUND 6 — LIGHT & FEELINGS
    ========================================== */

    function drawFeelings() {
        const cx = width * 0.5;
        const cy = height * 0.48;

        radialGlow(
            cx, cy,
            width * 0.55,
            "rgba(104,28,54,OPACITY)",
            0.5
        );

        for (let i = 0; i < 9; i++) {
            const radius =
                Math.min(width, height) * (0.09 + i * 0.045);

            const rotation = reducedMotion
                ? 0
                : elapsed * (0.12 + i * 0.012);

            ctx.beginPath();

            ctx.ellipse(
                cx, cy,
                radius,
                radius * 0.38,
                rotation,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle =
                `rgba(229,168,186,${0.25 - i * 0.018})`;

            ctx.lineWidth = 1;
            ctx.stroke();
        }

        for (let i = 0; i < 65; i++) {
            const angle = i * 2.399 + elapsed * 0.12;
            const radius = i / 65 * Math.min(width, height) * 0.38;

            const x = cx + Math.cos(angle) * radius;
            const y = cy + Math.sin(angle) * radius * 0.65;

            ctx.beginPath();
            ctx.arc(x, y, 1.4, 0, Math.PI * 2);

            ctx.fillStyle = "rgba(229,168,186,0.5)";
            ctx.fill();
        }

        radialGlow(
            cx, cy, 45,
            "rgba(229,168,186,OPACITY)",
            0.85
        );

        drawStars(0.6);
    }

    /* ==========================================
       ENDING BACKGROUND
    ========================================== */

    function drawEnding() {
        const cx = width * 0.5;
        const cy = height * 0.48;

        radialGlow(
            cx, cy,
            Math.min(width, height) * 0.55,
            "rgba(104,28,54,OPACITY)",
            0.55
        );

        for (let i = 0; i < 12; i++) {
            const radius =
                25 + i * Math.min(width, height) * 0.033;

            const rotation = reducedMotion ? 0 : elapsed * 0.08;

            ctx.beginPath();

            ctx.arc(
                cx, cy,
                radius,
                rotation + i * 0.08,
                rotation + i * 0.08 + Math.PI * 1.65
            );

            ctx.strokeStyle =
                `rgba(229,168,186,${0.32 - i * 0.018})`;

            ctx.lineWidth = 1.2;
            ctx.stroke();
        }

        drawStars(0.8);
    }

    /* ==========================================
       BACKGROUND CONTROLLER
    ========================================== */

    function drawBackground() {
        if (!width || !height) return;

        clearCanvas();

        switch (currentScene) {
            case -1:
            case 0:
                drawGalaxy();
                break;

            case 1:
                drawOcean();
                break;

            case 2:
                drawMoon();
                break;

            case 3:
                drawClock();
                break;

            case 4:
                drawRain();
                break;

            case 5:
                drawFeelings();
                break;

            case 6:
                drawEnding();
                break;

            default:
                drawGalaxy();
        }
    }

    /* ==========================================
       ANIMATION
    ========================================== */

    function animate(timestamp) {
        if (!lastTime) lastTime = timestamp;

        const delta = Math.min(
            (timestamp - lastTime) / 1000,
            0.05
        );

        lastTime = timestamp;

        if (!reducedMotion) {
            elapsed += delta;
        }

        drawBackground();

        animationId = requestAnimationFrame(animate);
    }

    /* ==========================================
       SCREEN MANAGEMENT
    ========================================== */

    function showScreen(target) {
        [intro, sceneScreen, endingScreen].forEach(screen => {
            screen.classList.toggle("active", screen === target);
        });
    }

    /* ==========================================
       BUTTON LABELS
    ========================================== */

    function setNextButton(label, arrow = "←") {
        nextButton.innerHTML = `${label} <span>${arrow}</span>`;
        nextButton.hidden = false;
    }

    /* ==========================================
       SCENE UPDATE
    ========================================== */

    function updateScene() {
        const scene = scenes[currentScene];

        if (!scene) return;

        const language = (typeof currentLanguage !== "undefined" && currentLanguage === "en") ? "en" : "ar";
        const copy = translations[language];

        numberElement.textContent = language === "en"
            ? `${copy.lm_scene_label} ${String(currentScene + 1).padStart(2, "0")} / 06`
            : `${copy.lm_scene_label} ${String(currentScene + 1).padStart(2, "0")} / 06`;

        titleElement.textContent = copy.lm_scene_titles[currentScene] || scene.title;
        descriptionElement.textContent = copy.lm_scene_texts[currentScene] || scene.text;

        backButton.disabled = currentScene === 0;

        setNextButton(
            currentScene === scenes.length - 1
                ? copy.lm_last
                : copy.lm_continue
        );

        showScreen(sceneScreen);
        drawBackground();
    }

    /* ==========================================
       NAVIGATION
    ========================================== */

    function startExperience() {
        currentScene = 0;

        bottom.hidden = false;

        nextButton.hidden = false;
        backButton.disabled = true;

        updateScene();
    }

    function nextScene() {

        // إذا وصلنا للختام وضغطنا زر العودة
        if (currentScene === 6) {
            currentScene = -1;

            bottom.hidden = true;

            nextButton.hidden = false;
            backButton.disabled = true;

            const language = (typeof currentLanguage !== "undefined" && currentLanguage === "en") ? "en" : "ar";

            setNextButton(translations[language].lm_next);

            showScreen(intro);
            drawBackground();

            return;
        }

        if (currentScene < 0) return;

        // الانتقال بين المشاهد
        if (currentScene < scenes.length - 1) {
            currentScene++;
            updateScene();
            return;
        }

        // الانتقال إلى الختام
        currentScene = 6;

        const language = (typeof currentLanguage !== "undefined" && currentLanguage === "en") ? "en" : "ar";

        endingElement.textContent = translations[language].lm_ending_text || endingText;

        showScreen(endingScreen);

        backButton.disabled = false;

        // الزر يظل ظاهرًا في الختام
        setNextButton(translations[language].lm_restart);

        drawBackground();
    }

    function previousScene() {

        // الرجوع من الختام إلى المشهد السادس
        if (currentScene === 6) {
            currentScene = scenes.length - 1;

            updateScene();
            return;
        }

        // الرجوع للمشهد السابق
        if (currentScene > 0) {
            currentScene--;
            updateScene();
            return;
        }

        // الرجوع إلى شاشة البداية
        currentScene = -1;

        bottom.hidden = true;

        nextButton.hidden = false;
        backButton.disabled = true;

        showScreen(intro);

        drawBackground();
    }

    /* ==========================================
       BUTTON EVENTS
    ========================================== */

    startButton.addEventListener("click", startExperience);
    nextButton.addEventListener("click", nextScene);
    backButton.addEventListener("click", previousScene);

    document.addEventListener("rahaf:languageChanged", () => {
        if (currentScene >= 0 && currentScene < scenes.length) {
            updateScene();

        } else if (currentScene === 6) {
            const language = (typeof currentLanguage !== "undefined" && currentLanguage === "en") ? "en" : "ar";

            endingElement.textContent = translations[language].lm_ending_text || endingText;

            const copy = translations[language];

            setNextButton(copy.lm_restart);

            backButton.querySelector("span")?.replaceChildren(document.createTextNode(copy.lm_back));
        }
    });

    /* ==========================================
       INITIAL STATE
    ========================================== */

    currentScene = -1;

    bottom.hidden = true;

    nextButton.hidden = false;
    backButton.disabled = true;

    showScreen(intro);

    resizeCanvas();

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
    }

    animationId = requestAnimationFrame(animate);

    console.log("LOVE MEASURE initialized successfully.");

})();