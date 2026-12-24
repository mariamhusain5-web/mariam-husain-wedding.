
// ==========================================
// MARIAM & HUSAIN WEDDING WEBSITE
// ==========================================


// ==========================================
// 1. WEDDING COUNTDOWN
// ==========================================

const weddingDate = new Date("March 12, 2027 00:00:00").getTime();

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

    document.getElementById("days").textContent = days;
    document.getElementById("hours").textContent = hours;
    document.getElementById("minutes").textContent = minutes;
    document.getElementById("seconds").textContent = seconds;
}

updateCountdown();

setInterval(updateCountdown, 1000);


// ==========================================
// 2. GOOGLE SHEETS DATABASE
// ==========================================

const scriptURL = "https://script.google.com/macros/s/AKfycbzjk9sctlUyNdO1c_kdmaCAGx1eFkG3pIAzUUnjvOKYoLOdWmy9l2kDXAMr3EiiMKAJ/exec";


// ==========================================
// 3. RSVP FORM CONNECTION
// ==========================================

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


// ==========================================
// 4. LIVE WEDDING WEATHER
// BHOPAL & UJJAIN
// ==========================================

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


    // WEATHER DESCRIPTION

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


    // CLOTHING RECOMMENDATION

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


    // UPDATE BOTH TICKER COPIES

    function updateTicker(city, weatherText, clothingAdvice) {

        const firstWeather = document.getElementById(
            "ticker-" + city
        );

        const secondWeather = document.getElementById(
            "ticker-" + city + "-copy"
        );

        const firstClothing = document.getElementById(
            "clothing-" + city
        );

        const secondClothing = document.getElementById(
            "clothing-" + city + "-copy"
        );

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


    // FETCH WEATHER FOR EACH CITY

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


            // CURRENT WEATHER

            const currentTemp = Math.round(
                data.current.temperature_2m
            );

            const currentCondition = getWeatherDescription(
                data.current.weather_code
            );


            // DAILY FORECAST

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


            // WEATHER DISPLAY

            const weatherText =
                currentTemp + "°C | " +
                currentCondition +
                " | HIGH " + maxTemp + "°C" +
                " / LOW " + minTemp + "°C";


            // CLOTHING DISPLAY

            const clothingAdvice = getClothingAdvice(

                minTemp,

                maxTemp,

                rainChance,

                forecastCode

            );


            // UPDATE TICKER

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


// ==========================================
// 5. AUTOMATIC WEATHER REFRESH
// ==========================================

// Load weather when the website opens.

loadWeddingWeather();


// Refresh weather and clothing advice every 30 minutes.

setInterval(
    loadWeddingWeather,
    30 * 60 * 1000
);


// Refresh when visitors return to the website tab.

document.addEventListener("visibilitychange", function() {

    if (!document.hidden) {
        loadWeddingWeather();
    }

});
