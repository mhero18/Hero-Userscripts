// ==UserScript==
// @name         Neopets SSW Search Field Autofocus
// @author       Hero
// @version      1.0
// @description  Automatically focus the SSW search field when opened.
// @icon         https://images.neopets.com/items/foo_gmc_herohotdog.gif
// @match        *://*.neopets.com/*
// @grant        none
// @run-at       document-end
// @noframes
// ==/UserScript==

(function () {
    'use strict';

    const PANEL_SELECTOR = '#ssw__2020, ul.sswdrop';
    const visibleInputs = new WeakMap();
    let checkScheduled = false;

    function getVisibleSearchInput(panel) {
        if (panel.classList.contains('panel_hidden')) return null;

        // Scope the search to its panel in case both layouts exist in the DOM.
        const input = panel.querySelector('input#searchstr');
        if (!input || input.disabled || !input.getClientRects().length) return null;

        const visibility = window.getComputedStyle(input).visibility;
        return visibility === 'hidden' || visibility === 'collapse' ? null : input;
    }

    function checkPanels() {
        checkScheduled = false;

        document.querySelectorAll(PANEL_SELECTOR).forEach((panel) => {
            const input = getVisibleSearchInput(panel);
            const previousInput = visibleInputs.get(panel);
            visibleInputs.set(panel, input);

            // Focus once when opened, when Search becomes visible, or when a
            // lazily loaded field arrives. Other changes must not steal focus.
            if (input && input !== previousInput && document.activeElement !== input) {
                input.focus({ preventScroll: true });
            }
        });
    }

    function scheduleCheck() {
        if (checkScheduled) return;
        checkScheduled = true;
        // Let the site's click handlers and tab updates finish before focusing.
        window.requestAnimationFrame(checkPanels);
    }

    const observer = new MutationObserver(scheduleCheck);
    observer.observe(document.documentElement, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class', 'style', 'hidden', 'disabled'],
    });

    // Recheck after opening animations and delayed stylesheet/layout changes.
    document.addEventListener('transitionend', scheduleCheck, true);
    document.addEventListener('animationend', scheduleCheck, true);
    window.addEventListener('load', scheduleCheck, { once: true });
    scheduleCheck();
})();
