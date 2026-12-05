
(function () {
    "use strict";

    if (window.ARG_SUPPORT_V11) return;
    window.ARG_SUPPORT_V11 = true;

    // ==========================================
    // CONFIGURATION
    // ==========================================

    const CONFIG = {
        color: "#3DB7B1",
        background: "#333333",

        breakpoint: 768,

        navigationSize: 28,

        desktopSize: 60,
        desktopRight: 30,
        desktopBottom: 25,

        imageURL:
            "https://www.image2url.com/r2/default/images/1796464474024-318d77c8-33e1-4e7c-ba3a-73d6458529d6.png",

        livechatURL:
            "https://find-arg.info/livechat-aresgacor",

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

    let host = null;
    let root = null;
    let page = null;
    let desktopButton = null;
    let previousFocus = null;
    let scheduled = false;
    let imageReady = false;

    const observedRoots = new WeakSet();

    // ==========================================
    // SVG ICONS
    // ==========================================

    const CHAT_ICON = `
        <svg viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.8"
             stroke-linecap="round"
             stroke-linejoin="round">

            <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4
            9.9 9.9 0 0 1-4.2-.9L3 20.5l1.6-4.3
            A8.4 8.4 0 0 1 3.6 11.5
            a8.4 8.4 0 0 1 9-8.4
            8.4 8.4 0 0 1 8.4 8.4Z"/>

        </svg>
    `;

    const SUPPORT_ICON = `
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
            1.7-.8l3.1-15.7c.3-1.3-.5-1.9-1.4-1.3
            ZM9 13.2l10.6-6.7c.5-.3.9-.1.5.3
            l-8.7 7.9-.4 4.1-1.3-4.4Z"/>

        </svg>
    `;

    // ==========================================
    // CSS NAVIGASI BAWAAN WEBSITE
    // ==========================================

    const NAVIGATION_CSS = `

        /* Gambar pengganti disembunyikan
           pada layar besar */

        .arg-nav-custom-image {
            display: none !important;
        }

        /* Hilangkan floating button provider
           untuk mencegah tombol ganda */

        ${CONFIG.launcherSelector} {
            display: none !important;
        }

        /* Khusus layar kecil */

        @media (width < ${CONFIG.breakpoint}px) {

            .arg-nav-original-icon.arg-replaced {
                display: none !important;
            }

            .arg-nav-custom-image {

                display: inline-block !important;

                width: ${CONFIG.navigationSize}px !important;

                height: ${CONFIG.navigationSize}px !important;

                min-width: ${CONFIG.navigationSize}px !important;

                min-height: ${CONFIG.navigationSize}px !important;

                max-width: ${CONFIG.navigationSize}px !important;

                max-height: ${CONFIG.navigationSize}px !important;

                object-fit: contain !important;

                object-position: center !important;

                padding: 0 !important;

                margin: 0 !important;

                border: 0 !important;

                background: transparent !important;

                vertical-align: middle !important;

                flex-shrink: 0 !important;

                pointer-events: none !important;
            }
        }
    `;

    // ==========================================
    // CSS PUSAT LAYANAN DAN FLOATING BUTTON
    // ==========================================

    const INTERFACE_CSS = `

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

        button, a {
            -webkit-tap-highlight-color: transparent;
        }

        /* FLOATING BUTTON */

        #arg-desktop-chat {

            display: none;

            position: fixed;

            right: ${CONFIG.desktopRight}px;

            bottom: ${CONFIG.desktopBottom}px;

            width: ${CONFIG.desktopSize}px;

            height: ${CONFIG.desktopSize}px;

            padding: 0;

            margin: 0;

            border: 0;

            background: transparent;

            align-items: center;

            justify-content: center;

            cursor: pointer;

            pointer-events: auto;

            transition: transform .18s ease;

            text-decoration: none;
        }

        #arg-desktop-chat img {

            width: 100%;

            height: 100%;

            object-fit: contain;

            display: block;

            border: 0;

            pointer-events: none;
        }

        #arg-desktop-chat:hover {
            transform: scale(1.08);
        }

        #arg-desktop-chat:active {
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

            box-shadow: 0 4px 15px #0003;
        }

        .arg-fallback svg {
            width: 55%;
            height: 55%;
        }

        /* LAYAR BESAR */

        @media (min-width: ${CONFIG.breakpoint}px) {

            #arg-desktop-chat {
                display: flex;
            }

            #arg-support-page {
                display: none !important;
            }
        }

        /* PUSAT LAYANAN */

        #arg-support-page {

            position: fixed;

            inset: 0;

            width: 100%;

            height: 100%;

            height: 100dvh;

            background: ${CONFIG.background};

            color: #FFFFFF;

            overflow-y: auto;

            overscroll-behavior: contain;

            pointer-events: auto;

            padding:
                max(16px, env(safe-area-inset-top))
                16px
                max(30px, env(safe-area-inset-bottom));

            font-family: Arial, sans-serif;
        }

        .arg-header {

            max-width: 540px;

            margin: 0 auto;

            display: flex;

            align-items: center;

            justify-content: space-between;

            padding: 8px 0;
        }

        .arg-header-title {

            font-size: 15px;

            font-weight: 700;
        }

        .arg-close {

            width: 36px;

            height: 36px;

            border: 1px solid #ffffff30;

            border-radius: 50%;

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

        .arg-support-logo {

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

        .arg-support-logo svg {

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

            font-weight: 500;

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

        .arg-livechat:active {
            transform: scale(.98);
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

            gap: 14px;

            border: 1px solid #DDDDDD;

            border-radius: 10px;

            background: #FAFAFA;

            color: #333333;

            text-decoration: none;
        }

        .arg-telegram-logo {

            width: 49px;

            height: 49px;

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
        }

        .arg-arrow svg {

            width: 16px;

            height: 16px;
        }

        @media (prefers-reduced-motion: reduce) {

            #arg-desktop-chat {
                transition: none;
            }
        }
    `;

    // ==========================================
    // PASANG CSS NAVIGASI
    // ==========================================

    function installNavigationCSS(currentRoot) {

        if (
            currentRoot.querySelector(
                "#arg-navigation-style-v11"
            )
        ) return;

        const style = document.createElement("style");

        style.id = "arg-navigation-style-v11";

        style.textContent = NAVIGATION_CSS;

        if (currentRoot.nodeType === 9) {

            currentRoot.head.appendChild(style);

        } else {

            currentRoot.appendChild(style);
        }
    }

    // ==========================================
    // BUAT INTERFACE
    // ==========================================

    function createInterface() {

        if (host && host.isConnected) return;

        host = document.createElement("div");

        host.id = "arg-support-v11";

        host.style.cssText = `
            position: fixed !important;
            inset: 0 !important;
            width: 100% !important;
            height: 100% !important;
            pointer-events: none !important;
            z-index: 2147483647 !important;
        `;

        root = host.attachShadow({
            mode: "open"
        });

        root.innerHTML = `

            <style>${INTERFACE_CSS}</style>

            <a id="arg-desktop-chat"
               href="${CONFIG.livechatURL}"
               target="_self"
               aria-label="Live Chat"
               title="Live Chat">

                <span class="arg-fallback">
                    ${CHAT_ICON}
                </span>

                <img alt="Live Chat" hidden>

            </a>

            <section id="arg-support-page"
                     role="dialog"
                     aria-modal="true"
                     aria-label="Pusat Layanan"
                     hidden>

                <div class="arg-header">

                    <div class="arg-header-title">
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

                        <div class="arg-support-logo">
                            ${SUPPORT_ICON}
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

                                <svg viewBox="0 0 24 24"
                                     fill="none"
                                     stroke="currentColor"
                                     stroke-width="2">

                                    <path d="m9 6 6 6-6 6"/>

                                </svg>

                            </div>

                        </a>

                    </div>

                </div>

            </section>
        `;

        desktopButton = root.querySelector(
            "#arg-desktop-chat"
        );

        page = root.querySelector(
            "#arg-support-page"
        );

        const image = desktopButton.querySelector(
            "img"
        );

        const fallback = desktopButton.querySelector(
            ".arg-fallback"
        );

        image.addEventListener("load", function () {

            image.hidden = false;

            fallback.hidden = true;
        });

        image.addEventListener("error", function () {

            image.hidden = true;

            fallback.hidden = false;
        });

        image.src = CONFIG.imageURL;

        root.querySelector(".arg-close")
            .addEventListener(
                "click",
                closeService
            );

        root.querySelector(".arg-livechat")
            .addEventListener("click", function (event) {

                event.preventDefault();

                event.stopPropagation();

                openLiveChat();
            });

        desktopButton.addEventListener(
            "click",
            function (event) {

                event.preventDefault();

                event.stopPropagation();

                openLiveChat();
            }
        );

        document.body.appendChild(host);
    }

    // ==========================================
    // DIRECT LIVE CHAT
    // ==========================================

    function openLiveChat() {

        window.location.assign(
            CONFIG.livechatURL
        );
    }

    // ==========================================
    // BUKA PUSAT LAYANAN
    // ==========================================

    function openService() {

        if (!page || SCREEN.matches) return;

        if (page.hidden) {

            previousFocus =
                document.activeElement;
        }

        page.hidden = false;

        page.scrollTop = 0;

        root.querySelector(".arg-close")
            .focus({
                preventScroll: true
            });
    }

    // ==========================================
    // TUTUP PUSAT LAYANAN
    // ==========================================

    function closeService() {

        if (!page) return;

        const wasOpen = !page.hidden;

        page.hidden = true;

        if (
            wasOpen &&
            previousFocus &&
            previousFocus.isConnected
        ) {

            previousFocus.focus({
                preventScroll: true
            });
        }
    }

    // ==========================================
    // CARI MENU CHAT BAWAAN
    // ==========================================

    function findChatItem(label) {

        let element = label.parentElement;

        for (
            let i = 0;
            i < 5 && element;
            i++
        ) {

            const labels = Array.from(
                element.querySelectorAll(
                    CONFIG.labelSelector
                )
            );

            // Jangan sampai mengambil
            // seluruh menu navigasi.

            if (labels.length > 1) {
                return null;
            }

            const icon = element.querySelector(
                "svg"
            );

            if (
                labels.length === 1 &&
                labels[0] === label &&
                icon
            ) {

                return {
                    item: element,
                    icon: icon
                };
            }

            element = element.parentElement;
        }

        return null;
    }

    // ==========================================
    // TIMPA IKON CHAT BAWAAN
    // ==========================================

    function replaceNavigationIcon(currentRoot) {

        const labels = currentRoot.querySelectorAll(
            CONFIG.labelSelector
        );

        for (const label of labels) {

            if (
                label.textContent.trim() !== "Chat"
            ) continue;

            const result = findChatItem(label);

            if (!result) continue;

            const item = result.item;

            const originalIcon = result.icon;

            item.classList.add(
                "arg-navigation-chat"
            );

            // Ikon asli dipertahankan
            // agar dapat kembali pada layar besar.

            originalIcon.classList.add(
                "arg-nav-original-icon"
            );

            if (!imageReady) continue;

            const existingImage =
                item.querySelector(
                    ".arg-nav-custom-image"
                );

            if (existingImage) {

                if (existingImage.complete &&
                    existingImage.naturalWidth > 0) {

                    originalIcon.classList.add(
                        "arg-replaced"
                    );
                }

                continue;
            }

            const image = document.createElement(
                "img"
            );

            image.className =
                "arg-nav-custom-image";

            image.alt = "";

            image.width = CONFIG.navigationSize;

            image.height = CONFIG.navigationSize;

            image.setAttribute(
                "aria-hidden",
                "true"
            );

            image.draggable = false;

            image.addEventListener(
                "load",
                function () {

                    originalIcon.classList.add(
                        "arg-replaced"
                    );
                }
            );

            image.addEventListener(
                "error",
                function () {

                    originalIcon.classList.remove(
                        "arg-replaced"
                    );

                    image.remove();
                }
            );

            // Gambar dipasang tepat pada
            // posisi ikon SVG sebelumnya.

            originalIcon.insertAdjacentElement(
                "afterend",
                image
            );

            image.src = CONFIG.imageURL;
        }
    }

    // ==========================================
    // DETEKSI KLIK MENU CHAT
    // ==========================================

    function isNavigationChat(target) {

        if (
            !target ||
            typeof target.closest !== "function"
        ) return false;

        if (
            target.closest(
                ".arg-navigation-chat"
            )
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
                element.matches(
                    CONFIG.labelSelector
                )
            ) {

                labels.push(element);
            }

            if (labels.length > 1) {

                return false;
            }

            const chat = labels.find(
                label =>
                    label.textContent.trim() === "Chat"
            );

            if (
                chat &&
                (
                    element.querySelector("svg") ||
                    element.querySelector(
                        ".arg-nav-custom-image"
                    )
                )
            ) {

                return true;
            }

            element = element.parentElement;
        }

        return false;
    }

    // ==========================================
    // PENCEGAT KLIK NAVIGASI CHAT
    // ==========================================

    function bindNavigation() {

        window.addEventListener(
            "click",
            function (event) {

                if (SCREEN.matches) return;

                const path = event.composedPath();

                // Jangan mengganggu tombol
                // di dalam Pusat Layanan.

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
                ) || isNavigationChat(event.target);

                if (!isChat) return;

                event.preventDefault();

                event.stopPropagation();

                event.stopImmediatePropagation();

                openService();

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
    // PRELOAD GAMBAR CUSTOM
    // ==========================================

    function prepareImage() {

        const image = new Image();

        image.onload = function () {

            imageReady = true;

            scheduleRefresh();
        };

        image.onerror = function () {

            imageReady = false;

            console.warn(
                "[ARG V11] Gambar gagal dimuat. " +
                "Ikon navigasi asli dipertahankan."
            );
        };

        image.src = CONFIG.imageURL;
    }

    // ==========================================
    // DETEKSI DOM DAN SHADOW DOM
    // ==========================================

    function scanWebsite(currentRoot = document) {

        if (currentRoot === root) return;

        installNavigationCSS(currentRoot);

        observeRoot(currentRoot);

        replaceNavigationIcon(currentRoot);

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

    // ==========================================
    // RESPONSIVE OTOMATIS
    // ==========================================

    function updateResponsive() {

        if (SCREEN.matches) {

            closeService();
        }

        scheduleRefresh();
    }

    // ==========================================
    // MONITOR WEBSITE DINAMIS
    // ==========================================

    function observeRoot(currentRoot) {

        if (
            !currentRoot ||
            observedRoots.has(currentRoot)
        ) return;

        observedRoots.add(currentRoot);

        const observer = new MutationObserver(
            scheduleRefresh
        );

        observer.observe(currentRoot, {

            childList: true,

            subtree: true,

            characterData: true
        });
    }

    function scheduleRefresh() {

        if (scheduled) return;

        scheduled = true;

        setTimeout(function () {

            scheduled = false;

            refresh();

        }, 250);
    }

    function refresh() {

        if (!host || !host.isConnected) {

            createInterface();
        }

        scanWebsite();

        if (SCREEN.matches) {

            closeService();
        }
    }

    // ==========================================
    // INITIALIZATION
    // ==========================================

    function init() {

        createInterface();

        bindNavigation();

        prepareImage();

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

        [
            500,
            1000,
            2500,
            5000,
            10000
        ].forEach(function (delay) {

            setTimeout(refresh, delay);
        });

        window.ARGSupport = {

            version: "11.0",

            open: openService,

            close: closeService,

            livechat: openLiveChat,

            refresh: refresh
        };

        console.info(
            "[ARG SUPPORT V11] Responsive Active"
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
