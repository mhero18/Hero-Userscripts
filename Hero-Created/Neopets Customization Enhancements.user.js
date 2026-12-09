// ==UserScript==
// @name         Neopets Customization Enhancements
// @version      1.2
// @description  Add a pet grid, a zone dropdown with optional inline bubbles, and hide items worn by other pets.
// @author       Hero
// @icon         https://images.neopets.com/items/foo_gmc_herohotdog.gif
// @match        *://*.neopets.com/customise*
// @run-at       document-idle
// @grant        none
// @downloadURL  https://github.com/mhero18/Hero-Userscripts/raw/refs/heads/main/Hero-Created/Neopets%20Customization%20Enhancements.user.js
// @updateURL    https://github.com/mhero18/Hero-Userscripts/raw/refs/heads/main/Hero-Created/Neopets%20Customization%20Enhancements.user.js
// ==/UserScript==

(function () {
    'use strict';

    const petSelector = '.npcma-pet_section .slick-slider img.npcma-mypet';
    const zoneSelector = '.npcma-zone_chips .npcma-zone_chip';
    const styles = document.createElement('style');
    styles.textContent = `
        .hero-customise-control {
            box-sizing: border-box;
            min-height: 30px;
            padding: 4px 10px;
            border: 1px solid #a28a53;
            border-radius: 8px;
            background: #fff8e7;
            color: #3b2d18;
            font: 600 13px/1.25 system-ui, sans-serif;
            cursor: pointer;
        }
        .hero-customise-control:hover {
            background: #ffedc0;
        }
        .hero-customise-control:is([aria-pressed="true"], [data-filter-active]) {
            background: #f9d978;
            border-color: #886326;
        }
        .hero-customise-control:focus-visible,
        .hero-customise-pet-card:focus-visible {
            outline: 2px solid #205a9a;
            outline-offset: 2px;
        }
        .hero-customise-pet-actions {
            display: flex;
            justify-content: flex-end;
            margin: 0 0 6px;
        }
        .hero-customise-tools {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 6px;
            min-width: 0;
            max-width: 100%;
        }
        .hero-customise-zone-tools {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            min-width: 0;
            max-width: 100%;
        }
        .hero-customise-zone-tools[hidden] {
            display: none;
        }
        .hero-customise-zone-select {
            min-width: 0;
            max-width: 12em;
            text-overflow: ellipsis;
        }
        .hero-customise-zone-tools button {
            flex-shrink: 0;
        }
        .npcma-closet_toolbar.hero-customise-has-tools {
            flex-wrap: wrap;
        }
        .hero-customise-has-zones > :is(.npcma-zone_picker, .npcma-zone_strip) {
            display: none !important;
        }
        .npcma-closet_head.hero-customise-expanded-zones {
            flex-wrap: wrap;
            height: auto !important;
            max-height: none !important;
            overflow: visible !important;
        }
        .hero-customise-zone-bubbles {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
            box-sizing: border-box;
            flex: 0 0 100%;
            grid-column: 1 / -1;
            width: 100%;
            min-width: 0;
            padding: 6px 0;
        }
        .hero-customise-zone-bubbles[hidden] {
            display: none;
        }
        .hero-customise-zone-bubbles .hero-customise-control {
            flex: 0 0 auto;
            max-width: 100%;
            min-height: 26px;
            border-radius: 999px;
            white-space: normal;
            overflow-wrap: anywhere;
        }
        .hero-customise-zone-bubbles .hero-customise-control:disabled {
            cursor: default;
            opacity: .55;
        }
        .npcma-customise-items.hero-customise-items-offset {
            top: var(--hero-customise-items-top) !important;
        }
        .npcma-list_section.hero-customise-hide-worn .npcma-pet-content.npcma-worn_elsewhere {
            display: none !important;
        }
        #hero-customise-pets {
            box-sizing: border-box;
            width: min(720px, calc(100% - 24px));
            max-width: none;
            max-height: calc(100% - 24px);
            padding: 0;
            overflow: auto;
            overscroll-behavior: contain;
            border: 1px solid #a28a53;
            border-radius: 14px;
            background: #fff9eb;
            color: #3b2d18;
            box-shadow: 0 14px 45px #231a1360;
            font: 14px system-ui, sans-serif;
        }
        #hero-customise-pets::backdrop {
            background: rgb(23 18 13 / 65%);
        }
        .hero-customise-pet-panel {
            padding: 0 16px 16px;
        }
        .hero-customise-pet-heading {
            position: sticky;
            top: 0;
            z-index: 1;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding: 14px 0 10px;
            background: #fff9eb;
        }
        .hero-customise-pet-heading h2 {
            margin: 0;
            color: inherit;
            font: 700 20px/1.2 system-ui, sans-serif;
        }
        .hero-customise-pet-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(min(96px, 100%), 1fr));
            gap: 8px;
        }
        #hero-customise-pets .hero-customise-pet-card {
            display: grid;
            justify-items: center;
            align-content: start;
            gap: 5px;
            min-width: 0;
            padding: 7px 5px;
            border: 1px solid #d9c7a0;
            border-radius: 8px;
            background: #fffdf6;
            color: inherit;
            font: 600 12px/1.2 system-ui, sans-serif;
            text-align: center;
            text-decoration: none;
            overflow-wrap: anywhere;
            cursor: pointer;
        }
        #hero-customise-pets .hero-customise-pet-card:hover {
            background: #fff0ca;
        }
        #hero-customise-pets .hero-customise-pet-card[aria-current="true"] {
            border-color: #886326;
            background: #fce5a5;
        }
        .hero-customise-pet-card img {
            display: block;
            width: min(80px, 100%);
            height: auto;
            aspect-ratio: 1;
            object-fit: contain;
        }
    `;
    document.head.append(styles);

    function makeButton(label, onClick) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'hero-customise-control';
        button.textContent = label;
        button.addEventListener('click', onClick);
        return button;
    }

    function getPets() {
        const pets = new Map();
        for (const portrait of document.querySelectorAll(petSelector)) {
            const name = portrait.alt.trim() || portrait.title.trim();
            if (name && (!pets.has(name) || portrait.classList.contains('active_pet'))) {
                pets.set(name, portrait);
            }
        }
        return pets;
    }

    const petActions = document.createElement('div');
    petActions.className = 'hero-customise-pet-actions';
    const showPetsButton = makeButton('Show All Pets', openPetGrid);
    showPetsButton.setAttribute('aria-label', 'Show all pets');
    showPetsButton.setAttribute('aria-haspopup', 'dialog');
    showPetsButton.setAttribute('aria-controls', 'hero-customise-pets');
    petActions.append(showPetsButton);

    const petDialog = document.createElement('dialog');
    petDialog.id = 'hero-customise-pets';
    petDialog.setAttribute('aria-labelledby', 'hero-customise-pet-title');
    const petPanel = document.createElement('div');
    petPanel.className = 'hero-customise-pet-panel';
    const petHeading = document.createElement('div');
    petHeading.className = 'hero-customise-pet-heading';
    const petTitle = document.createElement('h2');
    petTitle.id = 'hero-customise-pet-title';
    petTitle.textContent = 'Choose A Pet';
    const closePetsButton = makeButton('Close', () => petDialog.close());
    closePetsButton.autofocus = true;
    const petGrid = document.createElement('div');
    petGrid.className = 'hero-customise-pet-grid';
    petHeading.append(petTitle, closePetsButton);
    petPanel.append(petHeading, petGrid);
    petDialog.append(petPanel);
    petDialog.addEventListener('click', event => {
        if (event.target === petDialog) petDialog.close();
    });

    function openPetGrid() {
        const pets = getPets();
        if (!pets.size || petDialog.open) return;

        const cards = [];
        for (const [name, portrait] of pets) {
            const url = new URL('/customise/', location.href);
            url.searchParams.set('view', name);
            const card = document.createElement('a');
            card.href = url.href;
            card.className = 'hero-customise-pet-card';
            if (portrait.classList.contains('active_pet')) card.setAttribute('aria-current', 'true');

            const thumbnail = document.createElement('img');
            thumbnail.src = portrait.currentSrc || portrait.src;
            thumbnail.alt = '';
            const label = document.createElement('span');
            label.textContent = name;
            card.append(thumbnail, label);
            cards.push(card);
        }
        petGrid.replaceChildren(...cards);
        if (!petDialog.isConnected) document.body.append(petDialog);
        petDialog.showModal();
    }

    let showZones = false;
    let hideWorn = false;
    let listSection;
    let closetHeader;

    const tools = document.createElement('div');
    tools.className = 'hero-customise-tools';
    const zoneTools = document.createElement('div');
    zoneTools.className = 'hero-customise-zone-tools';
    const zoneSelect = document.createElement('select');
    zoneSelect.className = 'hero-customise-control hero-customise-zone-select';
    zoneSelect.setAttribute('aria-label', 'Filter by zone');
    zoneSelect.addEventListener('change', () => selectZone(zoneSelect.value));

    function selectZone(label) {
        const chips = tools.parentElement.querySelectorAll(zoneSelector);
        const chip = Array.from(chips).find(button => button.textContent.trim() === label);
        chip?.click();
    }

    const zoneBubbles = document.createElement('div');
    zoneBubbles.id = 'hero-customise-zone-bubbles';
    zoneBubbles.className = 'hero-customise-zone-bubbles';
    zoneBubbles.setAttribute('role', 'group');
    zoneBubbles.setAttribute('aria-label', 'Filter by zone');
    zoneBubbles.hidden = true;

    const showZonesButton = makeButton('Show Zone Bubbles', () => {
        showZones = !showZones;
        syncToolbar();
        updateItemOffset();
    });
    showZonesButton.setAttribute('aria-controls', zoneBubbles.id);
    const hideWornButton = makeButton('Hide Worn Items', () => {
        hideWorn = !hideWorn;
        syncToolbar();
    });
    zoneTools.append(zoneSelect, showZonesButton);
    tools.append(zoneTools, hideWornButton);

    function syncToolbar() {
        const toolbar = closetHeader?.querySelector('.npcma-closet_toolbar');
        if (!toolbar) return;

        const strip = toolbar.querySelector(':scope > .npcma-zone_strip');
        const chips = Array.from(strip?.querySelectorAll(zoneSelector) || []);
        const labels = chips.map(chip => chip.textContent.trim());
        if (strip ? tools.nextElementSibling !== strip : tools.parentElement !== toolbar) {
            if (strip) strip.before(tools);
            else toolbar.append(tools);
        }
        toolbar.classList.add('hero-customise-has-tools');
        toolbar.classList.toggle('hero-customise-has-zones', labels.length > 0);
        const expanded = showZones && labels.length > 0;
        if (zoneBubbles.parentElement !== closetHeader) closetHeader.append(zoneBubbles);
        zoneBubbles.hidden = !expanded;
        closetHeader.classList.toggle('hero-customise-expanded-zones', expanded);
        zoneTools.hidden = labels.length === 0;
        showZonesButton.textContent = expanded ? 'Hide Zone Bubbles' : 'Show Zone Bubbles';
        showZonesButton.setAttribute('aria-expanded', String(expanded));
        listSection.classList.toggle('hero-customise-hide-worn', hideWorn);
        const wornAction = hideWorn ? 'Show' : 'Hide';
        hideWornButton.textContent = `${wornAction} Worn Items`;
        hideWornButton.title = `${wornAction} items worn by another pet`;
        hideWornButton.toggleAttribute('data-filter-active', hideWorn);

        if (zoneSelect.options.length !== labels.length ||
            labels.some((label, index) => zoneSelect.options[index].value !== label)) {
            zoneSelect.replaceChildren(...labels.map(label => new Option(label === 'All' ? 'All Zones' : label, label)));
            zoneBubbles.replaceChildren(...labels.map(label => makeButton(label, () => selectZone(label))));
        }
        for (const [index, chip] of chips.entries()) {
            const bubble = zoneBubbles.children[index];
            bubble.setAttribute('aria-pressed', String(chip.getAttribute('aria-pressed') === 'true'));
            bubble.disabled = chip.disabled;
            zoneSelect.options[index].disabled = chip.disabled;
        }
        const selected = chips.find(chip => chip.getAttribute('aria-pressed') === 'true');
        zoneSelect.value = selected?.textContent.trim() || labels[0] || '';
    }

    function updateItemOffset() {
        const items = listSection?.querySelector('.npcma-customise-items');
        if (!items) return;

        // The closet can use an absolutely positioned list with an inline top offset.
        const parent = items.offsetParent;
        const adjust = closetHeader && parent && getComputedStyle(items).position === 'absolute';
        items.classList.toggle('hero-customise-items-offset', Boolean(adjust));
        if (!adjust) return;

        const headerBottom = closetHeader.getBoundingClientRect().bottom;
        const parentTop = parent.getBoundingClientRect().top + parent.clientTop - parent.scrollTop;
        const nativeTop = parseFloat(items.style.top) || 0;
        const top = Math.max(nativeTop, Math.ceil(headerBottom - parentTop));
        items.style.setProperty('--hero-customise-items-top', `${top}px`);
    }

    const headerObserver = new ResizeObserver(updateItemOffset);

    function syncPage() {
        const slider = document.querySelector('.npcma-pet_section > .slick-slider');
        if (slider?.querySelector('img.npcma-mypet') && slider.previousElementSibling !== petActions) {
            slider.before(petActions);
        }

        listSection = document.querySelector('.npcma-list_section');
        const header = listSection?.querySelector('.npcma-closet_head');
        if (header !== closetHeader) {
            headerObserver.disconnect();
            if (header) headerObserver.observe(header);
            closetHeader = header;
        }
        syncToolbar();
        updateItemOffset();
    }

    let frame = 0;
    const pageObserver = new MutationObserver(mutations => {
        const relevant = mutations.some(({ target, type }) => {
            if (type === 'attributes') return target.matches('.npcma-zone_chip');
            return !target.closest('.npcma-customise-items, .hero-customise-tools, .hero-customise-zone-bubbles, #hero-customise-pets');
        });
        if (relevant && !frame) {
            frame = requestAnimationFrame(() => {
                frame = 0;
                syncPage();
            });
        }
    });
    pageObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['aria-pressed', 'disabled']
    });
    syncPage();
})();
