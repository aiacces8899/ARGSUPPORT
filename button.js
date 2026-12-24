
(function () {
    "use strict";

    if (window.ARG_SUPPORT_V12) return;
    window.ARG_SUPPORT_V12 = true;

    // ==========================================
    // CONFIGURATION
    // ==========================================

    const CONFIG = {
        breakpoint: 768,

        color: "#3DB7B1",
        background: "#333333",

        navigationSize: 28,
        navigationScale: 1.5,

        desktopSize: 60,
        desktopRight: 30,
        desktopBottom: 25,

        popupWidth: 370,

        imageURL:
            "https://www.image2url.com/r2/default/images/1796464474024-318d77c8-33e1-4e7c-ba3a-73d6458529d6.png",

        livechatURL:
            "https://chat.onechat.dev/index.html?id=f64ca339-1087-423d-ad93-3d11747608b8&language=id&unverifiedAdditionalData=%7B%22custom_action_user_token%22%3A%22_ONLINE_ID_%22%7D",

        telegramURL:
            "https://find-arg.info/telegramofficial",

        launcherSelector:
            'button.bubble-btn[aria-label="Chat dengan ARESGACOR"]',

        labelSelector:
            'span[class*="variant-captionMedium"]'
    };

    const SCREEN = window.matchMedia(
        `(min-width: ${CONFIG.breakpoint}px)`
    );

    let host, root, panel, floating;
    let previousFocus;
    let scheduled = false;

    const observed = new WeakSet();

    // ==========================================
    // ICONS
    // ==========================================

    const CHAT_ICON = `
        <svg viewBox="0 0 64 64"
             fill="currentColor">
            <path d="M9 8h29a8 8 0 0 1 8 8v17
            a8 8 0 0 1-8 8H25L13 51V41H9
            a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8Z"/>
            <path d="M49 22h5a8 8 0 0 1 8 8v15
            a8 8 0 0 1-8 8h-2v9L41 53H29
            a8 8 0 0 1-8-8h17a12 12 0 0 0
            12-12V22Z"/>
        </svg>
    `;

    const TELEGRAM_ICON = `
        <svg viewBox="0 0 24 24"
             fill="currentColor">
            <path d="M21.7 3.3 2.9 10.6
            c-1.3.5-1.3 1.2-.2 1.5l4.8 1.5
            1.9 5.8c.2.6.1.8.7.8.5 0 .7-.2
            1-.5l2.3-2.2 4.9 3.6c.9.5 1.5.2
            1.7-.8l3.1-15.7c.3-1.3-.5-1.9-1.3
            ZM9 13.2l10.6-6.7c.5-.3.9-.1.5.3
            l-8.7 7.9-.4 4.1-1.3-4.4Z"/>
        </svg>
    `;

    // ==========================================
    // CSS NAVIGASI WEBSITE
    // ==========================================

    const NAV_CSS = `

        ${CONFIG.launcherSelector} {
            display: none !important;
        }

        .arg-nav-image {
            display: none !important;
        }

        @media (max-width: 767.98px) {

            .arg-nav-original.arg-ready {
                display: none !important;
            }

            .arg-nav-image.arg-ready {

                display: block !important;

                width: ${CONFIG.navigationSize}px !important;
                height: ${CONFIG.navigationSize}px !important;

                min-width: ${CONFIG.navigationSize}px !important;
                min-height: ${CONFIG.navigationSize}px !important;

                max-width: ${CONFIG.navigationSize}px !important;
                max-height: ${CONFIG.navigationSize}px !important;

                object-fit: contain !important;

                transform:
                    scale(${CONFIG.navigationScale}) !important;

                transform-origin: center center !important;

                margin: 0 !important;
                padding: 0 !important;

                border: 0 !important;
                background: transparent !important;

                flex-shrink: 0 !important;

                pointer-events: none !important;
            }
        }
    `;

    // ==========================================
    // CSS PUSAT LAYANAN RESPONSIVE
    // ==========================================

    const CSS = `

        :host {
            all: initial;
            font-family: Arial, sans-serif;
        }

        * {
            box-sizing: border-box;
        }

        [hidden] {
            display: none !important;
        }

        a, button {
            -webkit-tap-highlight-color: transparent;
        }

        /* FLOATING BUTTON */

        #arg-floating {

            position: fixed;

            right: ${CONFIG.desktopRight}px;
            bottom: ${CONFIG.desktopBottom}px;

            width: ${CONFIG.desktopSize}px;
            height: ${CONFIG.desktopSize}px;

            padding: 0;
            margin: 0;
            border: 0;

            background: transparent;

            display: none;

            align-items: center;
            justify-content: center;

            cursor: pointer;
            pointer-events: auto;

            transition: transform .18s ease;
        }

        #arg-floating img {

            width: 100%;
            height: 100%;

            object-fit: contain;

            display: block;

            pointer-events: none;
        }

        #arg-floating:hover {
            transform: scale(1.08);
        }

        #arg-floating:active {
            transform: scale(.95);
        }

        .arg-fallback {

            width: 100%;
            height: 100%;

            border-radius: 50%;

            background: ${CONFIG.color};

            color: #FFFFFF;

            display: flex;

            align-items: center;
            justify-content: center;
        }

        .arg-fallback svg {
            width: 55%;
            height: 55%;
        }

        /* PANEL LAYANAN */

        #arg-panel {

            position: fixed;

            inset: 0;

            background: ${CONFIG.background};

            color: #FFFFFF;

            overflow-y: auto;

            overscroll-behavior: contain;

            pointer-events: auto;

            padding: 16px 16px 30px;

            font-family: Arial, sans-serif;

            animation: arg-enter .18s ease;
        }

        @keyframes arg-enter {
            from {
                opacity: 0;
                transform: translateY(8px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .arg-header {

            max-width: 540px;

            margin: 0 auto;

            display: flex;

            align-items: center;
            justify-content: space-between;

            padding: 8px 0;
        }

        .arg-title {

            font-size: 15px;

            font-weight: 700;
        }

        .arg-close {

            width: 36px;
            height: 36px;

            border-radius: 50%;

            border: 1px solid #ffffff30;

            background: #ffffff12;

            color: #FFFFFF;

            font-size: 24px;

            display: flex;

            align-items: center;
            justify-content: center;

            cursor: pointer;
        }

        .arg-content {

            width: 100%;

            max-width: 540px;

            margin: 55px auto 0;
        }

        .arg-main-card {

            position: relative;

            background: #FFFFFF;

            border-radius: 12px;

            padding: 65px 18px 24px;

            text-align: center;

            box-shadow: 0 5px 20px #0002;
        }

        .arg-logo {

            position: absolute;

            top: -46px;
            left: 50%;

            transform: translateX(-50%);

            width: 94px;
            height: 94px;

            border: 4px solid ${CONFIG.color};

            border-radius: 50%;

            background: #FFFFFF;

            color: ${CONFIG.color};

            display: flex;

            align-items: center;
            justify-content: center;
        }

        .arg-logo svg {
            width: 52px;
            height: 52px;
        }

        .arg-heading {

            font-size: 22px;

            font-weight: 800;

            line-height: 1.3;

            color: #151515;

            margin: 0 0 13px;
        }

        .arg-description {

            font-size: 13px;

            color: #777777;

            line-height: 1.6;

            margin: 0 0 15px;
        }

        .arg-livechat {

            width: 100%;

            min-height: 49px;

            background: ${CONFIG.color};

            border-radius: 7px;

            color: #FFFFFF;

            font-size: 14px;

            font-weight: 700;

            text-decoration: none;

            display: flex;

            align-items: center;
            justify-content: center;

            cursor: pointer;
        }

        .arg-livechat:hover {
            filter: brightness(1.05);
        }

        .arg-telegram-card {

            margin-top: 18px;

            padding: 13px 18px;

            background: #FFFFFF;

            border-radius: 10px;

            box-shadow: 0 5px 20px #0002;
        }

        .arg-telegram-link {

            min-height: 76px;

            padding: 12px;

            display: flex;

            align-items: center;

            gap: 12px;

            border: 1px solid #DDDDDD;

            border-radius: 10px;

            background: #FAFAFA;

            color: #333333;

            text-decoration: none;
        }

        .arg-telegram-logo {

            width: 46px;
            height: 46px;

            flex-shrink: 0;

            border-radius: 50%;

            background: ${CONFIG.color};

            color: #FFFFFF;

            display: flex;

            align-items: center;
            justify-content: center;
        }

        .arg-telegram-logo svg {
            width: 26px;
            height: 26px;
        }

        .arg-telegram-info {
            flex: 1;
            min-width: 0;
        }

        .arg-telegram-info strong {

            display: block;

            font-size: 14px;

            color: #333333;
        }

        .arg-telegram-info small {

            display: block;

            margin-top: 5px;

            font-size: 11px;

            color: #888888;
        }

        .arg-arrow {

            width: 28px;
            height: 28px;

            flex-shrink: 0;

            border: 1px solid #333333;

            border-radius: 50%;

            display: flex;

            align-items: center;
            justify-content: center;

            font-size: 20px;
        }

        /* LAYAR BESAR: POPUP KANAN BAWAH */

        @media (min-width: ${CONFIG.breakpoint}px) {

            #arg-floating {
                display: flex;
            }

            #arg-panel {

                inset: auto;

                right: ${CONFIG.desktopRight}px;

                bottom: ${
                    CONFIG.desktopBottom +
                    CONFIG.desktopSize + 15
                }px;

                width: ${CONFIG.popupWidth}px;

                max-width: calc(100vw - 40px);

                max-height: calc(100vh - 125px);

                max-height: calc(100dvh - 125px);

                padding: 16px;

                border: 1px solid #ffffff20;

                border-radius: 16px;

                box-shadow:
                    0 12px 45px rgba(0,0,0,.45);
            }

            .arg-content {
                margin-top: 55px;
            }

            .arg-heading {
                font-size: 21px;
            }
        }

        /* LAYAR KECIL: FULL SCREEN */

        @media (max-width: 767.98px) {

            #arg-panel {

                width: 100%;

                height: 100%;

                height: 100dvh;

                padding-top:
                    max(16px, env(safe-area-inset-top));

                padding-bottom:
                    max(30px, env(safe-area-inset-bottom));
            }
        }

        @media (prefers-reduced-motion: reduce) {

            #arg-panel {
                animation: none;
            }

            #arg-floating {
                transition: none;
            }
        }
    `;

    // ==========================================
    // MEMBUAT INTERFACE
    // ==========================================

    function createInterface() {

        if (host && host.isConnected) return;

        host = document.createElement("div");

        host.id = "arg-support-v12";

        host.style.cssText = `
            position: fixed !important;
            inset: 0 !important;
            pointer-events: none !important;
            z-index: 2147483647 !important;
        `;

        root = host.attachShadow({
            mode: "open"
        });

        root.innerHTML = `

            <style>${CSS}</style>

            <button id="arg-floating"
                    type="button"
                    aria-label="Pusat Layanan"
                    aria-expanded="false">

                <span class="arg-fallback">
                    ${CHAT_ICON}
                </span>

                <img alt="Chat" hidden>

            </button>

            <section id="arg-panel"
                     role="dialog"
                     aria-label="Pusat Layanan"
                     hidden>

                <div class="arg-header">

                    <div class="arg-title">
                        Pusat Layanan
                    </div>

                    <button class="arg-close"
                            type="button"
                            aria-label="Tutup">
                        ×
                    </button>

                </div>

                <div class="arg-content">

                    <div class="arg-main-card">

                        <div class="arg-logo">
                            ${CHAT_ICON}
                        </div>

                        <h2 class="arg-heading">
                            Dukungan 24 Jam
                        </h2>

                        <p class="arg-description">
                            Kami selalu siap menerima
                            pertanyaan Anda.
                        </p>

                        <a class="arg-livechat"
                           href="${CONFIG.livechatURL}"
                           target="_self">

                            LIVE CHAT

                        </a>

                    </div>

                    <div class="arg-telegram-card">

                        <a class="arg-telegram-link"
                           href="${CONFIG.telegramURL}"
                           target="_blank"
                           rel="noopener noreferrer">

                            <div class="arg-telegram-logo">
                                ${TELEGRAM_ICON}
                            </div>

                            <div class="arg-telegram-info">

                                <strong>
                                    Telegram Official
                                </strong>

                                <small>
                                    Hubungi customer service
                                </small>

                            </div>

                            <div class="arg-arrow">
                                ›
                            </div>

                        </a>

                    </div>

                </div>

            </section>
        `;

        floating = root.querySelector(
            "#arg-floating"
        );

        panel = root.querySelector(
            "#arg-panel"
        );

        const image = floating.querySelector("img");

        const fallback = floating.querySelector(
            ".arg-fallback"
        );

        image.onload = function () {
            image.hidden = false;
            fallback.hidden = true;
        };

        image.onerror = function () {
            image.hidden = true;
            fallback.hidden = false;
        };

        image.src = CONFIG.imageURL;

        // Desktop tidak langsung redirect.
        // Hanya membuka atau menutup popup.

        floating.addEventListener(
            "click",
            toggleService
        );

        root.querySelector(".arg-close")
            .addEventListener(
                "click",
                closeService
            );

        document.body.appendChild(host);
    }

    // ==========================================
    // BUKA / TUTUP POPUP
    // ==========================================

    function openService() {

        if (!panel) return;

        if (panel.hidden) {
            previousFocus = document.activeElement;
        }

        panel.hidden = false;

        panel.scrollTop = 0;

        floating.setAttribute(
            "aria-expanded",
            "true"
        );

        root.querySelector(".arg-close")
            .focus({
                preventScroll: true
            });
    }

    function closeService() {

        if (!panel || panel.hidden) return;

        panel.hidden = true;

        floating.setAttribute(
            "aria-expanded",
            "false"
        );

        if (
            previousFocus &&
            previousFocus.isConnected
        ) {
            previousFocus.focus({
                preventScroll: true
            });
        }
    }

    function toggleService() {

        if (!panel) return;

        if (panel.hidden) {
            openService();
        } else {
            closeService();
        }
    }

    // ==========================================
    // INSTALL CSS NAVIGASI
    // ==========================================

    function installNavCSS(currentRoot) {

        if (
            currentRoot.querySelector(
                "#arg-nav-style-v12"
            )
        ) return;

        const style = document.createElement(
            "style"
        );

        style.id = "arg-nav-style-v12";

        style.textContent = NAV_CSS;

        if (currentRoot.nodeType === 9) {

            currentRoot.head.appendChild(style);

        } else {

            currentRoot.appendChild(style);
        }
    }

    // ==========================================
    // DETEKSI ITEM CHAT
    // ==========================================

    function findChatItem(label) {

        let item = label.parentElement;

        for (
            let i = 0;
            i < 5 && item;
            i++
        ) {

            const labels = item.querySelectorAll(
                CONFIG.labelSelector
            );

            if (labels.length > 1) return null;

            const icon = item.querySelector("svg");

            if (
                labels.length === 1 &&
                labels[0] === label &&
                icon
            ) {

                return {
                    item,
                    icon
                };
            }

            item = item.parentElement;
        }

        return null;
    }

    // ==========================================
    // TIMPA GAMBAR CHAT
    // ==========================================

    function replaceChatIcons(currentRoot) {

        const labels = currentRoot.querySelectorAll(
            CONFIG.labelSelector
        );

        for (const label of labels) {

            if (
                label.textContent.trim() !== "Chat"
            ) continue;

            const result = findChatItem(label);

            if (!result) continue;

            const { item, icon } = result;

            item.classList.add(
                "arg-navigation-chat"
            );

            icon.classList.add(
                "arg-nav-original"
            );

            const existing = item.querySelector(
                ".arg-nav-image"
            );

            if (existing) {

                if (
                    existing.complete &&
                    existing.naturalWidth > 0
                ) {

                    existing.classList.add(
                        "arg-ready"
                    );

                    icon.classList.add(
                        "arg-ready"
                    );
                }

                continue;
            }

            const image = document.createElement(
                "img"
            );

            image.className = "arg-nav-image";

            image.alt = "";

            image.width = CONFIG.navigationSize;

            image.height = CONFIG.navigationSize;

            image.draggable = false;

            image.setAttribute(
                "aria-hidden",
                "true"
            );

            image.onload = function () {

                image.classList.add("arg-ready");

                icon.classList.add("arg-ready");
            };

            image.onerror = function () {

                icon.classList.remove("arg-ready");

                image.remove();
            };

            icon.insertAdjacentElement(
                "afterend",
                image
            );

            image.src = CONFIG.imageURL;
        }
    }

    // ==========================================
    // DETEKSI KLIK CHAT BAWAAN
    // ==========================================

    function isChatNavigation(target) {

        if (
            !target ||
            typeof target.closest !== "function"
        ) return false;

        if (
            target.closest(".arg-navigation-chat")
        ) return true;

        let element = target;

        for (
            let i = 0;
            i < 6 && element;
            i++
        ) {

            const labels = Array.from(
                element.querySelectorAll(
                    CONFIG.labelSelector
                )
            );

            if (
                element.matches(CONFIG.labelSelector)
            ) {
                labels.push(element);
            }

            if (labels.length > 1) return false;

            const chat = labels.find(
                label =>
                    label.textContent.trim() === "Chat"
            );

            if (
                chat &&
                element.querySelector("svg")
            ) return true;

            element = element.parentElement;
        }

        return false;
    }

    // ==========================================
    // INTERCEPT CLICK
    // ==========================================

    function bindEvents() {

        window.addEventListener(
            "click",
            function (event) {

                const path = event.composedPath();

                // Klik dalam popup tidak dicegat.

                if (host && path.includes(host)) {
                    return;
                }

                const isChat = path.some(
                    element =>
                        element &&
                        element.classList &&
                        element.classList.contains(
                            "arg-navigation-chat"
                        )
                ) || isChatNavigation(event.target);

                if (isChat && !SCREEN.matches) {

                    event.preventDefault();

                    event.stopPropagation();

                    event.stopImmediatePropagation();

                    openService();

                    return;
                }

                // Desktop: klik di luar popup
                // akan menutup popup.

                if (SCREEN.matches) {
                    closeService();
                }

            },
            true
        );

        document.addEventListener(
            "keydown",
            function (event) {

                if (event.key === "Escape") {
                    closeService();
                }
            }
        );
    }

    // ==========================================
    // MONITOR WEBSITE DINAMIS
    // ==========================================

    function observeRoot(currentRoot) {

        if (observed.has(currentRoot)) return;

        observed.add(currentRoot);

        const observer = new MutationObserver(
            scheduleRefresh
        );

        observer.observe(currentRoot, {
            childList: true,
            subtree: true,
            characterData: true
        });
    }

    function scanWebsite(currentRoot = document) {

        if (currentRoot === root) return;

        installNavCSS(currentRoot);

        observeRoot(currentRoot);

        replaceChatIcons(currentRoot);

        for (
            const element of
            currentRoot.querySelectorAll("*")
        ) {

            if (
                element.shadowRoot &&
                element.shadowRoot !== root
            ) {

                scanWebsite(
                    element.shadowRoot
                );
            }
        }
    }

    function refresh() {

        if (!host || !host.isConnected) {
            createInterface();
        }

        scanWebsite();
    }

    function scheduleRefresh() {

        if (scheduled) return;

        scheduled = true;

        setTimeout(function () {

            scheduled = false;

            refresh();

        }, 250);
    }

    // ==========================================
    // RESPONSIVE OTOMATIS
    // ==========================================

    function updateResponsive() {

        // Popup yang sedang terbuka tetap terbuka.
        // CSS otomatis mengubah bentuknya.

        scheduleRefresh();
    }

    // ==========================================
    // INITIALIZATION
    // ==========================================

    function init() {

        createInterface();

        bindEvents();

        refresh();

        if (SCREEN.addEventListener) {

            SCREEN.addEventListener(
                "change",
                updateResponsive
            );

        } else {

            SCREEN.addListener(
                updateResponsive
            );
        }

        window.addEventListener(
            "pageshow",
            refresh
        );

        [500, 1500, 3000, 6000, 10000]
            .forEach(function (delay) {

                setTimeout(refresh, delay);
            });

        window.ARGSupport = {

            version: "12.0",

            open: openService,

            close: closeService,

            toggle: toggleService,

            refresh: refresh
        };

        console.info(
            "[ARG SUPPORT V12] Responsive Active"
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
