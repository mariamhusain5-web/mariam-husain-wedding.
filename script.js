
/* ==========================================
   MARIAM & HUSAIN WEDDING WEBSITE
   COMPLETE JAVASCRIPT
   GOOGLE SHEETS + WHATSAPP RSVP
========================================== */

(() => {
    "use strict";

    /* =====================================
       1. CONFIGURATION
    ===================================== */

    const scriptURL =
        "https://script.google.com/macros/s/AKfycbzjk9sctlUyNdO1c_kdmaCAGx1eFkG3pIAzUUnjvOKYoLOdWmy9l2kDXAMr3EiiMKAJ/exec";

    // Replace with the actual receiving WhatsApp number.
    // Indian number format: 91XXXXXXXXXX
    const WHATSAPP_NUMBER = "918435981465";


    /* ==========================================
       2. WEDDING COUNTDOWN
    ========================================== */

    const weddingDate =
        new Date("March 12, 2027 00:00:00").getTime();

    function updateCountdown() {

        const now = Date.now();
        const difference = weddingDate - now;

        if (difference <= 0) {

            const countdownContainer =
                document.querySelector(".countdown-container");

            if (countdownContainer) {
                countdownContainer.innerHTML =
                    "<h2>Our special day has arrived!</h2>";
            }

            return;
        }

        const days = Math.floor(
            difference / (1000 * 60 * 60 * 24)
        );

        const hours = Math.floor(
            (difference % (1000 * 60 * 60 * 24)) /
            (1000 * 60 * 60)
        );

        const minutes = Math.floor(
            (difference % (1000 * 60 * 60)) /
            (1000 * 60)
        );

        const seconds = Math.floor(
            (difference % (1000 * 60)) / 1000
        );

        const daysElement =
            document.getElementById("days");

        const hoursElement =
            document.getElementById("hours");

        const minutesElement =
            document.getElementById("minutes");

        const secondsElement =
            document.getElementById("seconds");

        if (daysElement) daysElement.textContent = days;
        if (hoursElement) hoursElement.textContent = hours;
        if (minutesElement) minutesElement.textContent = minutes;
        if (secondsElement) secondsElement.textContent = seconds;
    }

    updateCountdown();

    setInterval(updateCountdown, 1000);


    /* ==========================================
       3. RSVP FORM
       GOOGLE SHEETS + WHATSAPP
    ========================================== */

    const rsvpForm =
        document.getElementById("rsvpForm");

    if (rsvpForm) {

        rsvpForm.addEventListener("submit", async function(event) {

            event.preventDefault();

            const submitButton =
                rsvpForm.querySelector(
                    'button[type="submit"], input[type="submit"]'
                );

            const responseMessage =
                document.getElementById("responseMessage");

            const nameElement =
                document.getElementById("guestName");

            const attendanceElement =
                document.getElementById("attendance");

            const guestsElement =
                document.getElementById("guests");

            const messageElement =
                document.getElementById("message");


            /* =====================================
               READ FORM DATA
            ===================================== */

            const guestData = {

                name: nameElement
                    ? nameElement.value.trim()
                    : "",

                attendance: attendanceElement
                    ? attendanceElement.value
                    : "",

                guests: guestsElement
                    ? guestsElement.value
                    : "",

                message: messageElement
                    ? messageElement.value.trim()
                    : ""

            };


            /* =====================================
               VALIDATION
            ===================================== */

            if (!guestData.name || !guestData.attendance) {

                if (responseMessage) {
                    responseMessage.textContent =
                        "Please complete all required fields.";
                }

                return;
            }


            if (
                !/^\d{10,15}$/.test(WHATSAPP_NUMBER)
            ) {

                if (responseMessage) {
                    responseMessage.textContent =
                        "The WhatsApp receiving number has not been configured.";
                }

                return;
            }


            /* =====================================
               PREPARE WHATSAPP MESSAGE
            ===================================== */

            const whatsappMessage =

                "*MARIAM & HUSAIN* \n" +
                "*WEDDING RSVP* \n\n" +

                "*Guest Name:* " +
                guestData.name + "\n\n" +

                "*Attendance:* " +
                guestData.attendance + "\n\n" +

                "*Number of Guests:* " +
                (guestData.guests || "Not specified") + "\n\n" +

                "*Message:* " +
                (guestData.message || "No message") + "\n\n" +

                "*Wedding Date:* 12th March 2027\n" +

                "*Venue:* Haidery Jamaat Khana, Bhopal";


            const whatsappURL =
                "https://wa.me/" +
                WHATSAPP_NUMBER +
                "?text=" +
                encodeURIComponent(whatsappMessage);


            /* =====================================
               OPEN WHATSAPP IMMEDIATELY
               IMPORTANT FOR MOBILE POPUP SUPPORT
            ===================================== */

            const whatsappWindow =
                window.open(whatsappURL, "_blank");


            /* =====================================
               BUTTON LOADING STATE
            ===================================== */

            if (submitButton) {

                submitButton.disabled = true;

                if (submitButton.tagName === "INPUT") {
                    submitButton.value = "SUBMITTING...";
                } else {
                    submitButton.textContent = "SUBMITTING...";
                }
            }

            if (responseMessage) {
                responseMessage.textContent =
                    "Opening WhatsApp and submitting your RSVP...";
            }


            /* =====================================
               SEND RSVP TO GOOGLE SHEETS
            ===================================== */

            try {

                await fetch(scriptURL, {

                    method: "POST",

                    mode: "no-cors",

                    headers: {
                        "Content-Type": "text/plain;charset=utf-8"
                    },

                    body: JSON.stringify(guestData)

                });


                /* =====================================
                   SUCCESS MESSAGE
                ===================================== */

                if (responseMessage) {

                    responseMessage.textContent =
                        "Thank you, " + guestData.name +
                        "! Your RSVP request has been sent. Please press SEND in WhatsApp to complete your confirmation.";
                }


                /*
                   Do not reset or hide the form here.
                   Guests can review their details if needed.
                */


                if (!whatsappWindow) {

                    if (responseMessage) {

                        responseMessage.textContent =
                            "Your RSVP request was sent to the spreadsheet endpoint. Please allow pop-ups and try the WhatsApp confirmation again.";
                    }

                }

            }

            catch (error) {

                console.error(
                    "RSVP submission error:",
                    error
                );

                if (responseMessage) {

                    responseMessage.textContent =
                        "Unable to submit your RSVP. Please try again.";
                }

                // Close the unused WhatsApp tab if possible.
                if (whatsappWindow && !whatsappWindow.closed) {
                    whatsappWindow.close();
                }

            }

            finally {

                if (submitButton) {

                    submitButton.disabled = false;

                    if (submitButton.tagName === "INPUT") {
                        submitButton.value = "SUBMIT RSVP";
                    } else {
                        submitButton.textContent = "SUBMIT RSVP";
                    }
                }

            }

        });

    }


    /* ==========================================
       4. LIVE WEDDING WEATHER
       BHOPAL & UJJAIN
    ========================================== */

    async function loadWeddingWeather() {

        const cities = [

            {
                name: "bhopal",
                latitude: 23.2599,
                longitude: 77.4126
            },

            {
                name: "ujjain",
                latitude: 23.1765,
                longitude: 75.7885
            }

        ];


        function getWeatherDescription(code) {

            if (code === 0) return "CLEAR SKY";
            if (code === 1) return "MAINLY CLEAR";
            if (code === 2) return "PARTLY CLOUDY";
            if (code === 3) return "CLOUDY";

            if ([45, 48].includes(code))
                return "FOGGY";

            if ([51, 53, 55].includes(code))
                return "DRIZZLE";

            if ([61, 63, 65].includes(code))
                return "RAINY";

            if ([71, 73, 75, 77].includes(code))
                return "COLD";

            if ([80, 81, 82].includes(code))
                return "RAIN SHOWERS";

            if ([95, 96, 99].includes(code))
                return "THUNDERSTORMS";

            return "PARTLY CLOUDY";
        }


        function getClothingAdvice(
            minTemp,
            maxTemp,
            rainChance,
            weatherCode
        ) {

            const rainExpected =
                rainChance >= 50 ||
                [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99]
                    .includes(weatherCode);

            let advice = "";

            if (maxTemp >= 38) {

                advice =
                    "Very hot: Wear light cotton outfits and breathable fabrics.";

            } else if (maxTemp >= 34) {

                advice =
                    "Hot: Choose light, breathable and comfortable clothing.";

            } else if (minTemp <= 12) {

                advice =
                    "Cold: Carry a warm jacket or shawl and dress in layers.";

            } else if (minTemp <= 18) {

                advice =
                    "Cool: A light jacket or shawl is recommended.";

            } else if (maxTemp <= 24) {

                advice =
                    "Pleasant: Comfortable outfits with a light layer.";

            } else {

                advice =
                    "Mild: Choose comfortable, season-appropriate outfits.";

            }

            if (rainExpected) {

                advice +=
                    " Rain expected: Carry an umbrella and suitable footwear.";

            }

            return advice;
        }


        function updateTicker(city, weatherText, clothingAdvice) {

            const firstWeather =
                document.getElementById("ticker-" + city);

            const secondWeather =
                document.getElementById("ticker-" + city + "-copy");

            const firstClothing =
                document.getElementById("clothing-" + city);

            const secondClothing =
                document.getElementById("clothing-" + city + "-copy");

            if (firstWeather) {
                firstWeather.textContent = weatherText;
            }

            if (secondWeather) {
                secondWeather.textContent = weatherText;
            }

            if (firstClothing) {
                firstClothing.textContent = clothingAdvice;
            }

            if (secondClothing) {
                secondClothing.textContent = clothingAdvice;
            }
        }


        for (const city of cities) {

            try {

                const url = new URL(
                    "https://api.open-meteo.com/v1/forecast"
                );

                url.search = new URLSearchParams({

                    latitude: city.latitude,

                    longitude: city.longitude,

                    current: "temperature_2m,weather_code",

                    daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code",

                    timezone: "Asia/Kolkata",

                    forecast_days: "1"

                });

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error("Weather unavailable");
                }

                const data = await response.json();

                const currentTemp = Math.round(
                    data.current.temperature_2m
                );

                const currentCondition =
                    getWeatherDescription(
                        data.current.weather_code
                    );

                const minTemp = Math.round(
                    data.daily.temperature_2m_min[0]
                );

                const maxTemp = Math.round(
                    data.daily.temperature_2m_max[0]
                );

                const rainChance =
                    data.daily.precipitation_probability_max[0] ?? 0;

                const forecastCode =
                    data.daily.weather_code[0];

                const weatherText =
                    currentTemp + "°C | " +
                    currentCondition +
                    " | HIGH " + maxTemp + "°C" +
                    " / LOW " + minTemp + "°C";

                const clothingAdvice =
                    getClothingAdvice(
                        minTemp,
                        maxTemp,
                        rainChance,
                        forecastCode
                    );

                updateTicker(
                    city.name,
                    weatherText,
                    clothingAdvice
                );

                console.log(
                    city.name.toUpperCase() +
                    " weather updated successfully."
                );

            }

            catch (error) {

                console.error(
                    "Weather error for " + city.name,
                    error
                );

                updateTicker(
                    city.name,
                    "UPDATE UNAVAILABLE",
                    "Please check the local weather forecast."
                );

            }

        }

    }


    /* ==========================================
       5. AUTOMATIC WEATHER REFRESH
    ========================================== */

    loadWeddingWeather();

    setInterval(
        loadWeddingWeather,
        30 * 60 * 1000
    );

    document.addEventListener(
        "visibilitychange",
        function() {

            if (!document.hidden) {
                loadWeddingWeather();
            }

        }
    );


    /* ==========================================
       6. MARIAM & HUSAIN CONSTELLATION
       SOUND INTRO + TOUCH TO BEGIN
    ========================================== */

    (function () {

        function startConstellation() {

            const intro =
                document.getElementById("constellation-intro");

            const canvas =
                document.getElementById("star-canvas");

            const enterButton =
                document.getElementById("enter-invitation");

            const touchMessage =
                document.getElementById("star-touch-message");

            const soundIntro =
                document.getElementById("soundIntro");

            if (!intro || !canvas || !enterButton) return;

            const ctx = canvas.getContext("2d");

            if (!ctx) return;

            let width;
            let height;

            let stars = [];
            let shootingStars = [];

            let animationFrame;

            let lastShootingStar = 0;

            let isClosed = false;

            let celebrationStarted = false;

            let startTime = 0;

            const originalOverflow =
                document.body.style.overflow;

            document.body.style.overflow = "hidden";


            // SOUND INTRO MESSAGE

            if (soundIntro && touchMessage) {

                soundIntro.style.display = "flex";

                touchMessage.style.display = "none";

                setTimeout(function () {

                    if (!celebrationStarted && !isClosed) {

                        soundIntro.style.display = "none";

                        touchMessage.style.display = "block";

                    }

                }, 3000);

            } else if (touchMessage) {

                touchMessage.style.display = "block";

            }


            // START CELEBRATION

            function beginCelebration(event) {

                if (celebrationStarted || isClosed) return;

                if (
                    event &&
                    event.target instanceof Element &&
                    !event.target.closest("#constellation-intro")
                ) {
                    return;
                }

                celebrationStarted = true;

                startTime = performance.now();

                intro.classList.add("started");

                if (soundIntro) {
                    soundIntro.style.display = "none";
                }

                if (touchMessage) {
                    touchMessage.classList.add("message-hidden");
                }

                console.log(
                    "Mariam & Husain celebration has begun!"
                );

            }


            // CANVAS RESIZE

            function resizeCanvas() {

                const dpr = Math.min(
                    window.devicePixelRatio || 1,
                    2
                );

                width = window.innerWidth;
                height = window.innerHeight;

                canvas.width = width * dpr;
                canvas.height = height * dpr;

                canvas.style.width = width + "px";
                canvas.style.height = height + "px";

                ctx.setTransform(
                    dpr, 0, 0, dpr, 0, 0
                );

                createStars();
            }


            // BACKGROUND STARS

            function createStars() {

                stars = [];

                const totalStars = Math.min(
                    300,
                    Math.floor((width * height) / 3500)
                );

                for (let i = 0; i < totalStars; i++) {

                    stars.push({

                        x: Math.random() * width,

                        y: Math.random() * height,

                        radius: Math.random() * 1.3 + 0.3,

                        opacity: Math.random() * 0.65 + 0.2,

                        speed: Math.random() * 0.002 + 0.001

                    });

                }
            }


            // MILKY WAY

            function drawMilkyWay() {

                const glow = ctx.createRadialGradient(
                    width * 0.5,
                    height * 0.4,
                    10,
                    width * 0.5,
                    height * 0.4,
                    width * 0.65
                );

                glow.addColorStop(
                    0,
                    "rgba(100, 130, 170, 0.09)"
                );

                glow.addColorStop(
                    0.5,
                    "rgba(90, 115, 150, 0.035)"
                );

                glow.addColorStop(
                    1,
                    "rgba(0, 0, 0, 0)"
                );

                ctx.fillStyle = glow;

                ctx.fillRect(0, 0, width, height);
            }


            // SHOOTING STARS

            function createShootingStar() {

                shootingStars.push({

                    x: Math.random() * width * 0.8,

                    y: Math.random() * height * 0.45,

                    length: Math.random() * 65 + 35,

                    speed: Math.random() * 4 + 4,

                    opacity: 1,

                    angle: Math.PI / 5

                });

            }


            function drawShootingStars() {

                shootingStars.forEach(
                    function (star, index) {

                        const tailX =
                            star.x -
                            Math.cos(star.angle) *
                            star.length;

                        const tailY =
                            star.y -
                            Math.sin(star.angle) *
                            star.length;

                        const gradient =
                            ctx.createLinearGradient(
                                tailX,
                                tailY,
                                star.x,
                                star.y
                            );

                        gradient.addColorStop(
                            0,
                            "rgba(255, 220, 160, 0)"
                        );

                        gradient.addColorStop(
                            1,
                            `rgba(255, 239, 200, ${star.opacity})`
                        );

                        ctx.beginPath();

                        ctx.moveTo(tailX, tailY);

                        ctx.lineTo(star.x, star.y);

                        ctx.strokeStyle = gradient;

                        ctx.lineWidth = 1.3;

                        ctx.shadowBlur = 8;

                        ctx.shadowColor = "#ffe2a8";

                        ctx.stroke();

                        ctx.shadowBlur = 0;

                        ctx.beginPath();

                        ctx.arc(
                            star.x,
                            star.y,
                            1.7,
                            0,
                            Math.PI * 2
                        );

                        ctx.fillStyle = "#fff8e8";

                        ctx.fill();

                        star.x +=
                            Math.cos(star.angle) * star.speed;

                        star.y +=
                            Math.sin(star.angle) * star.speed;

                        star.opacity -= 0.008;

                        if (
                            star.opacity <= 0 ||
                            star.x > width + 100 ||
                            star.y > height + 100
                        ) {

                            shootingStars.splice(index, 1);

                        }

                    }
                );

            }


            // CONSTELLATION POINTS

            function getConstellationPoints() {

                return {

                    first: {
                        x: width * 0.34,
                        y: height * 0.39
                    },

                    second: {
                        x: width * 0.66,
                        y: height * 0.39
                    }

                };

            }


            // GLOWING STAR

            function drawMainStar(x, y, size, glow) {

                ctx.save();

                ctx.shadowBlur = glow;

                ctx.shadowColor = "#f7d99b";

                const gradient =
                    ctx.createRadialGradient(
                        x, y, 0,
                        x, y, size * 4
                    );

                gradient.addColorStop(0, "#ffffff");

                gradient.addColorStop(0.3, "#ffe9b8");

                gradient.addColorStop(
                    1,
                    "rgba(255,220,150,0)"
                );

                ctx.fillStyle = gradient;

                ctx.beginPath();

                ctx.arc(
                    x, y, size * 4,
                    0, Math.PI * 2
                );

                ctx.fill();

                ctx.fillStyle = "#fff9e9";

                ctx.beginPath();

                ctx.arc(
                    x, y, size,
                    0, Math.PI * 2
                );

                ctx.fill();

                ctx.restore();

            }


            // MAIN ANIMATION

            function animate(now) {

                if (isClosed) return;

                ctx.clearRect(0, 0, width, height);

                drawMilkyWay();

                stars.forEach(function (star) {

                    const twinkle =
                        0.55 +
                        Math.sin(now * star.speed) * 0.35;

                    ctx.beginPath();

                    ctx.arc(
                        star.x,
                        star.y,
                        star.radius,
                        0,
                        Math.PI * 2
                    );

                    ctx.fillStyle =
                        `rgba(255,245,220,${
                            star.opacity * twinkle
                        })`;

                    ctx.fill();

                });


                if (
                    now - lastShootingStar > 1800 &&
                    Math.random() < 0.035 &&
                    shootingStars.length < 2
                ) {

                    createShootingStar();

                    lastShootingStar = now;

                }

                drawShootingStars();


                if (!celebrationStarted) {

                    animationFrame =
                        requestAnimationFrame(animate);

                    return;

                }

                const elapsed = now - startTime;

                const points =
                    getConstellationPoints();


                if (elapsed > 1200) {

                    const appear = Math.min(
                        1,
                        (elapsed - 1200) / 1200
                    );

                    ctx.globalAlpha = appear;

                    drawMainStar(
                        points.first.x,
                        points.first.y,
                        2.5,
                        28
                    );

                    drawMainStar(
                        points.second.x,
                        points.second.y,
                        2.5,
                        28
                    );

                    ctx.globalAlpha = 1;

                }


                if (elapsed > 2500) {

                    const progress = Math.min(
                        1,
                        (elapsed - 2500) / 1800
                    );

                    const lineEnd =
                        points.first.x +
                        (
                            points.second.x -
                            points.first.x
                        ) * progress;

                    ctx.beginPath();

                    ctx.moveTo(
                        points.first.x,
                        points.first.y
                    );

                    ctx.lineTo(
                        lineEnd,
                        points.second.y
                    );

                    ctx.strokeStyle =
                        "rgba(224,194,135,0.8)";

                    ctx.lineWidth = 1;

                    ctx.shadowBlur = 10;

                    ctx.shadowColor = "#e4c987";

                    ctx.stroke();

                    ctx.shadowBlur = 0;

                }

                animationFrame =
                    requestAnimationFrame(animate);

            }


            // ENTER INVITATION

            function enterInvitation() {

                if (isClosed) return;

                isClosed = true;

                intro.classList.add("intro-hidden");

                document.body.style.overflow =
                    originalOverflow;

                cancelAnimationFrame(animationFrame);

                if (soundIntro) {
                    soundIntro.style.display = "none";
                }

                setTimeout(function () {

                    intro.style.display = "none";

                    shootingStars = [];

                    stars = [];

                }, 1900);

            }


            enterButton.addEventListener(
                "click",
                enterInvitation
            );


            // FIRST TOUCH / CLICK

            intro.addEventListener(
                "pointerdown",
                function(event) {

                    if (
                        event.button !== 0 &&
                        event.pointerType === "mouse"
                    ) {
                        return;
                    }

                    beginCelebration(event);

                }
            );

            intro.addEventListener(
                "click",
                function(event) {

                    if (!celebrationStarted) {
                        beginCelebration(event);
                    }

                }
            );


            // START ANIMATION

            window.addEventListener(
                "resize",
                resizeCanvas
            );

            resizeCanvas();

            animationFrame =
                requestAnimationFrame(animate);

        }


        if (document.readyState === "loading") {

            document.addEventListener(
                "DOMContentLoaded",
                startConstellation
            );

        } else {

            startConstellation();

        }

    })();


    /* ==========================================
       7. WEDDING BACKGROUND MUSIC
       AUTOPLAY + FIRST TOUCH + MUSIC BUTTON
    ========================================== */

    (function () {

        const music =
            document.getElementById("weddingMusic");

        const musicToggle =
            document.getElementById("musicToggle");

        const intro =
            document.getElementById("constellation-intro");

        const enterButton =
            document.getElementById("enter-invitation");

        if (!music) return;

        music.loop = true;

        music.volume = 0.35;

        let userStartedMusic = false;


        function updateMusicButton() {

            if (!musicToggle) return;

            musicToggle.textContent = music.paused
                ? "♫ Play Music"
                : "♫ Pause Music";

        }


        function removeInteractionListeners() {

            document.removeEventListener(
                "pointerdown",
                handleFirstInteraction,
                true
            );

            document.removeEventListener(
                "touchend",
                handleFirstInteraction,
                true
            );

            document.removeEventListener(
                "click",
                handleFirstInteraction,
                true
            );

            document.removeEventListener(
                "keydown",
                handleFirstInteraction,
                true
            );

        }


        function playWeddingMusic() {

            if (!music.paused) return;

            const playPromise = music.play();

            if (playPromise !== undefined) {

                playPromise
                    .then(function () {

                        userStartedMusic = true;

                        updateMusicButton();

                        removeInteractionListeners();

                        console.log(
                            "Wedding music is playing."
                        );

                    })
                    .catch(function (error) {

                        updateMusicButton();

                        console.log(
                            "Music playback blocked:",
                            error
                        );

                    });

            }

        }


        // AUTOPLAY ATTEMPT

        playWeddingMusic();


        // FIRST INTRO INTERACTION

        function handleFirstInteraction(event) {

            if (
                event.target instanceof Element &&
                event.target.closest("#musicToggle")
            ) {
                return;
            }

            if (
                intro &&
                !intro.classList.contains("started")
            ) {

                if (
                    event.target instanceof Element &&
                    event.target.closest("#constellation-intro")
                ) {

                    playWeddingMusic();

                }

                return;

            }

            if (!userStartedMusic && music.paused) {

                playWeddingMusic();

            }

        }


        document.addEventListener(
            "pointerdown",
            handleFirstInteraction,
            true
        );

        document.addEventListener(
            "touchend",
            handleFirstInteraction,
            true
        );

        document.addEventListener(
            "click",
            handleFirstInteraction,
            true
        );

        document.addEventListener(
            "keydown",
            handleFirstInteraction,
            true
        );


        // MUSIC WHEN ENTERING INVITATION

        if (enterButton) {

            enterButton.addEventListener(
                "click",
                function () {

                    if (!userStartedMusic && music.paused) {

                        playWeddingMusic();

                    }

                }
            );

        }


        // MUSIC PLAY / PAUSE BUTTON

        if (musicToggle) {

            musicToggle.addEventListener(
                "click",
                function (event) {

                    event.stopPropagation();

                    if (music.paused) {

                        playWeddingMusic();

                    } else {

                        music.pause();

                        updateMusicButton();

                    }

                }
            );

        }


        music.addEventListener(
            "play",
            function () {

                userStartedMusic = true;

                updateMusicButton();

                removeInteractionListeners();

            }
        );

        music.addEventListener(
            "pause",
            function () {

                updateMusicButton();

            }
        );

        music.addEventListener(
            "ended",
            function () {

                updateMusicButton();

            }
        );

        updateMusicButton();

    })();

})();
