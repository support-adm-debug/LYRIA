
// SISTEMA DE CONVERSA DA LYRIA

const input = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");

const STORAGE_KEY = "lyria_historico";

// Recuperar histórico
let history = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
);

// Salvar histórico
function saveHistory() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(history)
    );
}

// Adicionar mensagem
function addMessage(text, sender, save = true) {
    const message = document.createElement("div");

    message.textContent = text;
    message.classList.add("message", sender);

    messages.appendChild(message);

    messages.scrollTop = messages.scrollHeight;

    if (save) {
        history.push({
            text: text,
            sender: sender
        });

        saveHistory();
    }
}

// Carregar conversas anteriores
function loadHistory() {
    history.forEach(item => {
        addMessage(item.text, item.sender, false);
    });

    if (history.length > 0) {
        welcome.style.display = "none";
    }
}

// Enviar mensagem
function sendMessage() {
    const text = input.value.trim();

    if (text === "") {
        return;
    }

    welcome.style.display = "none";

    addMessage(text, "user");

    input.value = "";
    input.focus();
}

// Eventos
sendButton.addEventListener("click", sendMessage);

input.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        sendMessage();
    }
});

// Iniciar LYRIA
loadHistory();
