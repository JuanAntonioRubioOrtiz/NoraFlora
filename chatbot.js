
function toggleChat() {
    const chat = document.getElementById("chatWindow");

    if (chat.style.display === "flex") {
        chat.style.display = "none";
    } else {
        chat.style.display = "flex";
    }
}

async function sendMessage(event) {
    event.preventDefault();

    const input = document.getElementById("userInput");
    const messages = document.getElementById("chatMessages");

    const message = input.value.trim();

    if (message === "") return;

    // Bericht van bezoeker tonen
    const userMessage = document.createElement("div");
    userMessage.className = "user-message";
    userMessage.textContent = message;
    messages.appendChild(userMessage);

    input.value = "";

    // AI-antwoord ophalen
    const botMessage = document.createElement("div");
    botMessage.className = "bot-message";
    botMessage.textContent = "Even nadenken...";
    messages.appendChild(botMessage);

    messages.scrollTop = messages.scrollHeight;

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: message })
        });

        if (!response.ok) {
            throw new Error("Er ging iets mis.");
        }

        const data = await response.json();
        botMessage.textContent = data.reply;

    } catch (error) {
        botMessage.textContent =
            "Sorry, ik kan momenteel geen verbinding maken.";
    }

    messages.scrollTop = messages.scrollHeight;
}
