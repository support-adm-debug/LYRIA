
/* =====================================
   LYRIA — CONEXÃO COM A INTELIGÊNCIA
===================================== */

const LYRIA = {
    name: "LYRIA",
    endpoint: "https://lyria-core.sangonomia-pk.workers.dev/chat"
};

const input = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const imagePreviewContainer = document.getElementById("image-preview-container");
const imagePreview = document.getElementById("image-preview");
const imagePreviewName = document.getElementById("image-preview-name");
const removeImageButton = document.getElementById("remove-image-button");
const imageInput = document.getElementById("image-input");
const imageButton = document.getElementById("image-button");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");

const historyToggle = document.getElementById("history-toggle");
const historyPanel = document.getElementById("history-panel");
const historyBackdrop = document.getElementById("history-backdrop");
const historyClose = document.getElementById("history-close");
const historyList = document.getElementById("history-list");
const newChatButton = document.getElementById("new-chat-button");

const STORAGE_KEY = "lyria_chat_history";
const CONVERSATIONS_KEY = "lyria_conversations";
const CONVERSATION_KEY = "lyria_conversation_id";
const SESSION_KEY = "lyria_session_api_key";

/* =====================================
   IDENTIFICADORES
===================================== */

function createConversationId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }

    return "lyria-" + Date.now().toString(36) + "-" +
        Math.random().toString(36).slice(2);
}

/* =====================================
   IMAGEM TEMPORÁRIA
===================================== */

let selectedImage = null;
let imagePreviewUrl = null;

/* =====================================
   LIMPAR IMAGEM TEMPORÁRIA
===================================== */

function clearSelectedImage() {
    selectedImage = null;

    if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
        imagePreviewUrl = null;
    }

    imagePreview.removeAttribute("src");
    imagePreviewName.textContent = "";

    imagePreviewContainer.hidden = true;
    imageInput.value = "";
}

/* =====================================
   ARMAZENAMENTO
===================================== */

function readStorage(key, fallback) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data ?? fallback;
    } catch (error) {
        return fallback;
    }
}

let conversations = readStorage(CONVERSATIONS_KEY, []);

if (!Array.isArray(conversations)) {
    conversations = [];
}

conversations = conversations.filter(item =>
    item &&
    typeof item.id === "string" &&
    Array.isArray(item.messages)
);

let conversationId = localStorage.getItem(CONVERSATION_KEY);

if (!conversationId) {
    conversationId = createConversationId();
}

let currentConversation = conversations.find(
    item => item.id === conversationId
);

/* MIGRAÇÃO DO HISTÓRICO ANTIGO */

if (!currentConversation) {
    const oldHistory = readStorage(STORAGE_KEY, []);

    const migratedHistory = Array.isArray(oldHistory)
        ? oldHistory.filter(item =>
            item &&
            typeof item.text === "string" &&
            ["user", "assistant"].includes(item.sender)
        ).slice(-100)
        : [];

    currentConversation = {
        id: conversationId,
        title: "Nova conversa",
        messages: migratedHistory,
        createdAt: Date.now(),
        updatedAt: Date.now()
    };

    conversations.push(currentConversation);
}

let history = currentConversation.messages;

function saveConversations() {
    try {
        localStorage.setItem(
            CONVERSATIONS_KEY,
            JSON.stringify(conversations)
        );

        localStorage.setItem(CONVERSATION_KEY, conversationId);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
        console.error("Não foi possível salvar as conversas.");
    }
}


function saveHistory() {
    currentConversation.messages = history;
    currentConversation.updatedAt = Date.now();

    saveConversations();

    if (!historyPanel.hidden) {
        renderHistory();
    }
}

/* =====================================
   TÍTULO DA CONVERSA
===================================== */

function updateConversationTitle(text) {
    if (currentConversation.title !== "Nova conversa") {
        return;
    }

    currentConversation.title = text.length > 42
        ? text.slice(0, 42).trim() + "..."
        : text;

    currentConversation.updatedAt = Date.now();
}

/* =====================================
   MENSAGENS
===================================== */


function renderFormattedText(container, text) {
    const paragraphs = String(text).split(/\n{2,}/);

    paragraphs.forEach(paragraphText => {
        const paragraph = document.createElement("p");
        paragraph.classList.add("message-paragraph");

        const lines = paragraphText.split("\n");

        lines.forEach((line, index) => {
            const regex = /(\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`)/g;

            let lastIndex = 0;
            let match;

            while ((match = regex.exec(line)) !== null) {
                paragraph.appendChild(
                    document.createTextNode(
                        line.slice(lastIndex, match.index)
                    )
                );

                let element;

                if (match[2] !== undefined) {
                    element = document.createElement("strong");
                    element.textContent = match[2];
                } else if (match[3] !== undefined) {
                    element = document.createElement("em");
                    element.textContent = match[3];
                } else {
                    element = document.createElement("code");
                    element.textContent = match[4];
                }

                paragraph.appendChild(element);
                lastIndex = regex.lastIndex;
            }

            paragraph.appendChild(
                document.createTextNode(line.slice(lastIndex))
            );

            if (index < lines.length - 1) {
                paragraph.appendChild(
                    document.createElement("br")
                );
            }
        });

        container.appendChild(paragraph);
    });
}





function addMessage(text, sender, save = true, imageUrl = null) {
    const message = document.createElement("div");
    message.classList.add("message", sender);

    const content = document.createElement("div");
    content.classList.add("message-content");

    if (text) {
        renderFormattedText(content, text);
        message.appendChild(content);
    }

    if (imageUrl) {
        const image = document.createElement("img");
        image.src = imageUrl;
        image.alt = "Imagem enviada";
        image.classList.add("message-image");
        message.appendChild(image);
    }

    messages.appendChild(message);

    messages.scrollTop = messages.scrollHeight;

    if (save) {
        if (sender === "user" && history.length === 0) {
            updateConversationTitle(text);
        }

        history.push({ text, sender });
        history = history.slice(-100);
        saveHistory();
    }

    return message;
}


function loadHistory() {
    messages.replaceChildren();

    history.forEach(item => {
        addMessage(item.text, item.sender, false);
    });

    welcome.style.display = history.length > 0
        ? "none"
        : "block";

    messages.scrollTop = messages.scrollHeight;
}

/* =====================================
   NOVA CONVERSA
===================================== */

function startNewConversation() {
   clearSelectedImage();
    conversationId = createConversationId();

    currentConversation = {
        id: conversationId,
        title: "Nova conversa",
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now()
    };

    conversations.push(currentConversation);
    history = [];

    saveConversations();

    messages.replaceChildren();
    welcome.style.display = "block";
    input.value = "";
    input.focus();
}

/* =====================================
   ABRIR CONVERSA ANTERIOR
===================================== */

function openConversation(id) {
   clearSelectedImage();
    const selected = conversations.find(
        item => item.id === id
    );

    if (!selected) {
        return false;
    }

    currentConversation = selected;
    conversationId = selected.id;
    history = selected.messages;

    saveConversations();
    loadHistory();

    input.value = "";
    return true;
}

/* =====================================
   RENOMEAR CONVERSA
===================================== */


function renameConversation(id, newTitle) {
    const selected = conversations.find(
        item => item.id === id
    );

    if (!selected || typeof newTitle !== "string") {
        return false;
    }

    const title = newTitle.trim();

    if (!title) {
        return false;
    }

    selected.title = title.slice(0, 60);
    selected.updatedAt = Date.now();

    saveConversations();
    renderHistory();

    return true;
}

/* =====================================
   EXCLUIR CONVERSA
===================================== */


function deleteConversation(id) {
    const selected = conversations.find(item => item.id === id);

    if (!selected) {
        return;
    }

    const confirmed = window.confirm(
        "Deseja realmente excluir esta conversa?"
    );

    if (!confirmed) {
        return;
    }

    conversations = conversations.filter(item => item.id !== id);

    if (conversationId === id) {
        if (conversations.length > 0) {
            conversations.sort(
                (a, b) => b.updatedAt - a.updatedAt
            );

            currentConversation = conversations[0];
            conversationId = currentConversation.id;
            history = currentConversation.messages;

            loadHistory();
            saveConversations();
        } else {
            startNewConversation();
        }
    } else {
        saveConversations();
    }

    renderHistory();
}


/* =====================================
   LIMPAR CONVERSA ATUAL
===================================== */

function clearChat() {
    startNewConversation();
}

/* =====================================
   FORMATAR MEMÓRIA
===================================== */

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

/* =====================================
   COMANDOS LOCAIS
===================================== */

function handleLocalCommand(text) {
    return window.LYRIACommands.execute(text, {
        clearChat,
        formatMemory,
        reply: message => addMessage(message, "assistant", false)
    });
}

/* =====================================
   AUTENTICAÇÃO
===================================== */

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

/* =====================================
   ESTADO DE ENVIO
===================================== */

function setSendingState(isSending) {
    sendButton.disabled = isSending;
    input.disabled = isSending;
    sendButton.textContent = isSending ? "Enviando..." : "Enviar";
}

/* =====================================
   ENVIAR MENSAGEM
===================================== */


async function sendMessage() {
    const text = input.value.trim();
    const imageFile = selectedImage;

    if ((!text && !imageFile) || sendButton.disabled) {
        return;
    }


// COMANDOS LOCAIS
if (text.startsWith("/") && !imageFile) {
    const handled = handleLocalCommand(text);

    if (handled) {
        input.value = "";
        return;
    }
}

    // VALIDAR FORMATO DA IMAGEM
    if (imageFile) {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(imageFile.type)) {
            addMessage(
                "Formato não suportado. Utilize JPEG, PNG ou WebP.",
                "assistant",
                false
            );
            return;
        }
    }

    const apiKey = getApiKey();

    if (!apiKey) {
        return;
    }

    // CONVERTER IMAGEM TEMPORARIAMENTE
    let imageData = null;

    try {
        if (imageFile) {
            imageData = await new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(
                    new Error("Não foi possível ler a imagem.")
                );

                reader.readAsDataURL(imageFile);
            });
        }
    } catch (error) {
        addMessage(error.message, "assistant", false);
        return;
    }

    const userText = text ||
        "Analise esta imagem e descreva o que você consegue observar.";

    const displayText = text;
    console.log("TEXTO EXIBIDO:", JSON.stringify(displayText));

   const imagePreviewForChat = imageFile
    ? URL.createObjectURL(imageFile)
    : null;

    welcome.style.display = "none";

    addMessage(displayText, "user", true, imagePreviewForChat);

    input.value = "";
    setSendingState(true);

    const pendingMessage = addMessage(
        "A LYRIA está analisando...",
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
                message: userText,
                ...(imageData ? { image: imageData } : {})
            })
        });

        let data;

        try {
            data = await response.json();
        } catch (error) {
            throw new Error(
                "O servidor retornou uma resposta inválida."
            );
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

        if (
            typeof data.response !== "string" ||
            !data.response.trim()
        ) {
            throw new Error(
                "A LYRIA não retornou uma resposta válida."
            );
        }

        pendingMessage.remove();

        addMessage(data.response, "assistant");

        // LIMPAR SOMENTE A IMAGEM QUE FOI ENVIADA
        if (imageFile && selectedImage === imageFile) {
            clearSelectedImage();
        }

    } catch (error) {
        pendingMessage.remove();

        const message = error instanceof TypeError
            ? "Não foi possível conectar ao cérebro da LYRIA. Verifique sua internet e tente novamente."
            : error.message;

        addMessage(message, "assistant", false);

        console.error(
            "Erro na comunicação com a LYRIA:",
            error
        );

    } finally {
        imageData = null;

        setSendingState(false);
        input.focus();
    }
}



/* =====================================
   PAINEL DE HISTÓRICO
===================================== */



function renderHistory() {
    historyList.replaceChildren();

    const ordered = [...conversations]
        .filter(item => item.messages.length > 0)
        .sort((a, b) => b.updatedAt - a.updatedAt);

    if (ordered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "history-empty";
        empty.textContent = "Suas conversas aparecerão aqui.";
        historyList.appendChild(empty);
        return;
    }

    ordered.forEach(item => {
        const container = document.createElement("div");
        container.className = "history-entry";

        const openButton = document.createElement("button");
        openButton.type = "button";
        openButton.className = "history-item";

        if (item.id === conversationId) {
            openButton.classList.add("active");
        }

        const title = document.createElement("span");
        title.className = "history-item-title";
        title.textContent = item.title || "Nova conversa";

        openButton.appendChild(title);

        openButton.addEventListener("click", () => {
            openConversation(item.id);
            closeHistory();
        });

        const actions = document.createElement("div");
        actions.className = "history-actions";

        const renameButton = document.createElement("button");
        renameButton.type = "button";
        renameButton.className = "history-action";
        renameButton.textContent = "✎";
        renameButton.title = "Renomear conversa";

        renameButton.addEventListener("click", () => {
            const newTitle = window.prompt(
                "Digite o novo nome da conversa:",
                item.title
            );

            if (newTitle !== null) {
                renameConversation(item.id, newTitle);
            }
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "history-action delete";
        deleteButton.textContent = "×";
        deleteButton.title = "Excluir conversa";

        deleteButton.addEventListener("click", () => {
            deleteConversation(item.id);
        });

        actions.appendChild(renameButton);
        actions.appendChild(deleteButton);

        container.appendChild(openButton);
        container.appendChild(actions);

        historyList.appendChild(container);
    });
}



function openHistory() {
    renderHistory();

    historyPanel.hidden = false;
    historyBackdrop.hidden = false;

    historyPanel.setAttribute("aria-hidden", "false");
    historyToggle.setAttribute("aria-expanded", "true");
}

function closeHistory() {
    historyPanel.hidden = true;
    historyBackdrop.hidden = true;

    historyPanel.setAttribute("aria-hidden", "true");
    historyToggle.setAttribute("aria-expanded", "false");
}

window.LYRIAHistory = {
    getAll: () => [...conversations]
        .sort((a, b) => b.updatedAt - a.updatedAt),

    open: openConversation,
    create: startNewConversation,
    rename: renameConversation,
    delete: deleteConversation,
    refresh: renderHistory
};




/* =====================================
   EVENTOS
===================================== */

/* EVENTOS DE IMAGEM */

imageButton.addEventListener("click", () => {
    imageInput.click();
});

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Selecione um arquivo de imagem válido.");
        imageInput.value = "";
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        alert("A imagem deve ter no máximo 10 MB.");
        imageInput.value = "";
        return;
    }

    if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
    }

    selectedImage = file;
    imagePreviewUrl = URL.createObjectURL(file);

    imagePreview.src = imagePreviewUrl;
    imagePreviewName.textContent = file.name;

    imagePreviewContainer.hidden = false;

    console.log("Imagem selecionada:", file.name);
});



removeImageButton.addEventListener("click", () => {
    clearSelectedImage();

    console.log("Imagem removida.");
});



sendButton.addEventListener("click", sendMessage);
sendButton.addEventListener("click", () => {
    console.log("LYRIA: botão de envio acionado");
});


input.addEventListener("keydown", event => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        sendMessage();
    }
});


/* EVENTOS DO HISTÓRICO */

historyToggle.addEventListener("click", openHistory);

historyClose.addEventListener("click", closeHistory);

historyBackdrop.addEventListener("click", closeHistory);

newChatButton.addEventListener("click", () => {
    startNewConversation();
    closeHistory();
    renderHistory();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !historyPanel.hidden) {
        closeHistory();
    }
});


/* =====================================
   INICIALIZAÇÃO
===================================== */

localStorage.setItem(CONVERSATION_KEY, conversationId);
loadHistory();
saveConversations();

console.log("LYRIA iniciada. Sistema de conversas conectado.");


/* =====================================
   LYRIA — NOTIFICAÇÕES PUSH
===================================== */

const VAPID_PUBLIC_KEY =
    "BEEl0l9dOp7FEnIUILZRKXz2Nj7wYa2tg9HlkK2oWLN5PobPkJx9cemZMTQmod70C5ihJNK94-Ocizu-stNepkY";

const PUSH_ENDPOINT =
    "https://lyria-core.sangonomia-pk.workers.dev/push";

const pushButton = document.getElementById("push-button");
const pushTestButton = document.getElementById("push-test-button");

let pushRegistration = null;
let pushSubscription = null;


/* CONVERTER CHAVE PÚBLICA */

function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - base64String.length % 4) % 4);

    const base64 = (base64String + padding)
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const rawData = atob(base64);

    return Uint8Array.from(
        [...rawData].map(char => char.charCodeAt(0))
    );
}


/* ATUALIZAR INTERFACE */

function updatePushInterface() {
    const active = !!pushSubscription;

    pushButton.textContent = active ? "♥" : "♡";

    pushButton.title = active
        ? "Desativar notificações"
        : "Ativar notificações";

    pushButton.setAttribute(
        "aria-label",
        pushButton.title
    );

    pushTestButton.hidden = !active;
}


/* REGISTRAR SERVICE WORKER */

async function preparePushRegistration() {
    if (!("serviceWorker" in navigator)) {
        throw new Error(
            "Este navegador não oferece suporte a notificações."
        );
    }

    pushRegistration = await navigator.serviceWorker.register(
        "./service-worker.js",
        { scope: "./" }
    );

    await navigator.serviceWorker.ready;

    pushSubscription =
        await pushRegistration.pushManager.getSubscription();

    updatePushInterface();

    return pushRegistration;
}


/* ENVIAR REQUISIÇÃO AO WORKER */

async function pushRequest(path, body, apiKey) {
    const response = await fetch(
        PUSH_ENDPOINT + path,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + apiKey
            },

            body: JSON.stringify(body)
        }
    );

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error(
            "O servidor retornou uma resposta inválida."
        );
    }

    if (!response.ok) {
        if (response.status === 401) {
            sessionStorage.removeItem(SESSION_KEY);
        }

        throw new Error(
            data.error || "Não foi possível concluir a operação."
        );
    }

    return data;
}


/* ATIVAR NOTIFICAÇÕES */

async function activatePushNotifications() {
    if (!("PushManager" in window) ||
        !("Notification" in window)) {

        throw new Error(
            "Seu navegador não oferece suporte completo a notificações."
        );
    }

    if (!window.isSecureContext) {
        throw new Error(
            "As notificações precisam de uma conexão segura HTTPS."
        );
    }

    const apiKey = getApiKey();

    if (!apiKey) return;

    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
        throw new Error(
            "A permissão foi negada. Ative as notificações nas configurações do navegador."
        );
    }

    const registration = await preparePushRegistration();

    let subscription =
        await registration.pushManager.getSubscription();

    if (!subscription) {
        subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,

            applicationServerKey:
                urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
        });
    }

    try {
        await pushRequest(
            "/subscribe",
            { subscription: subscription.toJSON() },
            apiKey
        );
    } catch (error) {
        if (!pushSubscription) {
            await subscription.unsubscribe();
        }

        throw error;
    }

    pushSubscription = subscription;

    updatePushInterface();

    alert(
        "Notificações ativadas! A LYRIA já pode enviar mensagens para este dispositivo. 💜"
    );
}


/* DESATIVAR NOTIFICAÇÕES */

async function deactivatePushNotifications() {
    const apiKey = getApiKey();

    if (!apiKey) return;

    if (!pushSubscription) return;

    await pushRequest(
        "/unsubscribe",
        { endpoint: pushSubscription.endpoint },
        apiKey
    );

    await pushSubscription.unsubscribe();

    pushSubscription = null;

    updatePushInterface();

    alert("Notificações desativadas.");
}


/* TESTAR NOTIFICAÇÃO */

async function testPushNotification() {
    const apiKey = getApiKey();

    if (!apiKey) return;

    pushTestButton.disabled = true;

    try {
        const data = await pushRequest(
            "/test",
            {},
            apiKey
        );

        if (Number(data.sent) > 0) {
            alert(
                "Teste enviado! Verifique se a notificação chegou ao seu dispositivo. 💜"
            );
        } else {
            throw new Error(
                "O servidor não confirmou nenhum envio. Enviados: " +
                (data.sent ?? 0) +
                ". Falhas: " +
                (data.failed ?? "não informado")
            );
        }

    } finally {
        pushTestButton.disabled = false;
    }
}


/* EVENTOS */

pushButton.addEventListener("click", async () => {
    pushButton.disabled = true;

    try {
        if (pushSubscription) {
            await deactivatePushNotifications();
        } else {
            await activatePushNotifications();
        }

    } catch (error) {
        alert("LYRIA: " + error.message);

        console.error(
            "Erro nas notificações:",
            error
        );

    } finally {
        pushButton.disabled = false;
    }
});


pushTestButton.addEventListener("click", async () => {
    try {
        await testPushNotification();

    } catch (error) {
        alert("Erro no teste: " + error.message);

        console.error(error);
    }
});


/* INICIALIZAÇÃO */

preparePushRegistration()
    .catch(error => {
        console.error(
            "Não foi possível preparar as notificações:",
            error
        );
    });
