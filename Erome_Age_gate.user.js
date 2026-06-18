// ==UserScript==
// @name         Erome auto-pass age gate
// @namespace    https://github.com/danmaclann/
// @license      MIT
// @author       danmaclann
// @version      1.0
// @description  Automatically clears the Erome 18+ disclaimer when it appears
// @match        https://www.erome.com/*
// @run-at       document-idle
// @grant        none
// @downloadURL  https://github.com/danmaclann/erome_age_gate/raw/refs/heads/main/Erome_Age_gate.user.js
// @updateURL    https://github.com/danmaclann/erome_age_gate/raw/refs/heads/main/Erome_Age_gate.user.js
// @icon         https://www.erome.com/android-chrome-192x192.png
// ==/UserScript==

(function () {
    'use strict';

    function clearDisclaimer() {
        const disclaimer = document.getElementById('disclaimer');
        const enterBtn = document.querySelector('.enter');

        if (!disclaimer || !enterBtn) return;

        // Prevent repeated firing
        if (window.__eromeDisclaimerBypassed) return;
        window.__eromeDisclaimerBypassed = true;

        const csrf =
            document.querySelector('meta[name="csrf-token"]')?.content ||
            document.querySelector('input[name="_token"]')?.value ||
            getCookie('XSRF-TOKEN');

        fetch('/user/disclaimer', {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                ...(csrf ? { 'X-CSRF-TOKEN': decodeURIComponent(csrf) } : {})
            }
        })
        .then(() => {
            disclaimer.remove();
            document.body.style.overflow = 'visible';
            location.reload();
        })
        .catch(() => {
            // Fallback: trigger the site's own click handler
            enterBtn.click();
        });
    }

    function getCookie(name) {
        const match = document.cookie.match(
            new RegExp('(?:^|; )' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '=([^;]*)')
        );
        return match ? match[1] : null;
    }

    clearDisclaimer();

    const observer = new MutationObserver(() => clearDisclaimer());
    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });
})();
