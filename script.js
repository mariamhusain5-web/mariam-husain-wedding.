
// ==========================================
// MARIAM & HUSAIN WEDDING WEBSITE
// ==========================================


// 1. WEDDING COUNTDOWN

const weddingDate = new Date("March 12, 2027 00:00:00").getTime();

function updateCountdown() {

    const now = Date.now();
    const difference = weddingDate - now;

    if (difference <= 0) {
        document.querySelector(".countdown-container").innerHTML =
            "<h2>Our special day has arrived!</h2>";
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

    document.getElementById("days").textContent = days;
    document.getElementById("hours").textContent = hours;
    document.getElementById("minutes").textContent = minutes;
    document.getElementById("seconds").textContent = seconds;
}

updateCountdown();

setInterval(updateCountdown, 1000);


// 2. GOOGLE SHEETS DATABASE

const scriptURL = "https://script.google.com/macros/s/AKfycbzjk9sctlUyNdO1c_kdmaCAGx1eFkG3pIAzUUnjvOKYoLOdWmy9l2kDXAMr3EiiMKAJ/exec";


// 3. RSVP FORM CONNECTION

const rsvpForm = document.getElementById("rsvpForm");

if (rsvpForm) {

    rsvpForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const submitButton = rsvpForm.querySelector("button");
        const responseMessage =
            document.getElementById("responseMessage");

        const guestData = {

            name: document.getElementById("guestName").value.trim(),

            attendance: document.getElementById("attendance").value,

            guests: document.getElementById("guests").value,

            message: document.getElementById("message").value.trim()

        };

        if (!guestData.name || !guestData.attendance) {
            responseMessage.textContent =
                "Please complete all required fields.";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "SUBMITTING...";

        responseMessage.textContent = "";

        try {

            await fetch(scriptURL, {

                method: "POST",

                mode: "no-cors",

                headers: {
                    "Content-Type": "text/plain;charset=utf-8"
                },

                body: JSON.stringify(guestData)

            });

            responseMessage.textContent =
                "Thank you, " + guestData.name +
                "! Your response has been sent. Please contact us if you need to confirm your RSVP.";

            rsvpForm.reset();

        }

        catch (error) {

            responseMessage.textContent =
                "Unable to send your response. Please try again.";

            console.error("RSVP submission error:", error);

        }

        finally {

            submitButton.disabled = false;
            submitButton.textContent = "SUBMIT RSVP";

        }

    });

}


/* =====================================
   LIVE WEDDING WEATHER
   BHOPAL & UJJAIN
===================================== */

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
        if ([45, 48].includes(code)) return "FOGGY";
        if ([51, 53, 55].includes(code)) return "DRIZZLE";
        if ([61, 63, 65].includes(code)) return "RAINY";
        if ([71, 73, 75, 77].includes(code)) return "COLD / SNOW";
        if ([80, 81, 82].includes(code)) return "RAIN SHOWERS";
        if ([95, 96, 99].includes(code)) return "THUNDERSTORMS";

        return "PARTLY CLOUDY";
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
                timezone: "Asia/Kolkata"
            });

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Weather unavailable");
            }

            const data = await response.json();

            const temperature = Math.round(
                data.current.temperature_2m
            );

            const condition = getWeatherDescription(
                data.current.weather_code
            );

            const weatherText = temperature + "°C | " + condition;

            const firstTicker = document.getElementById(
                "ticker-" + city.name
            );

            const secondTicker = document.getElementById(
                "ticker-" + city.name + "-copy"
            );

            if (firstTicker) {
                firstTicker.textContent = weatherText;
            }

            if (secondTicker) {
                secondTicker.textContent = weatherText;
            }

        } catch (error) {

            const firstTicker = document.getElementById(
                "ticker-" + city.name
            );

            const secondTicker = document.getElementById(
                "ticker-" + city.name + "-copy"
            );

            if (firstTicker) {
                firstTicker.textContent = "UPDATE UNAVAILABLE";
            }

            if (secondTicker) {
                secondTicker.textContent = "UPDATE UNAVAILABLE";
            }

            console.error(
                "Weather error for " + city.name,
                error
            );
        }
    }
}

/* Load weather when website opens */
loadWeddingWeather();

/* Refresh weather every 30 minutes */
setInterval(loadWeddingWeather, 30 * 60 * 1000);
