
(function () {
    "use strict";

    if (window.ARG_SUPPORT_V9) return;
    window.ARG_SUPPORT_V9 = true;

    // ==========================================
    // CONFIGURATION
    // ==========================================

    const CONFIG = {
        brand: "aresgacor",

        color: "#3DB7B1",

        background: "rgb(51, 51, 51)",

        mobileWidth: 767,

        desktopSize: 60,

        desktopRight: 30,

        desktopBottom: 25,

        widgetURL:
            "https://atlas.caltech.it.com/w/w.js",

        mobileImage:
            "https://www.image2url.com/r2/default/images/1796464474024-318d77c8-33e1-4e7c-ba3a-73d6458529d6.png",

        livechatURL:
            "https://find-arg.info/livechat-aresgacor",

        telegramURL:
            "https://find-arg.info/telegramofficial",

        launcherSelector:
            'button.bubble-btn[aria-label="Chat dengan ARESGACOR"]'
    };

    const MOBILE = window.matchMedia(
        `(max-width: ${CONFIG.mobileWidth}px)`
    );

    let page = null;
    let desktopButton = null;
    let scheduled = false;
    let imageReady = false;
    let previousFocus = null;

    const observedRoots = new WeakSet();
    const boundButtons = new WeakSet();
    const boundFrames = new WeakSet();

    // ==========================================
    // CSS FLOATING BUTTON PROVIDER
    // ==========================================

    const WIDGET_CSS = `

        @media (max-width: ${CONFIG.mobileWidth}px) {

            ${CONFIG.launcherSelector}.arg-image-ready {

                background-color: transparent !important;

                background-image:
                    url("${CONFIG.mobileImage}") !important;

                background-size: contain !important;

                background-position: center !important;

                background-repeat: no-repeat !important;

                border-color: transparent !important;

                box-shadow: none !important;
            }

            ${CONFIG.launcherSelector}.arg-image-ready svg {
                opacity: 0 !important;
            }
        }

        @media (min-width: ${CONFIG.mobileWidth + 1}px) {

            ${CONFIG.launcherSelector}.arg-desktop-replaced {
                display: none !important;
            }
        }
    `;

    // ==========================================
    // CSS FLOATING BUTTON DESKTOP
    // ==========================================

    const DESKTOP_CSS = `

        #arg-desktop-chat {
            display: none;
        }

        @media (min-width: ${CONFIG.mobileWidth + 1}px) {

            #arg-desktop-chat {

                position: fixed !important;

                right: ${CONFIG.desktopRight}px !important;

                bottom: ${CONFIG.desktopBottom}px !important;

                width: ${CONFIG.desktopSize}px !important;

                height: ${CONFIG.desktopSize}px !important;

                padding: 0 !important;

                margin: 0 !important;

                border: 0 !important;

                background: transparent !important;

                box-shadow: none !important;

                display: flex !important;

                align-items: center;

                justify-content: center;

                z-index: 2147483645 !important;

                cursor: pointer;

                text-decoration: none !important;

                transition: transform .2s ease;

                -webkit-tap-highlight-color: transparent;
            }

            #arg-desktop-chat img {

                width: 100% !important;

                height: 100% !important;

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

            #arg-desktop-chat:focus-visible {
                outline: 2px solid ${CONFIG.color};
                outline-offset: 4px;
            }

            #arg-desktop-chat .arg-desktop-fallback {

                width: 100%;

                height: 100%;

                background: ${CONFIG.color};

                border-radius: 50%;

                display: flex;

                align-items: center;

                justify-content: center;

                color: #FFFFFF;

                box-shadow: 0 4px 15px #0004;
            }

            #arg-desktop-chat .arg-desktop-fallback svg {
                width: 32px;
                height: 32px;
            }

            #arg-desktop-chat [hidden] {
                display: none !important;
            }
        }
    `;

    // ==========================================
    // CSS HALAMAN PUSAT LAYANAN MOBILE
    // ==========================================

    const PAGE_CSS = `

        #arg-support-page {

            position: fixed;

            inset: 0;

            z-index: 2147483646;

            background: ${CONFIG.background};

            display: none;

            overflow-y: auto;

            overscroll-behavior: contain;

            box-sizing: border-box;

            font-family: Arial, sans-serif;

            padding: 16px 16px 30px;
        }

        #arg-support-page.active {
            display: block;
        }

        #arg-support-page * {
            box-sizing: border-box;
        }

        .arg-page-header {

            max-width: 540px;

            margin: 0 auto;

            display: flex;

            align-items: center;

            justify-content: space-between;

            color: #FFFFFF;

            padding: 8px 0;
        }

        .arg-page-title {

            font-size: 15px;

            font-weight: 700;
        }

        .arg-page-close {

            width: 36px;

            height: 36px;

            border-radius: 50%;

            border: 1px solid #ffffff30;

            background: #ffffff12;

            color: #FFFFFF;

            font-size: 24px;

            cursor: pointer;

            display: flex;

            align-items: center;

            justify-content: center;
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

            border-radius: 50%;

            border: 4px solid ${CONFIG.color};

            background: #FFFFFF;

            display: flex;

            align-items: center;

            justify-content: center;

            color: ${CONFIG.color};
        }

        .arg-support-logo svg {

            width: 52px;

            height: 52px;
        }

        .arg-support-heading {

            font-size: 22px;

            font-weight: 800;

            line-height: 1.3;

            color: #151515;

            margin: 0 0 13px;
        }

        .arg-support-description {

            font-size: 13px;

            font-weight: 500;

            color: #777777;

            line-height: 1.6;

            margin: 0 0 15px;
        }

        .arg-livechat {

            width: 100%;

            min-height: 49px;

            display: flex;

            align-items: center;

            justify-content: center;

            background: ${CONFIG.color};

            border: 0;

            border-radius: 7px;

            color: #FFFFFF !important;

            font-size: 14px;

            font-weight: 700;

            cursor: pointer;

            text-decoration: none !important;

            transition: transform .15s ease;

            -webkit-tap-highlight-color: transparent;
        }

        .arg-livechat:active {
            transform: scale(.98);
        }

        .arg-telegram-card {

            background: #FFFFFF;

            border-radius: 10px;

            padding: 13px 18px;

            margin-top: 18px;

            box-shadow: 0 5px 20px #0002;
        }

        .arg-telegram-link {

            display: flex;

            align-items: center;

            gap: 14px;

            min-height: 76px;

            padding: 12px;

            border: 1px solid #DDDDDD;

            border-radius: 10px;

            text-decoration: none !important;

            background: #FAFAFA;

            color: #333333 !important;

            -webkit-tap-highlight-color: transparent;
        }

        .arg-telegram-logo {

            width: 49px;

            height: 49px;

            flex-shrink: 0;

            background: ${CONFIG.color};

            border-radius: 50%;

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

            color: #333333;

            font-size: 14px;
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

        @media (min-width: ${CONFIG.mobileWidth + 1}px) {

            #arg-support-page {
                display: none !important;
            }
        }
    `;

    // ==========================================
    // INSTALL CSS
    // ==========================================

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

    // ==========================================
    // BUAT FLOATING BUTTON DESKTOP
    // ==========================================

    function createDesktopButton() {

        const existing = document.getElementById(
            "arg-desktop-chat"
        );

        if (existing) {

            desktopButton = existing;

            return;
        }

        desktopButton = document.createElement("a");

        desktopButton.id = "arg-desktop-chat";

        desktopButton.href = CONFIG.livechatURL;

        desktopButton.target = "_self";

        desktopButton.title = "Live Chat ARESGACOR";

        desktopButton.setAttribute(
            "aria-label",
            "Live Chat ARESGACOR"
        );

        desktopButton.innerHTML = `

            <span class="arg-desktop-fallback">

                <svg viewBox="0 0 24 24"
                     fill="none"
                     stroke="currentColor"
                     stroke-width="1.8"
                     stroke-linecap="round"
                     stroke-linejoin="round">

                    <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.9 9.9 0 0 1-4.2-.9L3 20.5l1.6-4.3A8.4 8.4 0 0 1 3.6 11.5a8.4 8.4 0 0 1 9-8.4 8.4 8.4 0 0 1 8.4 8.4Z"/>

                </svg>

            </span>

            <img alt="Live Chat" hidden>
        `;

        const image = desktopButton.querySelector("img");

        const fallback = desktopButton.querySelector(
            ".arg-desktop-fallback"
        );

        image.addEventListener("load", function () {

            image.hidden = false;

            fallback.hidden = true;
        });

        image.addEventListener("error", function () {

            image.hidden = true;

            fallback.hidden = false;
        });

        image.src = CONFIG.mobileImage;

        desktopButton.addEventListener(
            "click",
            function (event) {

                event.preventDefault();

                event.stopPropagation();

                window.location.assign(
                    CONFIG.livechatURL
                );
            }
        );

        document.body.appendChild(desktopButton);
    }

    // ==========================================
    // HALAMAN PUSAT LAYANAN MOBILE
    // ==========================================

    function createServicePage() {

        page = document.createElement("section");

        page.id = "arg-support-page";

        page.setAttribute("role", "dialog");

        page.setAttribute("aria-modal", "true");

        page.setAttribute(
            "aria-label",
            "Dukungan 24 Jam"
        );

        page.innerHTML = `

            <div class="arg-page-header">

                <div class="arg-page-title">
                    Pusat Layanan
                </div>

                <button type="button"
                        class="arg-page-close"
                        aria-label="Tutup">
                    ×
                </button>

            </div>

            <div class="arg-content">

                <div class="arg-main-card">

                    <div class="arg-support-logo">

                        <svg viewBox="0 0 64 64"
                             fill="currentColor">

                            <path d="M9 8h29a8 8 0 0 1 8 8v17a8 8 0 0 1-8 8H25L13 51V41H9a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8Z"/>

                            <path d="M49 22h5a8 8 0 0 1 8 8v15a8 8 0 0 1-8 8h-2v9L41 53H29a8 8 0 0 1-8-8h17a12 12 0 0 0 12-12V22Z"/>

                        </svg>

                    </div>

                    <h2 class="arg-support-heading">
                        Dukungan 24 Jam
                    </h2>

                    <p class="arg-support-description">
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

                            <svg viewBox="0 0 24 24"
                                 fill="currentColor">

                                <path d="M21.7 3.3 2.9 10.6c-1.3.5-1.3 1.2-.2 1.5l4.8 1.5 1.9 5.8c.2.6.1.8.7.8.5 0 .7-.2 1-.5l2.3-2.2 4.9 3.6c.9.5 1.5.2 1.7-.8l3.1-15.7c.3-1.3-.5-1.9-1.4-1.3ZM9 13.2l10.6-6.7c.5-.3.9-.1.5.3l-8.7 7.9-.4 4.1-2-5.6Z"/>

                            </svg>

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
        `;

        document.body.appendChild(page);

        page.querySelector(".arg-page-close")
            .addEventListener(
                "click",
                closeService
            );

        page.querySelector(".arg-livechat")
            .addEventListener("click", function (e) {

                e.preventDefault();

                e.stopPropagation();

                openLiveChat();
            });
    }

    // ==========================================
    // BUKA HALAMAN LAYANAN
    // ==========================================

    function openService() {

        if (!MOBILE.matches || !page) return;

        if (!page.classList.contains("active")) {

            previousFocus = document.activeElement;
        }

        page.classList.add("active");

        page.scrollTop = 0;

        page.querySelector(".arg-page-close")
            .focus({
                preventScroll: true
            });
    }

    // ==========================================
    // TUTUP HALAMAN LAYANAN
    // ==========================================

    function closeService() {

        if (!page) return;

        const wasOpen =
            page.classList.contains("active");

        page.classList.remove("active");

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
    // DIRECT LIVE CHAT
    // ==========================================

    function openLiveChat() {

        window.location.assign(
            CONFIG.livechatURL
        );
    }

    // ==========================================
    // PRELOAD GAMBAR
    // ==========================================

    function prepareImage() {

        const image = new Image();

        image.onload = function () {

            imageReady = true;

            scheduleRefresh();
        };

        image.onerror = function () {

            console.warn(
                "[ARG V9] Gambar gagal dimuat. " +
                "Menggunakan tombol cadangan."
            );
        };

        image.src = CONFIG.mobileImage;
    }

    // ==========================================
    // FLOATING BUTTON PROVIDER
    // ==========================================

    function bindLauncher(button) {

        if (!button) return;

        if (imageReady) {

            button.classList.add(
                "arg-image-ready"
            );
        }

        if (
            desktopButton &&
            desktopButton.isConnected
        ) {

            button.classList.add(
                "arg-desktop-replaced"
            );
        }

        if (boundButtons.has(button)) return;

        boundButtons.add(button);

        button.addEventListener(
            "click",
            function (event) {

                if (!MOBILE.matches) return;

                event.preventDefault();

                event.stopPropagation();

                event.stopImmediatePropagation();

                openService();

            },
            true
        );
    }

    // ==========================================
    // DETEKSI MENU CHAT NAVIGASI
    // ==========================================

    function isNavigationChat(target) {

        if (!(target instanceof Element)) {
            return false;
        }

        if (page && page.contains(target)) {
            return false;
        }

        if (
            target.closest(CONFIG.launcherSelector) ||
            target.closest("#arg-desktop-chat")
        ) {

            return false;
        }

        let element = target;

        for (
            let i = 0;
            i < 6 && element;
            i++
        ) {

            const labels = Array.from(
                element.querySelectorAll(
                    'span[class*="variant-captionMedium"]'
                )
            );

            if (element.matches(
                'span[class*="variant-captionMedium"]'
            )) {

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
                element.querySelector("svg")
            ) {

                return true;
            }

            element = element.parentElement;
        }

        return false;
    }

    // ==========================================
    // PENCEGAT KLIK CHAT MOBILE
    // ==========================================

    function bindNavigation() {

        window.addEventListener(
            "click",
            function (event) {

                if (!MOBILE.matches) return;

                const path = event.composedPath
                    ? event.composedPath()
                    : [event.target];

                if (page && path.includes(page)) {
                    return;
                }

                const floating = path.some(
                    el =>
                        el &&
                        typeof el.matches === "function" &&
                        el.matches(CONFIG.launcherSelector)
                );

                const navigation =
                    isNavigationChat(event.target);

                if (!floating && !navigation) {
                    return;
                }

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
    // DETEKSI SHADOW DOM DAN IFRAME
    // ==========================================

    function scanWidget(root = document) {

        installCSS(
            root,
            WIDGET_CSS,
            "arg-widget-style-v9"
        );

        observeRoot(root);

        root.querySelectorAll(
            CONFIG.launcherSelector
        ).forEach(bindLauncher);

        for (const el of root.querySelectorAll("*")) {

            if (el.shadowRoot) {

                scanWidget(el.shadowRoot);
            }

            if (el.tagName === "IFRAME") {

                if (!boundFrames.has(el)) {

                    boundFrames.add(el);

                    el.addEventListener(
                        "load",
                        scheduleRefresh
                    );
                }

                try {

                    if (el.contentDocument) {

                        scanWidget(
                            el.contentDocument
                        );
                    }

                } catch (error) {

                    // Iframe lintas domain
                    // tidak dapat diakses.
                }
            }
        }
    }

    // ==========================================
    // REFRESH MOBILE DAN DESKTOP
    // ==========================================

    function refresh() {

        if (
            !desktopButton ||
            !desktopButton.isConnected
        ) {

            createDesktopButton();
        }

        if (!MOBILE.matches) {

            closeService();
        }

        scanWidget();
    }

    function scheduleRefresh() {

        if (scheduled) return;

        scheduled = true;

        setTimeout(function () {

            scheduled = false;

            refresh();

        }, 300);
    }

    // ==========================================
    // MONITOR PERUBAHAN WEBSITE
    // ==========================================

    function observeRoot(root) {

        if (!root || observedRoots.has(root)) {

            return;
        }

        observedRoots.add(root);

        const observer = new MutationObserver(
            scheduleRefresh
        );

        observer.observe(root, {

            childList: true,

            subtree: true
        });
    }

    // ==========================================
    // LOAD WIDGET ASLI TANPA DUPLIKASI
    // ==========================================

    function loadWidget() {

        const exists = Array.from(
            document.scripts
        ).some(
            script =>
                script.src === CONFIG.widgetURL
        );

        if (exists) {

            scheduleRefresh();

            return;
        }

        const widget =
            document.createElement("script");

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
                    "[ARG V9] Widget provider gagal dimuat."
                );
            }
        );

        document.body.appendChild(widget);
    }

    // ==========================================
    // INITIALIZATION
    // ==========================================

    function init() {

        installCSS(
            document,
            WIDGET_CSS,
            "arg-widget-style-v9"
        );

        installCSS(
            document,
            DESKTOP_CSS,
            "arg-desktop-style-v9"
        );

        installCSS(
            document,
            PAGE_CSS,
            "arg-page-style-v9"
        );

        createDesktopButton();

        createServicePage();

        bindNavigation();

        prepareImage();

        observeRoot(document);

        loadWidget();

        refresh();

        if (MOBILE.addEventListener) {

            MOBILE.addEventListener(
                "change",
                refresh
            );

        } else {

            MOBILE.addListener(refresh);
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

        window.ARGSupport = {

            version: "9.0",

            open: openService,

            close: closeService,

            livechat: openLiveChat,

            refresh: refresh
        };

        console.info(
            "[ARG SUPPORT V9] Active"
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
