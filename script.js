
// ==========================================
// MARIAM & HUSAIN WEDDING WEBSITE
// COMPLETE CORRECTED SCRIPT.JS
// ==========================================


// ==========================================
// 1. WEDDING COUNTDOWN
// ==========================================

const weddingDate = new Date("March 12, 2027 00:00:00").getTime();

function updateCountdown() {
    const now = Date.now();
    const difference = weddingDate - now;

    const days = document.getElementById("days");
    const hours = document.getElementById("hours");
    const minutes = document.getElementById("minutes");
    const seconds = document.getElementById("seconds");

    if (difference <= 0) {
        if (days) days.textContent = "00";
        if (hours) hours.textContent = "00";
        if (minutes) minutes.textContent = "00";
        if (seconds) seconds.textContent = "00";
        return;
    }

    const d = Math.floor(difference / (1000 * 60 * 60 * 24));
    const h = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const m = Math.floor((difference / (1000 * 60)) % 60);
    const s = Math.floor((difference / 1000) % 60);

    if (days) days.textContent = String(d).padStart(2, "0");
    if (hours) hours.textContent = String(h).padStart(2, "0");
    if (minutes) minutes.textContent = String(m).padStart(2, "0");
    if (seconds) seconds.textContent = String(s).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);


// ==========================================
// 2. RSVP FORM - GOOGLE SHEETS
// ==========================================

const scriptURL = "https://script.google.com/macros/s/AKfycbzjk9sctlUyNdO1c_kdmaCAGx1eFkG3pIAzUUnjvOKYoLOdWmy9l2kDXAMr3EiiMKAJ/exec";

const rsvpForm = document.getElementById("rsvpForm");

if (rsvpForm) {

    rsvpForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const guestName = document.getElementById("guestName");
        const attendance = document.getElementById("attendance");
        const guests = document.getElementById("guests");
        const message = document.getElementById("message");
        const responseMessage = document.getElementById("responseMessage");

        const guestData = {
            name: guestName ? guestName.value.trim() : "",
            attendance: attendance ? attendance.value : "",
            guests: guests ? guests.value : "",
            message: message ? message.value.trim() : ""
        };

        if (!guestData.name || !guestData.attendance) {
            if (responseMessage) {
                responseMessage.textContent =
                    "Please complete the required fields.";
            }
            return;
        }

        const submitButton = rsvpForm.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        const originalButtonText = submitButton
            ? (submitButton.tagName === "BUTTON"
                ? submitButton.textContent
                : submitButton.value)
            : "";

        if (submitButton) {
            submitButton.disabled = true;

            if (submitButton.tagName === "BUTTON") {
                submitButton.textContent = "Submitting...";
            } else {
                submitButton.value = "Submitting...";
            }
        }

        if (responseMessage) {
            responseMessage.textContent = "Submitting your response...";
        }

        try {

            await fetch(scriptURL, {
                method: "POST",
                mode: "no-cors",
                headers: {
                    "Content-Type": "text/plain;charset=utf-8"
                },
                body: JSON.stringify(guestData)
            });

            // no-cors responses are opaque. This means the browser
            // cannot verify whether Google Sheets saved the response.
            if (responseMessage) {
                responseMessage.textContent =
                    "Thank you! Your response has been submitted.";
            }

            rsvpForm.reset();

        } catch (error) {

            console.error("RSVP submission error:", error);

            if (responseMessage) {
                responseMessage.textContent =
                    "Something went wrong. Please try again.";
            }

        } finally {

            if (submitButton) {
                submitButton.disabled = false;

                if (submitButton.tagName === "BUTTON") {
                    submitButton.textContent = originalButtonText || "Submit RSVP";
                } else {
                    submitButton.value = originalButtonText || "Submit RSVP";
                }
            }
        }
    });
}


// ==========================================
// 3. WEATHER - BHOPAL & UJJAIN
// ==========================================

const weatherLocations = [
    {
        name: "Bhopal",
        latitude: 23.2599,
        longitude: 77.4126
    },
    {
        name: "Ujjain",
        latitude: 23.1765,
        longitude: 75.7885
    }
];

function getWeatherDescription(code) {

    if (code === 0) return "Clear Sky";
    if (code === 1) return "Mainly Clear";
    if (code === 2) return "Partly Cloudy";
    if (code === 3) return "Overcast";
    if ([45, 48].includes(code)) return "Foggy";
    if ([51, 53, 55].includes(code)) return "Drizzle";
    if ([56, 57].includes(code)) return "Freezing Drizzle";
    if ([61, 63, 65].includes(code)) return "Rain";
    if ([66, 67].includes(code)) return "Freezing Rain";
    if ([71, 73, 75, 77].includes(code)) return "Snow";
    if ([80, 81, 82].includes(code)) return "Rain Showers";
    if ([85, 86].includes(code)) return "Snow Showers";
    if (code === 95) return "Thunderstorm";
    if ([96, 99].includes(code)) return "Thunderstorm with Hail";

    return "Weather Update";
}

function getClothingSuggestion(temp, rainChance, code) {

    if (
        rainChance >= 50 ||
        [61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code)
    ) {
        return "Carry an umbrella or rain protection.";
    }

    if (temp < 15) {
        return "A warm outfit or light jacket is recommended.";
    }

    if (temp < 23) {
        return "A light jacket or comfortable outfit may be suitable.";
    }

    if (temp < 32) {
        return "Light and comfortable clothing is recommended.";
    }

    return "Choose breathable, lightweight clothing.";
}

async function loadWeddingWeather(location) {

    const city = location.name.toLowerCase();

    const ticker = document.getElementById("ticker-" + city);
    const tickerCopy = document.getElementById("ticker-" + city + "-copy");

    const clothing = document.getElementById("clothing-" + city);
    const clothingCopy = document.getElementById("clothing-" + city + "-copy");

    try {

        const url = new URL("https://api.open-meteo.com/v1/forecast");

        url.search = new URLSearchParams({
            latitude: location.latitude,
            longitude: location.longitude,
            current: "temperature_2m,weather_code",
            daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
            timezone: "Asia/Kolkata",
            forecast_days: "1"
        }).toString();

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather information unavailable.");
        }

        const data = await response.json();

        if (
            !data.current ||
            !data.daily ||
            !data.daily.temperature_2m_max ||
            !data.daily.temperature_2m_min
        ) {
            throw new Error("Incomplete weather information.");
        }

        const temperature = Math.round(data.current.temperature_2m);
        const weatherCode = data.current.weather_code;

        const maximum = Math.round(data.daily.temperature_2m_max[0]);
        const minimum = Math.round(data.daily.temperature_2m_min[0]);

        const rainChance =
            data.daily.precipitation_probability_max?.[0] ?? 0;

        const weatherDescription = getWeatherDescription(weatherCode);

        const weatherText =
            `${location.name}: ${temperature}°C | ${weatherDescription} | ` +
            `High ${maximum}°C / Low ${minimum}°C | Rain ${rainChance}%`;

        const clothingText =
            getClothingSuggestion(temperature, rainChance, weatherCode);

        if (ticker) ticker.textContent = weatherText;
        if (tickerCopy) tickerCopy.textContent = weatherText;

        if (clothing) clothing.textContent = clothingText;
        if (clothingCopy) clothingCopy.textContent = clothingText;

    } catch (error) {

        console.error(`${location.name} weather error:`, error);

        const unavailableText =
            `${location.name}: Weather currently unavailable`;

        const fallbackClothing =
            "Please check the weather before travelling.";

        if (ticker) ticker.textContent = unavailableText;
        if (tickerCopy) tickerCopy.textContent = unavailableText;

        if (clothing) clothing.textContent = fallbackClothing;
        if (clothingCopy) clothingCopy.textContent = fallbackClothing;
    }
}

async function loadAllWeddingWeather() {

    await Promise.all(
        weatherLocations.map(location => loadWeddingWeather(location))
    );
}

loadAllWeddingWeather();

// Refresh weather every 30 minutes.
setInterval(loadAllWeddingWeather, 30 * 60 * 1000);

// Refresh weather when the visitor returns to the page.
document.addEventListener("visibilitychange", function () {

    if (!document.hidden) {
        loadAllWeddingWeather();
    }
});


// ==========================================
// 4. CONSTELLATION STAR ANIMATION
// ==========================================

(function () {

    const intro = document.getElementById("constellation-intro");
    const canvas = document.getElementById("star-canvas");
    const enterButton = document.getElementById("enter-invitation");

    if (!intro || !canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let width = 0;
    let height = 0;

    let animationFrame = null;

    let stars = [];
    let shootingStars = [];

    let lastShootingStar = 0;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    function resizeCanvas() {

        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = Math.floor(width * pixelRatio);
        canvas.height = Math.floor(height * pixelRatio);

        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        createStars();
    }

    function createStars() {

        stars = [];

        const numberOfStars = Math.min(
            Math.floor((width * height) / 1800),
            350
        );

        for (let i = 0; i < numberOfStars; i++) {

            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 1.5 + 0.3,
                opacity: Math.random() * 0.7 + 0.2,
                speed: Math.random() * 0.015 + 0.003,
                phase: Math.random() * Math.PI * 2
            });
        }
    }

    function drawBackground() {

        const gradient = ctx.createLinearGradient(
            0, 0, width, height
        );

        gradient.addColorStop(0, "#080b1c");
        gradient.addColorStop(0.5, "#10142b");
        gradient.addColorStop(1, "#080b1c");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // Milky Way glow.
        const milkyWay = ctx.createRadialGradient(
            width * 0.5,
            height * 0.45,
            10,
            width * 0.5,
            height * 0.45,
            Math.max(width, height) * 0.7
        );

        milkyWay.addColorStop(0, "rgba(180, 160, 210, 0.10)");
        milkyWay.addColorStop(0.5, "rgba(120, 130, 190, 0.045)");
        milkyWay.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = milkyWay;
        ctx.fillRect(0, 0, width, height);
    }

    function drawStars(time) {

        stars.forEach(function (star) {

            const twinkle =
                Math.sin(time * star.speed + star.phase) * 0.35;

            const opacity = Math.max(
                0.1,
                Math.min(1, star.opacity + twinkle)
            );

            ctx.beginPath();

            ctx.arc(
                star.x,
                star.y,
                star.radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = `rgba(255, 245, 220, ${opacity})`;

            ctx.fill();
        });
    }

    function createShootingStar() {

        const startX = Math.random() * width;
        const startY = Math.random() * height * 0.55;

        shootingStars.push({
            x: startX,
            y: startY,
            length: Math.random() * 100 + 70,
            speed: Math.random() * 7 + 5,
            opacity: 1
        });
    }

    function drawShootingStars() {

        shootingStars.forEach(function (star) {

            const gradient = ctx.createLinearGradient(
                star.x,
                star.y,
                star.x - star.length,
                star.y - star.length * 0.45
            );

            gradient.addColorStop(
                0,
                `rgba(255,255,255,${star.opacity})`
            );

            gradient.addColorStop(
                1,
                "rgba(255,255,255,0)"
            );

            ctx.beginPath();

            ctx.moveTo(star.x, star.y);

            ctx.lineTo(
                star.x - star.length,
                star.y - star.length * 0.45
            );

            ctx.strokeStyle = gradient;
            ctx.lineWidth = 1.5;

            ctx.stroke();

            star.x += star.speed;
            star.y += star.speed * 0.45;
            star.opacity -= 0.012;
        });

        shootingStars = shootingStars.filter(
            star => star.opacity > 0
        );
    }

    function drawConstellation(time) {

        const centerX = width / 2;
        const centerY = height / 2;

        const firstStar = {
            x: centerX - Math.min(width * 0.16, 120),
            y: centerY - 20
        };

        const secondStar = {
            x: centerX + Math.min(width * 0.16, 120),
            y: centerY + 20
        };

        // Connecting line.
        ctx.beginPath();

        ctx.moveTo(firstStar.x, firstStar.y);
        ctx.lineTo(secondStar.x, secondStar.y);

        ctx.strokeStyle = "rgba(245, 223, 170, 0.35)";
        ctx.lineWidth = 1;

        ctx.stroke();

        // Glowing constellation stars.
        [firstStar, secondStar].forEach(function (star, index) {

            const pulse = Math.sin(time * 0.002 + index) * 2;

            const glow = ctx.createRadialGradient(
                star.x,
                star.y,
                1,
                star.x,
                star.y,
                25 + pulse
            );

            glow.addColorStop(0, "rgba(255,255,235,1)");
            glow.addColorStop(0.2, "rgba(255,235,180,0.8)");
            glow.addColorStop(1, "rgba(255,220,160,0)");

            ctx.beginPath();

            ctx.arc(
                star.x,
                star.y,
                25 + pulse,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = glow;
            ctx.fill();

            ctx.beginPath();

            ctx.arc(star.x, star.y, 3, 0, Math.PI * 2);

            ctx.fillStyle = "#fff4d4";
            ctx.fill();
        });
    }

    function animate(time) {

        if (!intro.isConnected || intro.classList.contains("intro-hidden")) {
            return;
        }

        drawBackground();
        drawStars(time);
        drawConstellation(time);

        if (time - lastShootingStar > 2200) {

            createShootingStar();

            lastShootingStar = time;
        }

        drawShootingStars();

        animationFrame = requestAnimationFrame(animate);
    }

    function startConstellation() {

        cancelAnimationFrame(animationFrame);

        resizeCanvas();

        animationFrame = requestAnimationFrame(animate);
    }

    // Resize canvas when screen dimensions change.
    window.addEventListener("resize", resizeCanvas);

    startConstellation();


    // ======================================
    // ENTER WEDDING INVITATION
    // ======================================

    let invitationEntered = false;

    function enterInvitation() {

        if (invitationEntered) return;

        invitationEntered = true;

        intro.classList.add("intro-hidden");

        document.body.style.overflow = "";

        cancelAnimationFrame(animationFrame);

        setTimeout(function () {

            intro.style.display = "none";

        }, 1000);
    }

    if (enterButton) {

        enterButton.addEventListener("click", enterInvitation);
    }

    // Keep the page from scrolling behind the intro.
    document.body.style.overflow = "hidden";

    // Expose function for other website interactions.
    window.enterWeddingInvitation = enterInvitation;

})();


// ==========================================
// 5. WEDDING MUSIC + STAR TOUCH INTERACTION
// ==========================================

(function () {

    const music = document.getElementById("weddingMusic");
    const musicToggle = document.getElementById("musicToggle");

    const intro = document.getElementById("constellation-intro");
    const enterButton = document.getElementById("enter-invitation");

    const starMessage = document.getElementById("star-touch-message");

    if (!music) return;

    music.loop = true;
    music.volume = 0.35;

    let userPausedMusic = false;
    let musicPlayRequest = null;
    let firstStarInteractionRecognized = false;


    // ======================================
    // UPDATE MUSIC BUTTON
    // ======================================

    function updateMusicButton() {

        if (!musicToggle) return;

        musicToggle.textContent = music.paused
            ? "♫ Play Music"
            : "♫ Pause Music";

        musicToggle.setAttribute(
            "aria-label",
            music.paused ? "Play wedding music" : "Pause wedding music"
        );
    }


    // ======================================
    // HIDE STAR MESSAGE
    // ======================================

    function hideStarMessage() {

        if (!starMessage) return;

        starMessage.classList.add("message-hidden");
    }


    // ======================================
    // PLAY WEDDING MUSIC
    // ======================================

    function playWeddingMusic() {

        if (userPausedMusic || !music.paused) {
            return;
        }

        // Prevent multiple simultaneous play requests.
        if (musicPlayRequest) {
            return;
        }

        try {

            musicPlayRequest = music.play();

            if (musicPlayRequest !== undefined) {

                musicPlayRequest
                    .then(function () {

                        updateMusicButton();

                    })
                    .catch(function (error) {

                        console.log("Music playback blocked:", error);

                        updateMusicButton();

                    })
                    .finally(function () {

                        musicPlayRequest = null;
                    });

            } else {

                musicPlayRequest = null;
                updateMusicButton();
            }

        } catch (error) {

            musicPlayRequest = null;

            console.log("Music playback error:", error);

            updateMusicButton();
        }
    }


    // ======================================
    // ATTEMPT AUTOPLAY ON WEBSITE LOAD
    // ======================================

    // Browsers may block autoplay until a visitor interacts.
    playWeddingMusic();


    // ======================================
    // STAR TOUCH / MOBILE SCROLL INTERACTION
    // ======================================

    function handleStarTouch(event) {

        if (firstStarInteractionRecognized) return;

        firstStarInteractionRecognized = true;

        // Hide the message only after an actual interaction.
        hideStarMessage();

        // Start music if it has not already started.
        if (!userPausedMusic && music.paused) {

            playWeddingMusic();
        }
    }

    if (intro) {

        // pointerdown detects finger touches, mouse clicks,
        // and the beginning of finger scrolling on the intro.
        intro.addEventListener(
            "pointerdown",
            handleStarTouch,
            { passive: true }
        );

        // Fallback for browsers that do not support Pointer Events.
        if (!("PointerEvent" in window)) {

            intro.addEventListener(
                "touchstart",
                handleStarTouch,
                { passive: true }
            );

            intro.addEventListener(
                "mousedown",
                handleStarTouch,
                { passive: true }
            );
        }
    }


    // ======================================
    // ENTER INVITATION BUTTON
    // ======================================

    if (enterButton) {

        enterButton.addEventListener("click", function () {

            hideStarMessage();

            if (!userPausedMusic && music.paused) {

                playWeddingMusic();
            }
        });
    }


    // ======================================
    // OTHER WEBSITE INTERACTIONS
    // ======================================

    function handleOtherInteraction(event) {

        if (
            event.target instanceof Element &&
            event.target.closest("#musicToggle")
        ) {
            return;
        }

        if (intro && intro.contains(event.target)) {
            return;
        }

        if (!userPausedMusic && music.paused) {

            playWeddingMusic();
        }
    }

    document.addEventListener(
        "pointerdown",
        handleOtherInteraction,
        { passive: true }
    );

    document.addEventListener("keydown", function () {

        if (!userPausedMusic && music.paused) {

            playWeddingMusic();
        }
    });


    // ======================================
    // MUSIC BUTTON - MANUAL PLAY / PAUSE
    // ======================================

    if (musicToggle) {

        musicToggle.addEventListener("click", function (event) {

            event.stopPropagation();

            if (music.paused) {

                userPausedMusic = false;

                playWeddingMusic();

            } else {

                userPausedMusic = true;

                music.pause();

                updateMusicButton();
            }
        });
    }


    // ======================================
    // KEEP MUSIC BUTTON SYNCHRONIZED
    // ======================================

    music.addEventListener("play", updateMusicButton);

    music.addEventListener("pause", updateMusicButton);

    music.addEventListener("ended", updateMusicButton);

    updateMusicButton();

})();


// ==========================================
// END OF MARIAM & HUSAIN WEDDING WEBSITE JS
// ==========================================
