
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
