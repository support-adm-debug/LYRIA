

/* =====================================
   LYRIA — SISTEMA DE COMANDOS
===================================== */

window.LYRIACommands = {

    list: [
        {
            command: "/formatar",
            description: "Formatar memória"
        },
        {
            command: "/limpar chat",
            description: "Limpar conversa atual"
        },
        {
            command: "/ajuda",
            description: "Mostrar comandos disponíveis"
        }
       
{
    command: "/lembrar",
    description: "Guardar uma lembrança permanente"
},
{
    command: "/memorias",
    description: "Consultar lembranças armazenadas"
},
{
    command: "/esquecer",
    description: "Apagar uma lembrança específica"
}

    ],

    execute(rawText, actions) {

        const command = rawText.trim().toLowerCase();

        if (!command.startsWith("/")) {
            return false;
        }

       
if (
    command === "/memorias" ||
    command.startsWith("/lembrar ") ||
    command.startsWith("/esquecer ")
) {
    return false;
}
       

        switch (command) {

            case "/formatar":
                if (actions.formatMemory) {
                    actions.formatMemory();
                } else {
                    actions.reply(
                        "O comando de formatação ainda precisa ser conectado."
                    );
                }
                return true;

            case "/limpar chat":
                actions.clearChat();
                return true;

            case "/ajuda":
                actions.reply(
                    "COMANDOS DA LYRIA\n\n" +
                    this.list.map(item =>
                        item.command + " — " + item.description
                    ).join("\n")
                );
                return true;

            default:
                actions.reply("Comando não reconhecido. Digite /ajuda.");
                return true;
        }
    }
};

console.log("LYRIA: Sistema de comandos carregado.");
