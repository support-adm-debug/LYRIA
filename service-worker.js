
self.addEventListener("push", event => {
    let data = {};

    try {
        data = event.data ? event.data.json() : {};
    } catch {
        data = {
            title: "LYRIA",
            body: event.data
                ? event.data.text()
                : "Tenho uma mensagem para você. 💜"
        };
    }

    const title = data.title || "LYRIA";

    const options = {
        body: data.body || "Tenho uma mensagem para você. 💜",

        tag: "lyria-notification",

        renotify: true,

        data: {
            url: data.url || "./"
        }
    };

    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});


self.addEventListener("notificationclick", event => {
    event.notification.close();

    const target = new URL(
        event.notification.data?.url || "./",
        self.registration.scope
    ).href;

    event.waitUntil(
        clients.matchAll({
            type: "window",
            includeUncontrolled: true
        }).then(windowClients => {
            for (const client of windowClients) {
                if (client.url.startsWith(self.registration.scope)) {
                    return client.focus().then(() => {
                        return client.navigate(target);
                    });
                }
            }

            return clients.openWindow(target);
        })
    );
});
