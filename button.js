
(function () {
    "use strict";

    if (window.ARG_SUPPORT_V4) return;
    window.ARG_SUPPORT_V4 = true;

    const CONFIG = {
        brand: "aresgacor",

        widgetURL: "https://atlas.caltech.it.com/w/w.js",

        launcherSelector:
            'button.bubble-btn[aria-label="Chat dengan ARESGACOR"]',

        mobileWidth: 767,

        telegramURL: ""
    };

    const MOBILE = window.matchMedia(
        `(max-width: ${CONFIG.mobileWidth}px)`
    );

    let launcher = null;
    let overlay = null;
    let scheduled = false;

    const observedRoots = new WeakSet();

    // =====================================
    // CSS
    // =====================================

    const HIDE_CSS = `
        @media (max-width: ${CONFIG.mobileWidth}px) {

            ${CONFIG.launcherSelector} {
                opacity: 0 !important;
                visibility: hidden !important;
                pointer-events: none !important;
            }

        }
    `;

    const MAIN_CSS = `

        ${HIDE_CSS}

        #arg-support-overlay {
            position: fixed;
            inset: 0;
            z-index: 2147483647;
            background: rgba(0,0,0,.65);
            backdrop-filter: blur(6px);
            -webkit-backdrop-filter: blur(6px);
            display: none;
            align-items: flex-end;
            justify-content: center;
            font-family: Arial,sans-serif;
        }

        #arg-support-overlay.active {
            display: flex;
        }

        #arg-support-panel {
            width: 100%;
            max-width: 450px;
            max-height: 90dvh;
            overflow-y: auto;
            box-sizing: border-box;
            padding: 22px;
            padding-bottom: calc(
                22px + env(safe-area-inset-bottom)
            );
            background: linear-gradient(
                145deg,#252525,#101010
            );
            border: 1px solid #94763c;
            border-radius: 26px 26px 0 0;
            color: #fff;
            box-shadow: 0 -10px 50px #0008;
            animation: argSlide .25s ease-out;
        }

        @keyframes argSlide {
            from {
                transform: translateY(100%);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }

        .arg-handle {
            width: 40px;
            height: 4px;
            border-radius: 10px;
            background: #ffffff35;
            margin: 0 auto 20px;
        }

        .arg-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 20px;
        }

        .arg-title {
            color: #f0d18a;
            font-size: 22px;
            font-weight: 800;
            letter-spacing: .7px;
        }

        .arg-subtitle {
            color: #aaa;
            font-size: 12px;
            margin-top: 5px;
        }

        .arg-close {
            width: 35px;
            height: 35px;
            border: 1px solid #ffffff15;
            border-radius: 50%;
            background: #ffffff10;
            color: #fff;
            font-size: 24px;
            cursor: pointer;
        }

        .arg-welcome {
            font-size: 13px;
            color: #ccc;
            line-height: 1.6;
            margin-bottom: 20px;
        }

        .arg-service {
            width: 100%;
            display: flex;
            align-items: center;
            gap: 13px;
            padding: 15px;
            margin-bottom: 10px;
            border: 1px solid #d9ad5740;
            border-radius: 15px;
            background: linear-gradient(
                135deg,#373023,#202020
            );
            color: #efd18a;
            text-align: left;
            cursor: pointer;
            box-sizing: border-box;
            transition: transform .15s ease;
        }

        .arg-service:active {
            transform: scale(.97);
        }

        .arg-icon {
            width: 42px;
            height: 42px;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #d9ad5715;
            border-radius: 12px;
            font-size: 22px;
        }

        .arg-info {
            flex: 1;
        }

        .arg-info strong {
            display: block;
            font-size: 14px;
            font-weight: 700;
        }

        .arg-info small {
            display: block;
            margin-top: 5px;
            font-size: 11px;
            color: #bbb;
        }

        .arg-arrow {
            font-size: 15px;
            color: #d9ad57;
        }

        .arg-footer {
            margin-top: 20px;
            text-align: center;
            color: #999;
            font-size: 11px;
        }

        .arg-online {
            display: inline-block;
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: #36d399;
            margin-right: 5px;
        }

        @media (min-width: ${CONFIG.mobileWidth + 1}px) {
            #arg-support-overlay {
                display: none !important;
            }
        }
    `;

    // =====================================
    // PASANG CSS
    // =====================================

    function installCSS(root, css, id) {

        if (root.querySelector(`#${id}`)) return;

        const style = document.createElement("style");

        style.id = id;
        style.textContent = css;

        if (root === document) {
            document.head.appendChild(style);
        } else {
            root.appendChild(style);
        }
    }

    // =====================================
    // DETEKSI WIDGET
    // =====================================

    function findLauncher(root = document) {

        const found = root.querySelector(
            CONFIG.launcherSelector
        );

        if (found) {
            return found;
        }

        const elements = root.querySelectorAll("*");

        for (const el of elements) {

            // Mendukung Shadow DOM terbuka
            if (el.shadowRoot) {

                const result = findLauncher(
                    el.shadowRoot
                );

                if (result) return result;
            }

            // Mendukung iframe same-origin
            if (el.tagName === "IFRAME") {

                try {

                    if (el.contentDocument) {

                        const result = findLauncher(
                            el.contentDocument
                        );

                        if (result) return result;
                    }

                } catch (error) {
                    // Abaikan iframe lintas domain
                }
            }
        }

        return null;
    }

    function getLauncher() {

        if (launcher && launcher.isConnected) {
            return launcher;
        }

        launcher = findLauncher();

        return launcher;
    }

    // =====================================
    // HIDE FLOATING BUTTON MOBILE
    // =====================================

    function hideLauncher() {

        if (!MOBILE.matches) return;

        const button = getLauncher();

        if (!button) return;

        const root = button.getRootNode();

        if (root === document) {

            installCSS(
                document,
                HIDE_CSS,
                "arg-hide-launcher"
            );

        } else if (root.nodeType === 11) {

            installCSS(
                root,
                HIDE_CSS,
                "arg-shadow-hide-launcher"
            );

        } else if (root.nodeType === 9) {

            installCSS(
                root,
                HIDE_CSS,
                "arg-frame-hide-launcher"
            );
        }

        observeRoot(root);
    }

    // =====================================
    // MONITOR WIDGET
    // =====================================

    function scheduleRefresh() {

        if (!MOBILE.matches || scheduled) return;

        scheduled = true;

        setTimeout(function () {

            scheduled = false;

            hideLauncher();

        }, 250);
    }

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
    // MENU LAYANAN
    // =====================================

    function createMenu() {

        if (document.getElementById(
            "arg-support-overlay"
        )) return;

        overlay = document.createElement("div");

        overlay.id = "arg-support-overlay";

        overlay.innerHTML = `

            <div id="arg-support-panel"
                 role="dialog"
                 aria-modal="true"
                 aria-label="Pusat Layanan">

                <div class="arg-handle"></div>

                <div class="arg-header">

                    <div>

                        <div class="arg-title">
                            ARESGACOR
                        </div>

                        <div class="arg-subtitle">
                            Pusat Layanan Pelanggan
                        </div>

                    </div>

                    <button type="button"
                            class="arg-close"
                            aria-label="Tutup">
                        ×
                    </button>

                </div>

                <div class="arg-welcome">
                    Selamat datang, Kak! 👋
                    <br>
                    Silakan pilih layanan yang
                    kakak butuhkan.
                </div>

                <button type="button"
                        class="arg-service"
                        data-service="livechat">

                    <span class="arg-icon">💬</span>

                    <span class="arg-info">
                        <strong>Live Chat</strong>
                        <small>
                            Hubungi customer service
                        </small>
                    </span>

                    <span class="arg-arrow">❯</span>

                </button>

                <button type="button"
                        class="arg-service"
                        data-service="telegram">

                    <span class="arg-icon">✈️</span>

                    <span class="arg-info">
                        <strong>Telegram</strong>
                        <small>
                            Layanan bantuan Telegram
                        </small>
                    </span>

                    <span class="arg-arrow">❯</span>

                </button>

                <button type="button"
                        class="arg-service"
                        data-service="deposit">

                    <span class="arg-icon">💳</span>

                    <span class="arg-info">
                        <strong>Bantuan Deposit</strong>
                        <small>
                            Kendala transaksi deposit
                        </small>
                    </span>

                    <span class="arg-arrow">❯</span>

                </button>

                <button type="button"
                        class="arg-service"
                        data-service="other">

                    <span class="arg-icon">🎧</span>

                    <span class="arg-info">
                        <strong>Bantuan Lainnya</strong>
                        <small>
                            Informasi dan kendala akun
                        </small>
                    </span>

                    <span class="arg-arrow">❯</span>

                </button>

                <div class="arg-footer">
                    <span class="arg-online"></span>
                    Customer Service • ARESGACOR
                </div>

            </div>
        `;

        document.body.appendChild(overlay);

        overlay.addEventListener("click", function (e) {

            if (!(e.target instanceof Element)) return;

            if (
                e.target === overlay ||
                e.target.closest(".arg-close")
            ) {
                closeMenu();
                return;
            }

            const button = e.target.closest(
                "[data-service]"
            );

            if (!button) return;

            const service = button.dataset.service;

            if (service === "telegram") {

                if (!CONFIG.telegramURL) {

                    alert(
                        "Layanan Telegram belum tersedia."
                    );

                    return;
                }

                window.open(
                    CONFIG.telegramURL,
                    "_blank",
                    "noopener,noreferrer"
                );

                closeMenu();

                return;
            }

            openLiveChat();
        });
    }

    function openMenu() {

        if (!MOBILE.matches || !overlay) return;

        overlay.classList.add("active");

        hideLauncher();
    }

    function closeMenu() {

        if (!overlay) return;

        overlay.classList.remove("active");
    }

    // =====================================
    // BUKA LIVE CHAT ASLI
    // =====================================

    function openLiveChat() {

        const button = getLauncher();

        if (!button) {

            alert(
                "Live Chat sedang dimuat. " +
                "Silakan coba kembali."
            );

            return;
        }

        closeMenu();

        // Tombol tetap tersembunyi.
        // Widget dibuka melalui klik JavaScript.
        button.click();
    }

    // =====================================
    // DETEKSI MENU CHAT NAVIGASI
    // =====================================

    function isChatMenu(target) {

        if (!(target instanceof Element)) {
            return false;
        }

        if (overlay && overlay.contains(target)) {
            return false;
        }

        if (target.closest(CONFIG.launcherSelector)) {
            return false;
        }

        let el = target;

        for (let i = 0; i < 5 && el; i++) {

            const spans = el.querySelectorAll(
                'span[class*="variant-captionMedium"]'
            );

            const labels = Array.from(spans);

            if (el.matches(
                'span[class*="variant-captionMedium"]'
            )) {
                labels.push(el);
            }

            // Hindari menangkap seluruh navigasi
            if (labels.length > 1) return false;

            const chatLabel = labels.find(
                span => span.textContent.trim() === "Chat"
            );

            if (
                chatLabel &&
                el.querySelector("svg")
            ) {
                return true;
            }

            el = el.parentElement;
        }

        return false;
    }

    function bindChatMenu() {

        window.addEventListener(
            "click",
            function (e) {

                // Desktop tidak diubah
                if (!MOBILE.matches) return;

                if (!isChatMenu(e.target)) return;

                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();

                openMenu();

            },
            true
        );

        document.addEventListener(
            "keydown",
            function (e) {

                if (e.key === "Escape") {
                    closeMenu();
                }
            }
        );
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

        if (exists) {

            scheduleRefresh();

            return;
        }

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
                    "[ARG] Widget gagal dimuat."
                );
            }
        );

        document.body.appendChild(widget);
    }

    // =====================================
    // RESPONSIVE MOBILE & DESKTOP
    // =====================================

    function handleScreenChange() {

        if (MOBILE.matches) {

            hideLauncher();

        } else {

            closeMenu();

            // CSS mobile otomatis tidak berlaku.
            // Floating button desktop tetap normal.
        }
    }

    // =====================================
    // INITIALIZATION
    // =====================================

    function init() {

        installCSS(
            document,
            MAIN_CSS,
            "arg-support-style-v4"
        );

        createMenu();

        bindChatMenu();

        observeRoot(document.body);

        loadWidget();

        handleScreenChange();

        if (MOBILE.addEventListener) {

            MOBILE.addEventListener(
                "change",
                handleScreenChange
            );

        } else {

            MOBILE.addListener(
                handleScreenChange
            );
        }

        // Antisipasi widget yang terlambat muncul
        [
            300,
            500,
            1000,
            2000,
            4000,
            8000,
            15000
        ].forEach(function (delay) {

            setTimeout(
                hideLauncher,
                delay
            );

        });

        window.ARGSupport = {
            version: "4.0",
            open: openMenu,
            close: closeMenu,
            refresh: hideLauncher,
            livechat: openLiveChat
        };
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
