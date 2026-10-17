"use strict";
// Capture Ctrl+F and open the overlay where content scripts can run.
(function installCtrlFHandler() {
    const showToast = (text) => {
        try {
            const id = 'accessible-find-toast';
            const existing = document.getElementById(id);
            if (existing)
                existing.remove();
            const el = document.createElement('div');
            el.id = id;
            el.textContent = text;
            el.style.position = 'fixed';
            el.style.top = '8px';
            el.style.right = '8px';
            el.style.zIndex = '2147483647';
            el.style.background = '#0f172a';
            el.style.color = 'white';
            el.style.padding = '6px 10px';
            el.style.borderRadius = '6px';
            el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
            el.style.font = '13px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
            document.documentElement.appendChild(el);
            setTimeout(() => { try {
                el.remove();
            }
            catch { } }, 2000);
        }
        catch { }
    };
    const injectReactOverlay = (width, height) => {
        const id = 'accessible-find-react-overlay';
        const existing = document.getElementById(id);
        if (existing) {
            const root = existing.shadowRoot;
            const iframe = root?.querySelector('iframe');
            try {
                iframe?.focus();
                iframe?.contentWindow?.postMessage({ type: 'focusInput' }, '*');
            }
            catch { }
            return;
        }
        const container = document.createElement('div');
        container.id = id;
        container.style.position = 'fixed';
        container.style.top = '8px';
        container.style.right = '8px';
        container.style.zIndex = '2147483647';
        const root = container.attachShadow({ mode: 'open' });
        const style = document.createElement('style');
        style.textContent = `
      :host { all: initial; }
      .overlay { display: flex; }
      iframe { border: 0; background: transparent; }
    `;
        root.appendChild(style);
        const overlay = document.createElement('div');
        overlay.className = 'overlay';
        const iframe = document.createElement('iframe');
        iframe.src = chrome.runtime.getURL('dist/popup-app/index.html');
        iframe.setAttribute('title', 'Accessible Find In Page');
        overlay.appendChild(iframe);
        root.appendChild(overlay);
        const getViewportLimit = () => {
            const inner = Math.max(window.innerWidth - 16, 0);
            if (!Number.isFinite(inner) || inner <= 0)
                return Math.min(900, width);
            return Math.min(inner, 900);
        };
        const getViewportHeightLimit = () => {
            const inner = Math.max(window.innerHeight - 16, 0);
            if (!Number.isFinite(inner) || inner <= 0)
                return undefined;
            return inner;
        };
        let lastRequestedWidth = width;
        let lastRequestedHeight = height;
        const applySize = (nextWidth, nextHeight) => {
            if (typeof nextWidth === 'number' && !Number.isNaN(nextWidth)) {
                lastRequestedWidth = nextWidth;
            }
            if (typeof nextHeight === 'number' && !Number.isNaN(nextHeight)) {
                lastRequestedHeight = nextHeight;
            }
            const viewportLimit = getViewportLimit();
            const viewportHeightLimit = getViewportHeightLimit();
            const fallbackWidth = viewportLimit > 0 ? viewportLimit : Math.min(900, width);
            const desiredWidth = Math.max(320, typeof nextWidth === 'number' && !Number.isNaN(nextWidth) ? nextWidth : Math.max(lastRequestedWidth, fallbackWidth));
            const resolvedWidth = viewportLimit > 0 ? Math.min(desiredWidth, viewportLimit) : desiredWidth;
            iframe.style.width = resolvedWidth + 'px';
            const desiredHeight = typeof nextHeight === 'number' && !Number.isNaN(nextHeight)
                ? nextHeight
                : lastRequestedHeight;
            const resolvedHeight = typeof viewportHeightLimit === 'number'
                ? Math.min(desiredHeight, viewportHeightLimit)
                : desiredHeight;
            iframe.style.height = resolvedHeight + 'px';
        };
        iframe.addEventListener('load', () => {
            try {
                iframe.contentWindow?.postMessage({ type: 'focusInput' }, '*');
            }
            catch { }
        });
        const kbdHandler = (e) => {
            try {
                const isCtrlF = (e.ctrlKey || e.metaKey) && (e.key === 'f' || e.key === 'F');
                if (e.key === 'Escape') {
                    e.preventDefault();
                    try {
                        iframe.contentWindow?.postMessage({ type: 'requestClose' }, '*');
                    }
                    catch { }
                }
                else if (isCtrlF) {
                    e.preventDefault();
                    try {
                        iframe.contentWindow?.postMessage({ type: 'focusInput' }, '*');
                    }
                    catch { }
                }
            }
            catch { }
        };
        window.addEventListener('keydown', kbdHandler, true);
        window.__af_kbd = kbdHandler;
        const onMessage = (e) => {
            try {
                if (e.source === iframe.contentWindow && e.data && e.data.type === 'accessible-find:size') {
                    const d = e.data;
                    applySize(d.width, d.height);
                }
            }
            catch { }
        };
        window.addEventListener('message', onMessage);
        window.__af_onMessage = onMessage;
        applySize(width, height);
        const onResize = () => applySize(lastRequestedWidth, lastRequestedHeight);
        window.addEventListener('resize', onResize);
        window.__af_onResize = onResize;
        document.documentElement.appendChild(container);
    };
    const handler = (e) => {
        const isCtrlF = (e.ctrlKey || e.metaKey) && (e.key === 'f' || e.key === 'F');
        if (!isCtrlF)
            return;
        // Ignore if our overlay iframe currently has focus; it'll handle its own hotkeys
        const overlay = document.getElementById('accessible-find-react-overlay');
        if (overlay)
            return; // focus handling will be done inside overlay
        console.log('[AccessibleFind] Ctrl+F detected in content script');
        // Best-effort toast to confirm interception attempt
        showToast('Accessible Find: opening overlay');
        try {
            e.preventDefault();
        }
        catch { }
        try {
            injectReactOverlay(340, 240);
        }
        catch (err) {
            console.warn('[AccessibleFind] Overlay injection failed:', err);
            showToast('Accessible Find failed to open');
        }
    };
    window.addEventListener('keydown', handler, true);
})();
