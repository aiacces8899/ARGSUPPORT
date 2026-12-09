(function () {
    "use strict";

    // Mencegah script berjalan dua kali
    if (window.autoPasswordConfirmationLoaded) return;
    window.autoPasswordConfirmationLoaded = true;

    const PASSWORD = 'input[name="password"]';
    const CONFIRM = 'input[name="passwordConfirmation"]';

    const nativeSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value"
    ).set;

    function syncPassword() {
        const password = document.querySelector(PASSWORD);
        const confirmation = document.querySelector(CONFIRM);

        if (!password || !confirmation) return;
        if (confirmation.value === password.value) return;

        nativeSetter.call(confirmation, password.value);

        confirmation.dispatchEvent(
            new Event("input", { bubbles: true })
        );

        confirmation.dispatchEvent(
            new Event("change", { bubbles: true })
        );
    }

    // Sinkronisasi ketika password diketik
    document.addEventListener("input", function (e) {
        if (e.target.matches(PASSWORD)) {
            syncPassword();
        }
    }, true);

    // Sinkronisasi ketika password berubah
    document.addEventListener("change", function (e) {
        if (e.target.matches(PASSWORD)) {
            syncPassword();
        }
    }, true);

    // Mendukung form dinamis dan popup
    const observer = new MutationObserver(syncPassword);

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });

    // Sinkronisasi awal
    syncPassword();

})();
