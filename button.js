(function () {
    "use strict";

    if (window.ARES_CHAT_CUSTOM) return;
    window.ARES_CHAT_CUSTOM = true;

    const CONFIG = {
        brand: "aresgacor",
        widgetURL: "https://atlas.caltech.it.com/w/w.js",

        // Sesuaikan dengan hasil Inspect Element
        launcherSelector: "",
        chatMenuSelector: "",

        // Isi jika tersedia
        telegramURL: ""
    };

    const style = document.createElement("style");

    style.textContent = `
        #ares-service-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,.65);
            backdrop-filter: blur(5px);
            z-index: 2147483646;
            display: none;
            align-items: flex-end;
            justify-content: center;
            font-family: Arial, sans-serif;
        }

        #ares-service-overlay.active {
            display: flex;
        }

        .ares-service-panel {
            width: 100%;
            max-width: 450px;
            background: linear-gradient(145deg,#242424,#101010);
            border: 1px solid #80652e;
            border-radius: 24px 24px 0 0;
            padding: 22px;
            box-sizing: border-box;
            color: #fff;
            box-shadow: 0 -10px 40px #0006;
            animation: aresSlide .25s ease;
        }

        @keyframes aresSlide {
            from {
                transform: translateY(100%);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }

        .ares-service-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 20px;
        }

        .ares-service-title {
            font-size: 19px;
            font-weight: 800;
            color: #e9c778;
        }

        .ares-service-subtitle {
            font-size: 12px;
            color: #aaa;
            margin-top: 5px;
        }

        .ares-service-close {
            border: 0;
            background: #ffffff12;
            color: #fff;
            border-radius: 50%;
            width: 34px;
            height: 34px;
            font-size: 22px;
            cursor: pointer;
        }

        .ares-service-button {
            width: 100%;
            display: flex;
            align-items: center;
            gap: 13px;
            text-align: left;
            padding: 15px;
            margin-bottom: 10px;
            border: 1px solid #b99b4938;
            border-radius: 14px;
            background: linear-gradient(135deg,#302b20,#202020);
            color: #e9c778;
            cursor: pointer;
            box-sizing: border-box;
        }

        .ares-service-button:hover {
            border-color: #e9c778;
            background: #393020;
        }

        .ares-service-icon {
            font-size: 24px;
        }

        .ares-service-info {
            flex: 1;
        }

        .ares-service-info strong {
            display: block;
            font-size: 14px;
        }

        .ares-service-info small {
            display: block;
            color: #aaa;
            font-size: 11px;
            margin-top: 5px;
        }

        .ares-service-footer {
            text-align: center;
            color: #aaa;
            font-size: 11px;
            margin-top: 20px;
            padding-bottom: env(safe-area-inset-bottom);
        }

        @media(min-width:768px) {
            #ares-service-overlay {
                align-items: center;
            }

            .ares-service-panel {
                border-radius: 24px;
            }
        }
    `;

    document.head.appendChild(style);

    function init() {

        const overlay = document.createElement("div");
        overlay.id = "ares-service-overlay";

        overlay.innerHTML = `
            <div class="ares-service-panel">

                <div class="ares-service-header">
                    <div>
                        <div class="ares-service-title">
                            ARESGACOR
                        </div>
                        <div class="ares-service-subtitle">
                            Pusat Layanan Pelanggan 24 Jam
                        </div>
                    </div>

                    <button type="button"
                        class="ares-service-close"
                        aria-label="Tutup">
                        ×
                    </button>
                </div>

                <button type="button"
                    class="ares-service-button"
                    data-service="livechat">

                    <span class="ares-service-icon">💬</span>

                    <span class="ares-service-info">
                        <strong>Live Chat</strong>
                        <small>Hubungi customer service</small>
                    </span>

                    <span>❯</span>
                </button>

                <button type="button"
                    class="ares-service-button"
                    data-service="telegram">

                    <span class="ares-service-icon">✈️</span>

                    <span class="ares-service-info">
                        <strong>Telegram</strong>
                        <small>Layanan bantuan Telegram</small>
                    </span>

                    <span>❯</span>
                </button>

                <button type="button"
                    class="ares-service-button"
                    data-service="deposit">

                    <span class="ares-service-icon">💳</span>

                    <span class="ares-service-info">
                        <strong>Bantuan Deposit</strong>
                        <small>Kendala transaksi deposit</small>
                    </span>

                    <span>❯</span>
                </button>

                <button type="button"
                    class="ares-service-button"
                    data-service="other">

                    <span class="ares-service-icon">🎧</span>

                    <span class="ares-service-info">
                        <strong>Bantuan Lainnya</strong>
                        <small>Informasi dan kendala akun</small>
                    </span>

                    <span>❯</span>
                </button>

                <div class="ares-service-footer">
                    ARESGACOR • Layanan 24 Jam
                </div>

            </div>
        `;

        document.body.appendChild(overlay);

        function openMenu() {
            overlay.classList.add("active");
        }

        function closeMenu() {
            overlay.classList.remove("active");
        }

        function getLauncher() {
            if (!CONFIG.launcherSelector) return null;

            return document.querySelector(
                CONFIG.launcherSelector
            );
        }

        function hideLauncher() {
            const launcher = getLauncher();

            if (launcher) {
                launcher.style.setProperty(
                    "display", "none", "important"
                );
            }
        }

        function openLiveChat() {
            const launcher = getLauncher();

            if (!launcher) {
                alert("Layanan chat belum terhubung.");
                return;
            }

            closeMenu();
            launcher.click();
        }

        overlay.addEventListener("click", function (e) {

            if (
                e.target === overlay ||
                e.target.closest(".ares-service-close")
            ) {
                closeMenu();
                return;
            }

            const button = e.target.closest("[data-service]");

            if (!button) return;

            const service = button.dataset.service;

            if (service === "telegram") {

                if (CONFIG.telegramURL) {
                    window.open(
                        CONFIG.telegramURL,
                        "_blank",
                        "noopener,noreferrer"
                    );
                } else {
                    alert("Telegram belum dikonfigurasi.");
                }

                return;
            }

            openLiveChat();
        });

        document.addEventListener("click", function (e) {

            if (!CONFIG.chatMenuSelector) return;
            if (!(e.target instanceof Element)) return;

            const menu = e.target.closest(
                CONFIG.chatMenuSelector
            );

            if (!menu) return;

            e.preventDefault();
            e.stopImmediatePropagation();

            openMenu();

        }, true);

        if (CONFIG.launcherSelector) {
            const observer = new MutationObserver(
                hideLauncher
            );

            observer.observe(document.body, {
                childList: true,
                subtree: true
            });

            hideLauncher();
        }

        // Memuat widget asli, tanpa duplikasi
        if (!document.querySelector(
            'script[src="' + CONFIG.widgetURL + '"]'
        )) {
            const widget = document.createElement("script");

            widget.src = CONFIG.widgetURL;
            widget.async = true;
            widget.setAttribute("data-brand", CONFIG.brand);

            widget.addEventListener("load", hideLauncher);

            document.body.appendChild(widget);
        }

        window.AresServiceMenu = {
            open: openMenu,
            close: closeMenu
        };
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

})();
