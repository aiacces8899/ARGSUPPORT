
(function () {
    "use strict";

    if (window.ARG_SUPPORT_V6) return;
    window.ARG_SUPPORT_V6 = true;

    const CONFIG = {
        brand: "aresgacor",

        color: "#3DB7B1",

        backgroundColor: "rgb(51, 51, 51)",

        mobileWidth: 767,

        widgetURL:
            "https://atlas.caltech.it.com/w/w.js",

        mobileImage:
            "https://www.image2url.com/r2/default/images/1796464474024-318d77c8-33e1-4e7c-ba3a-73d6458529d6.png",

        telegramURL:
            "https://find-arg.info/telegramofficial",

        launcherSelector:
            'button.bubble-btn[aria-label="Chat dengan ARESGACOR"]'
    };

    const MOBILE = window.matchMedia(
        `(max-width: ${CONFIG.mobileWidth}px)`
    );

    const observedRoots = new WeakSet();

    let scheduled = false;

    // =====================================
    // GANTI GAMBAR BUTTON KHUSUS MOBILE
    // =====================================

    const WIDGET_CSS = `

        @media (max-width: ${CONFIG.mobileWidth}px) {

            ${CONFIG.launcherSelector} {

                background-color: transparent !important;

                background-image:
                    url("${CONFIG.mobileImage}") !important;

                background-size: contain !important;

                background-position: center !important;

                background-repeat: no-repeat !important;

                border: none !important;

                box-shadow: none !important;

                opacity: 1 !important;

                visibility: visible !important;

                pointer-events: auto !important;
            }

            ${CONFIG.launcherSelector} svg {
                opacity: 0 !important;
            }

        }
    `;

    // =====================================
    // WARNA HALAMAN LAYANAN
    // =====================================

    const SERVICE_CSS = `

        .arg-service-background {
            background: ${CONFIG.backgroundColor} !important;
        }

        .arg-livechat-button {
            background: ${CONFIG.color} !important;
            border-color: ${CONFIG.color} !important;
            color: #FFFFFF !important;
        }

        .arg-service-icon {
            color: ${CONFIG.color} !important;
        }

        .arg-telegram-icon {
            background-color: ${CONFIG.color} !important;
            color: #FFFFFF !important;
        }

    `;

    // =====================================
    // PASANG CSS
    // =====================================

    function installCSS(root, css, id) {

        if (root.querySelector("#" + id)) return;

        const doc = root.nodeType === 9
            ? root
            : root.ownerDocument;

        const style = doc.createElement("style");

        style.id = id;
        style.textContent = css;

        if (root.nodeType === 9) {

            if (root.head) {
                root.head.appendChild(style);
            }

        } else {

            root.appendChild(style);

        }
    }

    // =====================================
    // DETEKSI WIDGET DAN SHADOW DOM
    // =====================================

    function scanWidget(root = document) {

        installCSS(
            root,
            WIDGET_CSS,
            "arg-widget-style-v6"
        );

        observeRoot(root);

        const elements = root.querySelectorAll("*");

        for (const el of elements) {

            if (el.shadowRoot) {

                scanWidget(el.shadowRoot);

            }

            if (el.tagName === "IFRAME") {

                try {

                    if (el.contentDocument) {
                        scanWidget(el.contentDocument);
                    }

                } catch (error) {
                    // Abaikan iframe lintas domain.
                }

            }
        }
    }

    // =====================================
    // CARI HALAMAN DUKUNGAN 24 JAM
    // =====================================

    function findServiceCard() {

        const elements = document.querySelectorAll(
            "h1,h2,h3,h4,div,span,p"
        );

        for (const el of elements) {

            if (el.children.length > 0) continue;

            if (
                el.textContent.trim() !==
                "Dukungan 24 Jam"
            ) continue;

            let card = el.parentElement;

            for (let i = 0; i < 6 && card; i++) {

                const buttons = card.querySelectorAll(
                    'button,a,[role="button"]'
                );

                const livechat = Array.from(buttons)
                    .find(function (button) {

                        return button.textContent
                            .trim()
                            .toUpperCase() === "LIVE CHAT";

                    });

                if (livechat) {

                    return {
                        card: card,
                        livechat: livechat
                    };

                }

                card = card.parentElement;
            }
        }

        return null;
    }

    // =====================================
    // UPDATE WARNA IKON
    // =====================================

    function updateIcon(svg) {

        svg.classList.add("arg-service-icon");

        svg.querySelectorAll("[fill],[stroke]")
            .forEach(function (item) {

                const fill = item.getAttribute("fill");

                const stroke = item.getAttribute("stroke");

                if (fill && fill !== "none") {

                    item.style.setProperty(
                        "fill",
                        CONFIG.color,
                        "important"
                    );

                }

                if (stroke && stroke !== "none") {

                    item.style.setProperty(
                        "stroke",
                        CONFIG.color,
                        "important"
                    );

                }
            });
    }

    // =====================================
    // UPDATE TELEGRAM
    // =====================================

    function updateTelegram() {

        const links = document.querySelectorAll(
            "a[href]"
        );

        for (const link of links) {

            const href = link.getAttribute("href") || "";

            if (
                !/telegramrotator|telegramofficial/i
                    .test(href)
            ) continue;

            if (href !== CONFIG.telegramURL) {

                link.setAttribute(
                    "href",
                    CONFIG.telegramURL
                );

            }

            link.setAttribute("target", "_blank");

            link.setAttribute(
                "rel",
                "noopener noreferrer"
            );

            const labels = link.querySelectorAll(
                "span,p,div"
            );

            for (const label of labels) {

                if (label.children.length > 0) continue;

                if (
                    /telegramrotator/i.test(
                        label.textContent
                    )
                ) {

                    label.textContent = "Telegram";

                }
            }

            link.querySelectorAll("svg")
                .forEach(function (svg) {

                    const parent = svg.parentElement;

                    if (!parent) return;

                    const rect =
                        parent.getBoundingClientRect();

                    if (
                        rect.width >= 35 &&
                        rect.width <= 80 &&
                        rect.height >= 35 &&
                        rect.height <= 80
                    ) {

                        parent.classList.add(
                            "arg-telegram-icon"
                        );

                    }
                });
        }
    }

    // =====================================
    // UPDATE HALAMAN LAYANAN
    // =====================================

    function updateServicePage() {

        const result = findServiceCard();

        // Bersihkan warna latar saat pindah halaman.
        if (!result) {

            document.querySelectorAll(
                ".arg-service-background"
            ).forEach(function (el) {

                el.classList.remove(
                    "arg-service-background"
                );

            });

            return;
        }

        const card = result.card;

        const livechat = result.livechat;

        livechat.classList.add(
            "arg-livechat-button"
        );

        card.querySelectorAll("svg")
            .forEach(updateIcon);

        // Cari container halaman layanan.
        const page = card.closest(
            'main,[role="main"]'
        );

        if (page) {

            page.classList.add(
                "arg-service-background"
            );

        } else {

            const parent = card.parentElement;

            if (
                parent &&
                parent !== document.body &&
                parent !== document.documentElement
            ) {

                parent.classList.add(
                    "arg-service-background"
                );

            }
        }

        updateTelegram();
    }

    // =====================================
    // REFRESH
    // =====================================

    function refresh() {

        if (MOBILE.matches) {
            scanWidget();
        }

        updateServicePage();
    }

    function scheduleRefresh() {

        if (scheduled) return;

        scheduled = true;

        setTimeout(function () {

            scheduled = false;

            refresh();

        }, 300);
    }

    // =====================================
    // MONITOR PERUBAHAN WEBSITE
    // =====================================

    function observeRoot(root) {

        if (!root || observedRoots.has(root)) return;

        observedRoots.add(root);

        const observer = new MutationObserver(
            scheduleRefresh
        );

        observer.observe(root, {

            childList: true,

            subtree: true

        });
    }

    // =====================================
    // LOAD WIDGET ASLI
    // =====================================

    function loadWidget() {

        const exists = Array.from(
            document.scripts
        ).some(function (script) {

            return script.src === CONFIG.widgetURL;

        });

        if (exists) return;

        const widget = document.createElement("script");

        widget.src = CONFIG.widgetURL;

        widget.async = true;

        widget.dataset.brand = CONFIG.brand;

        widget.addEventListener(
            "load",
            scheduleRefresh
        );

        widget.addEventListener(
            "error",
            function () {

                console.warn(
                    "[ARG V6] Widget gagal dimuat."
                );

            }
        );

        document.body.appendChild(widget);
    }

    // =====================================
    // INITIALIZATION
    // =====================================

    function init() {

        installCSS(
            document,
            WIDGET_CSS,
            "arg-widget-style-v6"
        );

        installCSS(
            document,
            SERVICE_CSS,
            "arg-service-style-v6"
        );

        observeRoot(document);

        loadWidget();

        refresh();

        if (MOBILE.addEventListener) {

            MOBILE.addEventListener(
                "change",
                scheduleRefresh
            );

        } else {

            MOBILE.addListener(scheduleRefresh);

        }

        [
            500,
            1000,
            2000,
            4000,
            8000,
            15000
        ].forEach(function (delay) {

            setTimeout(refresh, delay);

        });

        console.info(
            "[ARG SUPPORT V6] Active"
        );
    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            init,
            { once: true }
        );

    } else {

        init();

    }

})();
