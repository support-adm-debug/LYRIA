
/* =====================================
   LYRIA — CONEXÃO COM A INTELIGÊNCIA
===================================== */

const LYRIA = {
    name: "LYRIA",
    endpoint: "https://lyria-core.sangonomia-pk.workers.dev/chat"
};

const input = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");

const STORAGE_KEY = "lyria_chat_history";
const CONVERSATION_KEY = "lyria_conversation_id";
const SESSION_KEY = "lyria_session_api_key";

function createConversationId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }

    return "lyria-" + Date.now().toString(36) + "-" +
        Math.random().toString(36).slice(2) +
        Math.random().toString(36).slice(2);
}

let conversationId = localStorage.getItem(CONVERSATION_KEY);

if (!conversationId) {
    conversationId = createConversationId();
    localStorage.setItem(CONVERSATION_KEY, conversationId);
}

let history = [];

try {
    const savedHistory = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

    if (Array.isArray(savedHistory)) {
        history = savedHistory.filter(item =>
            item &&
            typeof item.text === "string" &&
            ["user", "assistant"].includes(item.sender)
        ).slice(-100);
    }
} catch (error) {
    history = [];
}

function saveHistory() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-100)));
    } catch (error) {
        console.error("Não foi possível salvar o histórico da LYRIA.");
    }
}

function addMessage(text, sender, save = true) {
    const message = document.createElement("div");
    message.classList.add("message", sender);
    message.textContent = text;

    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;

    if (save) {
        history.push({ text, sender });
        history = history.slice(-100);
        saveHistory();
    }

    return message;
}

function loadHistory() {
    history.forEach(item => {
        addMessage(item.text, item.sender, false);
    });

    if (history.length > 0) {
        welcome.style.display = "none";
    }
}


function clearChat() {
    history = [];
    saveHistory();

    messages.replaceChildren();

    conversationId = createConversationId();
    localStorage.setItem(CONVERSATION_KEY, conversationId);

    welcome.style.display = "block";
    input.value = "";
    input.focus();
}


async function formatMemory() {
    const confirmed = window.confirm(
        "Deseja realmente apagar TODA a memória armazenada pela LYRIA? Esta ação não poderá ser desfeita."
    );

    if (!confirmed) {
        addMessage(
            "Formatação cancelada. Sua memória permanece intacta.",
            "assistant",
            false
        );
        return;
    }

    const apiKey = getApiKey();

    if (!apiKey) {
        return;
    }

    addMessage(
        "Estou preparando a limpeza da minha memória...",
        "assistant",
        false
    );

    try {
        const response = await fetch(
            LYRIA.endpoint.replace(/\/chat\/?$/, "/formatar"),
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + apiKey
                },
                body: JSON.stringify({
                    confirmation: "APAGAR_TUDO"
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Não foi possível formatar a memória."
            );
        }

        addMessage(
            "Minha memória foi completamente formatada. Estou pronta para começar novamente.",
            "assistant",
            false
        );

        console.log("Memória formatada:", data);

    } catch (error) {
        addMessage(
            "Não consegui formatar minha memória: " + error.message,
            "assistant",
            false
        );

        console.error("Erro ao formatar memória:", error);
    }
}


function handleLocalCommand(text) {
    return window.LYRIACommands.execute(text, {
        clearChat,
        formatMemory,
        reply: message => addMessage(message, "assistant", false)
    });
}


function getApiKey() {
    let key = sessionStorage.getItem(SESSION_KEY);

    if (!key) {
        key = window.prompt("Digite sua chave de acesso da LYRIA:");

        if (key === null) {
            return null;
        }

        key = key.trim();

        if (!key) {
            return null;
        }

        sessionStorage.setItem(SESSION_KEY, key);
    }

    return key;
}

function setSendingState(isSending) {
    sendButton.disabled = isSending;
    input.disabled = isSending;
    sendButton.textContent = isSending ? "Enviando..." : "Enviar";
}

async function sendMessage() {
    const text = input.value.trim();

    if (!text || sendButton.disabled) {
        return;
    }

   if (text.startsWith("/")) {
    input.value = "";
    handleLocalCommand(text);
    return;
   }

    const apiKey = getApiKey();

    if (!apiKey) {
        return;
    }

    welcome.style.display = "none";
    addMessage(text, "user");

    input.value = "";
    setSendingState(true);

    const pendingMessage = addMessage(
        "A LYRIA está pensando...",
        "assistant",
        false
    );

    try {
        const response = await fetch(LYRIA.endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + apiKey
            },
            body: JSON.stringify({
                conversationId,
                message: text
            })
        });

        let data;

        try {
            data = await response.json();
        } catch (error) {
            throw new Error("O servidor retornou uma resposta inválida.");
        }

        if (!response.ok) {
            if (response.status === 401) {
                sessionStorage.removeItem(SESSION_KEY);
                throw new Error(
                    "Chave de acesso inválida. Envie uma nova mensagem para informar a chave novamente."
                );
            }

            throw new Error(
                data.error || "Não foi possível conversar com a LYRIA."
            );
        }

        if (typeof data.response !== "string" || !data.response.trim()) {
            throw new Error("A LYRIA não retornou uma resposta válida.");
        }

        pendingMessage.remove();
        addMessage(data.response, "assistant");

    } catch (error) {
        pendingMessage.remove();

        const message = error instanceof TypeError
            ? "Não foi possível conectar ao cérebro da LYRIA. Verifique sua internet e tente novamente."
            : error.message;

        addMessage(message, "assistant", false);
        console.error("Erro na comunicação com a LYRIA:", error);

    } finally {
        setSendingState(false);
        input.focus();
    }
}

sendButton.addEventListener("click", sendMessage);

input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

loadHistory();

console.log("LYRIA iniciada. Núcleo de inteligência conectado.");
