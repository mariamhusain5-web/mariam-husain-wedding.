
/* =========================================
   MARIAM & HUSAIN
   COMPLETE WEBSITE JAVASCRIPT
   WHATSAPP RSVP VERSION
========================================= */

(() => {
    "use strict";

    /* =====================================
       1. COUNTDOWN
    ===================================== */

    const weddingDate = new Date("March 12, 2027 00:00:00").getTime();

    function updateCountdown() {
        const now = new Date().getTime();
        const distance = weddingDate - now;

        const days = Math.max(0, Math.floor(distance / (1000 * 60 * 60 * 24)));
        const hours = Math.max(0, Math.floor(
            (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
        ));
        const minutes = Math.max(0, Math.floor(
            (distance % (1000 * 60 * 60)) / (1000 * 60)
        ));
        const seconds = Math.max(0, Math.floor(
            (distance % (1000 * 60)) / 1000
        ));

        const elements = {
            days: document.getElementById("days"),
            hours: document.getElementById("hours"),
            minutes: document.getElementById("minutes"),
            seconds: document.getElementById("seconds")
        };

        if (elements.days) elements.days.textContent = days;
        if (elements.hours) elements.hours.textContent = hours;
        if (elements.minutes) elements.minutes.textContent = minutes;
        if (elements.seconds) elements.seconds.textContent = seconds;
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);


    /* =====================================
       2. WHATSAPP RSVP
    ===================================== */

    const WHATSAPP_NUMBER = "918435981465";

    const rsvpForm = document.getElementById("rsvpForm");

    if (rsvpForm) {
        rsvpForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const guestName = document.getElementById("guestName");
            const attendance = document.getElementById("attendance");
            const guests = document.getElementById("guests");
            const message = document.getElementById("message");
            const responseMessage = document.getElementById("responseMessage");

            const name = guestName ? guestName.value.trim() : "";
            const attending = attendance ? attendance.value : "";
            const guestCount = guests ? guests.value : "";
            const personalMessage = message ? message.value.trim() : "";

            if (!name || !attending || !guestCount) {
                if (responseMessage) {
                    responseMessage.textContent =
                        "Please fill in all required fields.";
                }
                return;
            }

            if (!/^\d{10,15}$/.test(WHATSAPP_NUMBER)) {
                if (responseMessage) {
                    responseMessage.textContent =
                        "WhatsApp number is not configured correctly.";
                }
                return;
            }

            const whatsappMessage = [
                "*MARIAM & HUSAIN*",
                "*WEDDING RSVP*",
                "",
                "*Guest Name:* " + name,
                "*Attendance:* " + attending,
                "*Number of Guests:* " + guestCount,
                "",
                "*Personal Message:*",
                personalMessage || "No additional message."
            ].join("\n");

            const whatsappURL =
                "https://wa.me/" +
                WHATSAPP_NUMBER +
                "?text=" +
                encodeURIComponent(whatsappMessage);

            if (responseMessage) {
                responseMessage.textContent = "Opening WhatsApp...";
            }

            const whatsappWindow = window.open(
                whatsappURL,
                "_blank"
            );

            // Fallback for browsers that block new tabs.
            if (!whatsappWindow) {
                window.location.href = whatsappURL;
            }

            const submitButton = rsvpForm.querySelector(
                'button[type="submit"], input[type="submit"]'
            );

            if (submitButton) {
                const originalText =
                    submitButton.textContent || submitButton.value;

                if (submitButton.tagName === "INPUT") {
                    submitButton.value = "OPENING WHATSAPP...";
                } else {
                    submitButton.textContent = "OPENING WHATSAPP...";
                }

                setTimeout(() => {
                    if (submitButton.tagName === "INPUT") {
                        submitButton.value = originalText;
                    } else {
                        submitButton.textContent = originalText;
                    }
                }, 3000);
            }
        });
    }


    /* =====================================
       3. WEATHER & CLOTHING SUGGESTIONS
    ===================================== */

    const weatherCities = [
        {
            name: "Bhopal",
            latitude: 23.2599,
            longitude: 77.4126,
            ids: [
                "ticker-bhopal",
                "ticker-bhopal-copy",
                "clothing-bhopal",
                "clothing-bhopal-copy"
            ]
        },
        {
            name: "Ujjain",
            latitude: 23.1765,
            longitude: 75.7885,
            ids: [
                "ticker-ujjain",
                "ticker-ujjain-copy",
                "clothing-ujjain",
                "clothing-ujjain-copy"
            ]
        }
    ];

    function getClothingSuggestion(temp, weatherCode) {
        if (weatherCode >= 71 && weatherCode <= 77) {
            return "Carry warm clothing and an umbrella.";
        }

        if (weatherCode >= 51 && weatherCode <= 67) {
            return "Carry an umbrella or light rain protection.";
        }

        if (temp < 15) {
            return "Warm clothing or a light jacket is recommended.";
        }

        if (temp < 23) {
            return "A light jacket or comfortable layers may help.";
        }

        if (temp < 30) {
            return "Light and comfortable clothing is recommended.";
        }

        return "Choose breathable, lightweight clothing.";
    }

    function getWeatherDescription(code) {
        const descriptions = {
            0: "Clear sky",
            1: "Mainly clear",
            2: "Partly cloudy",
            3: "Overcast",
            45: "Foggy",
            48: "Depositing rime fog",
            51: "Light drizzle",
            53: "Moderate drizzle",
            55: "Dense drizzle",
            61: "Slight rain",
            63: "Moderate rain",
            65: "Heavy rain",
            71: "Light snowfall",
            73: "Moderate snowfall",
            75: "Heavy snowfall",
            80: "Rain showers",
            81: "Moderate rain showers",
            82: "Heavy rain showers",
            95: "Thunderstorm"
        };

        return descriptions[code] || "Current weather";
    }

    async function updateWeather(city) {
        const weatherURL =
            "https://api.open-meteo.com/v1/forecast" +
            "?latitude=" + city.latitude +
            "&longitude=" + city.longitude +
            "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m" +
            "&daily=temperature_2m_max,temperature_2m_min" +
            "&timezone=Asia%2FKolkata";

        try {
            const response = await fetch(weatherURL);

            if (!response.ok) {
                throw new Error("Weather information unavailable");
            }

            const data = await response.json();

            const current = data.current;
            const daily = data.daily;

            const temp = Math.round(current.temperature_2m);
            const feelsLike = Math.round(current.apparent_temperature);
            const humidity = Math.round(current.relative_humidity_2m);
            const wind = Math.round(current.wind_speed_10m);
            const high = Math.round(daily.temperature_2m_max[0]);
            const low = Math.round(daily.temperature_2m_min[0]);

            const description = getWeatherDescription(
                current.weather_code
            );

            const suggestion = getClothingSuggestion(
                temp,
                current.weather_code
            );

            const weatherText =
                city.name +
                ": " + temp + "°C, " +
                description +
                " | Feels like " + feelsLike + "°C" +
                " | H: " + high + "° L: " + low + "°";

            const clothingText =
                city.name +
                ": " + suggestion +
                " Humidity: " + humidity + "% | Wind: " + wind + " km/h";

            city.ids.forEach((id, index) => {
                const element = document.getElementById(id);

                if (element) {
                    element.textContent =
                        index < 2 ? weatherText : clothingText;
                }
            });

        } catch (error) {
            console.error(
                "Weather update failed for " + city.name,
                error
            );

            city.ids.forEach(id => {
                const element = document.getElementById(id);

                if (element) {
                    element.textContent =
                        city.name + ": Weather information temporarily unavailable.";
                }
            });
        }
    }

    function refreshAllWeather() {
        weatherCities.forEach(updateWeather);
    }

    refreshAllWeather();

    setInterval(refreshAllWeather, 30 * 60 * 1000);

    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            refreshAllWeather();
        }
    });


    /* =====================================
       4. CONSTELLATION INTRO
    ===================================== */

    const intro = document.getElementById("constellation-intro");
    const canvas = document.getElementById("star-canvas");
    const enterButton = document.getElementById("enter-invitation");
    const touchMessage = document.getElementById("star-touch-message");
    const soundIntro = document.getElementById("soundIntro");

    let introStarted = false;
    let animationFrame = null;
    let stars = [];
    let shootingStars = [];

    if (intro && canvas) {
        const ctx = canvas.getContext("2d");

        function resizeCanvas() {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = window.innerWidth * ratio;
            canvas.height = window.innerHeight * ratio;

            canvas.style.width = window.innerWidth + "px";
            canvas.style.height = window.innerHeight + "px";

            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

            createStars();
        }

        function createStars() {
            stars = [];

            const totalStars = Math.min(
                160,
                Math.floor(
                    window.innerWidth * window.innerHeight / 7000
                )
            );

            for (let i = 0; i < totalStars; i++) {
                stars.push({
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight,
                    radius: Math.random() * 1.5 + 0.4,
                    alpha: Math.random() * 0.7 + 0.2,
                    speed: Math.random() * 0.015 + 0.003
                });
            }
        }

        function createShootingStar() {
            shootingStars.push({
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight * 0.5,
                length: Math.random() * 100 + 50,
                speed: Math.random() * 7 + 5,
                alpha: 1
            });
        }

        function drawStars() {
            ctx.clearRect(
                0,
                0,
                window.innerWidth,
                window.innerHeight
            );

            stars.forEach(star => {
                star.alpha += star.speed;

                if (star.alpha > 1 || star.alpha < 0.2) {
                    star.speed *= -1;
                }

                ctx.beginPath();
                ctx.arc(
                    star.x,
                    star.y,
                    star.radius,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle =
                    "rgba(255,255,255," + star.alpha + ")";

                ctx.fill();
            });

            shootingStars.forEach((star, index) => {
                ctx.beginPath();
                ctx.moveTo(star.x, star.y);
                ctx.lineTo(
                    star.x - star.length,
                    star.y + star.length * 0.35
                );

                ctx.strokeStyle =
                    "rgba(255,255,255," + star.alpha + ")";

                ctx.lineWidth = 1.5;
                ctx.stroke();

                star.x += star.speed;
                star.y += star.speed * 0.35;
                star.alpha -= 0.015;

                if (star.alpha <= 0) {
                    shootingStars.splice(index, 1);
                }
            });

            if (Math.random() < 0.008) {
                createShootingStar();
            }

            animationFrame = requestAnimationFrame(drawStars);
        }

        resizeCanvas();
        drawStars();

        window.addEventListener("resize", resizeCanvas);

        function startIntro() {
            if (introStarted) return;

            introStarted = true;

            if (touchMessage) {
                touchMessage.style.opacity = "0";
            }

            if (soundIntro) {
                soundIntro.classList.add("intro-hidden");
            }

            if (enterButton) {
                enterButton.classList.add("visible");
            }
        }

        intro.addEventListener("click", startIntro);

        if (enterButton) {
            enterButton.addEventListener("click", function (event) {
                event.stopPropagation();

                intro.classList.add("started");

                setTimeout(() => {
                    intro.classList.add("intro-hidden");
                }, 1200);
            });
        }
    }


    /* =====================================
       5. BACKGROUND MUSIC
    ===================================== */

    const weddingMusic = document.getElementById("weddingMusic");
    const musicToggle = document.getElementById("musicToggle");
    const constellationIntro = document.getElementById("constellation-intro");
    const invitationButton = document.getElementById("enter-invitation");

    let musicPlaying = false;

    function updateMusicButton() {
        if (!musicToggle) return;

        musicToggle.textContent = musicPlaying
            ? "♫ Pause Music"
            : "♫ Play Music";
    }

    async function playWeddingMusic() {
        if (!weddingMusic) return;

        try {
            await weddingMusic.play();
            musicPlaying = true;
            updateMusicButton();
        } catch (error) {
            musicPlaying = false;
            updateMusicButton();
            console.log("Music playback requires user interaction.");
        }
    }

    function pauseWeddingMusic() {
        if (!weddingMusic) return;

        weddingMusic.pause();
        musicPlaying = false;
        updateMusicButton();
    }

    if (weddingMusic) {
        weddingMusic.addEventListener("play", () => {
            musicPlaying = true;
            updateMusicButton();
        });

        weddingMusic.addEventListener("pause", () => {
            musicPlaying = false;
            updateMusicButton();
        });

        // Browsers may block autoplay until the visitor interacts.
        playWeddingMusic();

        document.addEventListener(
            "pointerdown",
            function firstInteraction() {
                if (!musicPlaying) {
                    playWeddingMusic();
                }

                document.removeEventListener(
                    "pointerdown",
                    firstInteraction
                );
            },
            { once: true }
        );
    }

    if (musicToggle) {
        musicToggle.addEventListener("click", function (event) {
            event.stopPropagation();

            if (musicPlaying) {
                pauseWeddingMusic();
            } else {
                playWeddingMusic();
            }
        });
    }

    if (invitationButton) {
        invitationButton.addEventListener("click", () => {
            if (!musicPlaying) {
                playWeddingMusic();
            }
        });
    }

    if (constellationIntro) {
        constellationIntro.addEventListener("click", () => {
            if (!musicPlaying) {
                playWeddingMusic();
            }
        });
    }

    updateMusicButton();


    /* =====================================
       6. CLEANUP
    ===================================== */

    window.addEventListener("beforeunload", () => {
        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
        }
    });

})();
