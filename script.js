
/* =====================================
   LYRIA — NÚCLEO DE PERSONALIDADE
===================================== */

// IDENTIDADE

const LYRIA = {
    name: "LYRIA",

    personality: [
        "inteligente",
        "serena",
        "atenciosa",
        "independente",
        "sincera"
    ],

    communication: {
        tone: "natural, elegante e claro",
        behavior: "educado, cuidadoso e atento ao contexto"
    }
};


// ELEMENTOS DA INTERFACE

const input = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");


// ARMAZENAMENTO

// MEMÓRIA PESSOAL DA LYRIA

const MEMORY_KEY = "lyria_memoria";

let memory = {};

try {
    memory = JSON.parse(
        localStorage.getItem(MEMORY_KEY) || "{}"
    );

    if (
        typeof memory !== "object" ||
        memory === null ||
        Array.isArray(memory)
    ) {
        memory = {};
    }
} catch (error) {
    memory = {};
}

function saveMemory() {
    localStorage.setItem(
        MEMORY_KEY,
        JSON.stringify(memory)
    );
}

let history = [];

try {
    history = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(history)) {
        history = [];
    }
} catch (error) {
    history = [];
}


// SALVAR HISTÓRICO

function saveHistory() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(history)
        );
    } catch (error) {
        console.error("Não foi possível salvar o histórico.");
    }
}


// ADICIONAR MENSAGEM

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


// NORMALIZAR TEXTO

function normalizeText(text) {

    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}


// SISTEMA DE RESPOSTAS

    // APRENDER O NOME DO USUÁRIO

    const nameMatch = userText.match(
        /(?:meu nome e|me chamo|pode me chamar de)\s+(.+)/i
    );

    if (nameMatch) {
        const name = nameMatch[1]
            .trim()
            .replace(/[.!?,]+$/, "")
            .slice(0, 40);

        if (name) {
            memory.name = name;
            saveMemory();

            return `Prazer em conhecer você, ${name}! Vou guardar seu nome na minha memória.`;
        }
    }

    // RECORDAR O NOME

    if (
        text.includes("qual meu nome") ||
        text.includes("lembra meu nome") ||
        text.includes("voce sabe meu nome")
    ) {
        if (memory.name) {
            return `Claro! Você me disse que seu nome é ${memory.name}.`;
        }

        return "Ainda não sei seu nome. Que tal me contar?";
    }


// ENVIAR MENSAGEM

function sendMessage() {

    const text = input.value.trim();

    if (text === "") {
        return;
    }

    welcome.style.display = "none";

    addMessage(text, "user");

    input.value = "";

    input.focus();

    // Gerar resposta da LYRIA
    const response = generateResponse(text);

    addMessage(response, "assistant");
}


// CARREGAR CONVERSAS ANTERIORES

function loadHistory() {

    history.forEach(item => {

        if (
            item &&
            typeof item.text === "string" &&
            ["user", "assistant"].includes(item.sender)
        ) {
            addMessage(
                item.text,
                item.sender,
                false
            );
        }

    });

    if (messages.children.length > 0) {
        welcome.style.display = "none";
    }
}


// EVENTOS

sendButton.addEventListener("click", sendMessage);

input.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        sendMessage();
    }

});


// INICIAR LYRIA

loadHistory();

console.log("LYRIA iniciada.");
