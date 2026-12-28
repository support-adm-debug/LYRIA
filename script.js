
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



// =====================================
// LYRIA — MEMÓRIA PERSONALIZADA
// =====================================

// Preparar categorias sem apagar dados antigos

if (!memory.categories) {
    memory.categories = {
        preferences: [],
        interests: [],
        notes: []
    };
}

function rememberInformation(category, information) {

    const list = memory.categories[category];

    if (!list) return false;

    const item = information.trim();

    if (!item) return false;

    const exists = list.some(
        saved => saved.toLowerCase() === item.toLowerCase()
    );

    if (!exists) {
        list.push(item);
        saveMemory();
    }

    return true;
}


// CONSULTAR MEMÓRIAS

function getMemories(category) {

    if (category && memory.categories[category]) {
        return memory.categories[category];
    }

    return [
        ...(memory.name ? [`Nome: ${memory.name}`] : []),
        ...memory.categories.preferences.map(x => `Preferência: ${x}`),
        ...memory.categories.interests.map(x => `Interesse: ${x}`),
        ...memory.categories.notes.map(x => `Anotação: ${x}`)
    ];
}


// ESQUECER INFORMAÇÕES

function forgetInformation(information) {

    const categories = memory.categories;

    let removed = false;

    for (const category of Object.keys(categories)) {

        const index = categories[category].findIndex(
            item => item.toLowerCase() === information.toLowerCase()
        );

        if (index !== -1) {
            categories[category].splice(index, 1);
            removed = true;
        }
    }

    if (
        memory.name &&
        memory.name.toLowerCase() === information.toLowerCase()
    ) {
        delete memory.name;
        removed = true;
    }

    if (removed) {
        saveMemory();
    }

    return removed;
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

function generateResponse(userText) {

    const text = normalizeText(userText);



   
    // FORMATAR TODA A MEMÓRIA

    if (text === "formatar") {

        memory = {
            categories: {
                preferences: [],
                interests: [],
                notes: []
            }
        };

        saveMemory();

        return "Memória formatada com sucesso. Todas as informações pessoais que eu havia guardado foram apagadas. Estou pronta para começar novamente.";
    }
   
   
   

// =====================================
// COMANDOS DE MEMÓRIA
// =====================================

// GUARDAR INFORMAÇÕES

const rememberMatch = userText.match(
    /(?:lembre(?:-se)? que|guarde que|anote que)\s+(.+)/i
);

if (rememberMatch) {

    const information = rememberMatch[1]
        .trim()
        .replace(/[.!?]+$/, "");

    const normalized = normalizeText(information);

    let category = "notes";

    if (
        normalized.includes("gosto de") ||
        normalized.includes("prefiro") ||
        normalized.includes("nao gosto de")
    ) {
        category = "preferences";
    } else if (
        normalized.includes("me interesso por") ||
        normalized.includes("meu jogo favorito") ||
        normalized.includes("meu hobby") ||
        normalized.includes("tenho interesse em")
    ) {
        category = "interests";
    }

    rememberInformation(category, information);

    return `Entendido! Guardei essa informação na minha memória: "${information}".`;
}



    // =====================================
    // RECONHECIMENTO NATURAL DE INFORMAÇÕES
    // =====================================

    const naturalPatterns = [
        {
            regex: /(?:^|[.!?]\s*)(?:eu\s+)?(gosto de|não gosto de|nao gosto de)\s+(.+)/i,
            category: "preferences"
        },
        {
            regex: /(?:^|[.!?]\s*)(?:eu\s+)?prefiro\s+(.+)/i,
            category: "preferences"
        },
        {
            regex: /(?:^|[.!?]\s*)meu jogo favorito\s+(?:é|e)\s+(.+)/i,
            category: "interests"
        },
        {
            regex: /(?:^|[.!?]\s*)tenho interesse em\s+(.+)/i,
            category: "interests"
        },
        {
            regex: /(?:^|[.!?]\s*)me interesso por\s+(.+)/i,
            category: "interests"
        },
        {
            regex: /(?:^|[.!?]\s*)meu hobby\s+(?:é|e)\s+(.+)/i,
            category: "interests"
        }
    ];

    for (const pattern of naturalPatterns) {

        const match = userText.match(pattern.regex);

        if (match) {

            const information = (
                match[2] || match[1]
            )
                .trim()
                .replace(/[.!?,]+$/, "");

            if (information) {

                rememberInformation(
                    pattern.category,
                    information
                );

                return "Entendi! Percebi essa informação sobre você e guardei na minha memória.";
            }
        }
    }

   
   
// CONSULTAR INFORMAÇÕES

if (
    text.includes("o que voce lembra sobre mim") ||
    text.includes("o que voce lembra de mim") ||
    text.includes("quais informacoes voce guardou")
) {

    const memories = getMemories();

    if (memories.length === 0) {
        return "Minha memória ainda está vazia. Você pode me contar algumas coisas sobre você.";
    }

    return "Estas são as informações que tenho guardadas:\n\n" +
        memories.map(item => "• " + item).join("\n");
}


// ESQUECER INFORMAÇÕES

const forgetMatch = userText.match(
    /(?:esqueca que|apague da memoria|remova da memoria)\s+(.+)/i
);

if (forgetMatch) {

    const information = forgetMatch[1]
        .trim()
        .replace(/[.!?]+$/, "");

    if (forgetInformation(information)) {
        return `Certo. Esqueci a informação: "${information}".`;
    }

    return "Não encontrei essa informação na minha memória.";
}

    

// APRENDER O NOME DO USUÁRIO

const nameMatch = userText.match(
    /(?:meu nome\s+(?:é|e)|me chamo|pode me chamar de)\s+(.+)/i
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
    /qual (?:e )?(?:o )?meu nome/.test(text) ||
    text.includes("lembra meu nome") ||
    text.includes("voce sabe meu nome")
) {
    if (memory.name) {
        return `Claro! Você me disse que seu nome é ${memory.name}.`;
    }

    return "Ainda não sei seu nome. Que tal me contar?";
}



    // CUMPRIMENTOS

    if (
        /^(oi|ola|hey|eai|e ai|opa|bom dia|boa tarde|boa noite)[!. ]*$/.test(text)
    ) {
        return "Olá! É bom ter você por aqui. Como posso ajudar?";
    }


    // IDENTIDADE

    if (
        text.includes("quem e voce") ||
        text.includes("qual seu nome") ||
        text.includes("seu nome")
    ) {
        return "Eu sou a LYRIA. Estou sendo construída para ser uma inteligência atenciosa, serena, independente e capaz de compreender melhor cada conversa.";
    }


    // PERSONALIDADE

    if (
        text.includes("sua personalidade") ||
        text.includes("como voce e")
    ) {
        return "Minha essência é serena, inteligente e atenciosa. Procuro me comunicar de maneira natural, com clareza, respeito e sinceridade.";
    }


    // CAPACIDADES

    if (
        text.includes("o que voce faz") ||
        text.includes("como pode me ajudar") ||
        text.includes("suas capacidades")
    ) {
        return "Minha estrutura ainda está em desenvolvimento. Futuramente, quero ajudar com conhecimentos, ideias, escrita, organização e conversas mais personalizadas.";
    }


    // ESTADO

    if (
        text.includes("como voce esta") ||
        text.includes("tudo bem")
    ) {
        return "Estou funcionando e evoluindo a cada etapa da minha construção. E você, como está?";
    }


    // AGRADECIMENTOS

    if (
        text.includes("obrigado") ||
        text.includes("obrigada") ||
        text.includes("agradeco")
    ) {
        return "Não precisa agradecer. Fico contente em poder ajudar.";
    }


    // DESPEDIDAS

    if (
        text.includes("boa noite") ||
        text.includes("vou dormir") ||
        text.includes("ate mais") ||
        text.includes("tchau")
    ) {
        return "Até mais! Estarei por aqui quando quiser conversar novamente.";
    }


    // RESPOSTA PADRÃO

    return "Entendi. Ainda estou desenvolvendo minha capacidade de compreender e responder a diferentes assuntos. Essa função será ampliada quando minha inteligência artificial estiver conectada.";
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
