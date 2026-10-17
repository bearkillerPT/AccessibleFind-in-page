import { defaultSettings } from "../background/settings.js";
export async function performSearch(searchTerm, blinkInterval, numBlinks, numSurroundingWords, highlightBgColor, highlightTextColor, outlineColor, borderWidth, matchFontSize, selectedBgColor, selectedBorderColor, selectedTextColor) {
    // Cancellation token management
    const getActiveToken = () => window
        .__accessibleFindActiveToken ?? null;
    const setActiveToken = (token) => {
        window.__accessibleFindActiveToken = token;
    };
    const generateToken = () => Math.floor(Date.now() ^ (Math.random() * 1e9));
    // Helpers to manage the blink interval id stored on window
    const getBlinkIntervalId = () => window
        .__accessibleFindBlinkIntervalId ?? null;
    const setBlinkIntervalId = (id) => {
        window.__accessibleFindBlinkIntervalId = id;
    };
    // Stop any previous blinking interval running in the page context
    const prevBlinkIntervalId = getBlinkIntervalId();
    if (typeof prevBlinkIntervalId === "number") {
        window.clearInterval(prevBlinkIntervalId);
        setBlinkIntervalId(null);
    }
    // Set a new active token; older searches will stop when they detect mismatch
    const myToken = generateToken();
    setActiveToken(myToken);
    const isCancelled = () => getActiveToken() !== myToken;
    const removeBlinkingStyles = () => {
        const blinkingElements = document.querySelectorAll(".blink, .blink-off");
        blinkingElements.forEach((element) => {
            const parent = element.parentNode;
            if (!parent)
                return;
            parent.innerHTML = parent.textContent ?? "";
        });
    };
    // Visibility and exclusion helpers to align with Chrome's find-in-page behavior
    const isExcludedTag = (el) => {
        const tag = el.tagName.toUpperCase();
        return (tag === "SCRIPT" ||
            tag === "STYLE" ||
            tag === "NOSCRIPT" ||
            tag === "TEMPLATE" ||
            tag === "HEAD" ||
            tag === "META" ||
            tag === "LINK");
    };
    const isElementActuallyVisible = (el) => {
        // Walk up the ancestor chain to detect hiddenness similar to Chrome
        let cur = el;
        while (cur && cur instanceof Element) {
            const h = cur;
            if (h.hidden)
                return false;
            if (cur.hasAttribute("inert"))
                return false;
            const ariaHidden = cur.getAttribute("aria-hidden");
            if (ariaHidden === "true")
                return false;
            const style = window.getComputedStyle(cur);
            if (style.display === "none" || style.visibility === "hidden")
                return false;
            if (parseFloat(style.opacity || "1") === 0)
                return false;
            const contentVisibility = style.getPropertyValue("content-visibility");
            if (contentVisibility === "hidden")
                return false;
            cur = cur.parentElement;
        }
        // Element itself must have a non-empty rect with area
        const rects = el.getClientRects();
        if (rects.length === 0)
            return false;
        let hasNonZeroRect = false;
        for (let i = 0; i < rects.length; i++) {
            if (rects[i].width > 0 && rects[i].height > 0) {
                hasNonZeroRect = true;
                break;
            }
        }
        if (!hasNonZeroRect)
            return false;
        return true;
    };
    const shouldSkipElement = (el) => {
        if (isExcludedTag(el))
            return true;
        // Skip entire subtrees that are not visible
        if (!isElementActuallyVisible(el))
            return true;
        return false;
    };
    const getMatches = () => window
        .__accessibleFindMatches ?? [];
    const setMatches = (m) => {
        window.__accessibleFindMatches = m;
    };
    const getCurrentIndex = () => window
        .__accessibleFindCurrentIndex ?? null;
    const setCurrentIndex = (idx) => {
        window.__accessibleFindCurrentIndex = idx;
    };
    const setElementsHighlighted = (elements, highlighted) => {
        elements.forEach((element) => {
            const el = element;
            const styles = window.__accessibleFindStyles ?? { highlightBgColor, highlightTextColor };
            // If this element is the currently selected match, prefer selected colors when highlighting
            const matches = window
                .__accessibleFindMatches ?? [];
            const curIdx = getCurrentIndex();
            const selectedEl = typeof curIdx === "number" ? matches[curIdx] : undefined;
            if (highlighted) {
                if (selectedEl && el === selectedEl) {
                    el.style.backgroundColor =
                        styles.selectedBgColor ?? styles.highlightBgColor;
                    el.style.color =
                        styles.selectedTextColor ?? styles.highlightTextColor;
                }
                else {
                    el.style.backgroundColor = styles.highlightBgColor;
                    el.style.color = styles.highlightTextColor;
                }
            }
            else {
                el.style.removeProperty("background-color");
                el.style.removeProperty("color");
            }
        });
    };
    const applyCurrentSelection = (index) => {
        const matches = getMatches();
        // clear any previous outlines
        matches.forEach((m) => {
            m.style.removeProperty("outline");
            m.style.removeProperty("border");
            m.style.removeProperty("outline-offset");
            m.style.removeProperty("margin-left");
            m.style.removeProperty("margin-right");
            m.style.removeProperty("display");
            // Reset background/text to default highlight in case previous selection changed it
            try {
                const st = window.__accessibleFindStyles;
                if (st) {
                    m.style.backgroundColor = st.highlightBgColor;
                    m.style.color = st.highlightTextColor;
                }
            }
            catch { }
        });
        if (index === null)
            return;
        const el = matches[index];
        if (!el)
            return;
        const st = window.__accessibleFindStyles ?? {
            borderWidth,
            outlineColor,
            selectedBorderColor,
            selectedBgColor,
            selectedTextColor,
            highlightTextColor,
        };
        el.style.outline = `${st.borderWidth}px solid ${st.selectedBorderColor ?? st.outlineColor}`;
        // Add small margins so the outline doesn't overlap adjacent glyphs
        el.style.display = "inline-block";
        el.style.marginLeft = `${st.borderWidth}px`;
        el.style.marginRight = `${st.borderWidth}px`;
        // Selected background override
        if (st.selectedBgColor) {
            el.style.backgroundColor = st.selectedBgColor;
            el.style.color = st.selectedTextColor ?? st.highlightTextColor;
        }
        el.scrollIntoView({ block: "center", inline: "nearest" });
    };
    const applyBlinkingStyles = () => {
        let currentBlinks = numBlinks * 2;
        const blinkIntervalId = window.setInterval(() => {
            if (isCancelled()) {
                window.clearInterval(blinkIntervalId);
                setBlinkIntervalId(null);
                return;
            }
            if (currentBlinks <= 0) {
                window.clearInterval(blinkIntervalId);
                setBlinkIntervalId(null);
                return;
            }
            const blinkingElements = document.querySelectorAll(".blink");
            const offBlinkingElements = document.querySelectorAll(".blink-off");
            const highlightBlink = currentBlinks % 2 === 1;
            setElementsHighlighted(blinkingElements, highlightBlink);
            setElementsHighlighted(offBlinkingElements, !highlightBlink);
            currentBlinks--;
        }, blinkInterval);
        setBlinkIntervalId(blinkIntervalId);
        return blinkIntervalId;
    };
    // Async, chunked traversal to allow cancellation to interrupt mid-search
    const walkAndMatchAsync = async (root, searchText) => {
        const queue = Array.from(root.childNodes);
        // Treat input as plain text by escaping regex metacharacters
        const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const pattern = escapeRegExp(searchText);
        const regex = new RegExp(pattern, "gi");
        const ops = [];
        const processTextNode = (node) => {
            const parentEl = node.parentElement;
            if (!parentEl || shouldSkipElement(parentEl))
                return;
            const raw = node.textContent ?? "";
            // Skip processing if the node contains only whitespace
            if (!raw.trim())
                return;
            // Find all match ranges within the raw text
            const matches = [];
            let m;
            regex.lastIndex = 0;
            while ((m = regex.exec(raw)) !== null) {
                matches.push({ start: m.index, end: m.index + m[0].length });
                // Prevent zero-length infinite loops
                if (m[0].length === 0)
                    regex.lastIndex++;
            }
            if (matches.length === 0)
                return;
            // Helpers to find word boundaries to the left/right of a position
            const isWS = (ch) => /\s/.test(ch);
            const findWordLeft = (pos) => {
                let i = pos - 1;
                while (i >= 0 && isWS(raw[i]))
                    i--;
                if (i < 0)
                    return null;
                let end = i + 1;
                while (i >= 0 && !isWS(raw[i]))
                    i--;
                const start = i + 1;
                return { start, end };
            };
            const findWordRight = (pos) => {
                let i = pos;
                while (i < raw.length && isWS(raw[i]))
                    i++;
                if (i >= raw.length)
                    return null;
                const start = i;
                while (i < raw.length && !isWS(raw[i]))
                    i++;
                const end = i;
                return { start, end };
            };
            // Collect off-highlight ranges around each match
            const offRanges = [];
            for (let k = 0; k < matches.length; k++) {
                const { start, end } = matches[k];
                // Left-side words
                let leftPos = start;
                for (let j = 0; j < numSurroundingWords; j++) {
                    const w = findWordLeft(leftPos);
                    if (!w)
                        break;
                    offRanges.push(w);
                    leftPos = w.start;
                }
                // Right-side words
                let rightPos = end;
                for (let j = 0; j < numSurroundingWords; j++) {
                    const w = findWordRight(rightPos);
                    if (!w)
                        break;
                    offRanges.push(w);
                    rightPos = w.end;
                }
            }
            const ranges = [
                ...matches.map((r) => ({ ...r, kind: "blink" })),
                ...offRanges.map((r) => ({ ...r, kind: "off" })),
            ].sort((a, b) => a.start - b.start || a.end - b.end);
            // Remove off ranges that overlap any blink range, and deduplicate
            const blinkRanges = ranges.filter((r) => r.kind === "blink");
            const isOverlappingBlink = (r) => blinkRanges.some((b) => !(r.end <= b.start || r.start >= b.end));
            const norm = [];
            for (let i = 0; i < ranges.length; i++) {
                const r = ranges[i];
                if (r.kind === "off" && isOverlappingBlink(r))
                    continue;
                // Skip if identical to previous
                const prev = norm[norm.length - 1];
                if (prev &&
                    prev.start === r.start &&
                    prev.end === r.end &&
                    prev.kind === r.kind)
                    continue;
                norm.push(r);
            }
            // Generate HTML by walking through raw and applying ranges
            let html = "";
            let cursor = 0;
            for (let i = 0; i < norm.length; i++) {
                const r = norm[i];
                // Clamp invalid ranges
                let s = Math.max(cursor, Math.min(raw.length, r.start));
                const e = Math.max(s, Math.min(raw.length, r.end));
                if (e <= s)
                    continue;
                if (cursor < s)
                    html += raw.slice(cursor, s);
                const inner = raw.slice(s, e);
                if (r.kind === "blink") {
                    html += `<span class="blink">${inner}</span>`;
                }
                else {
                    html += `<span class="blink-off">${inner}</span>`;
                }
                cursor = e;
            }
            if (cursor < raw.length)
                html += raw.slice(cursor);
            const parent = node.parentNode;
            if (!parent)
                return;
            ops.push({ parent, node, html });
        };
        const CHUNK = 600; // nodes per tick; smaller chunk for faster cancellation
        while (queue.length) {
            if (isCancelled())
                return { ops: [] };
            let processed = 0;
            while (queue.length && processed < CHUNK) {
                const node = queue.shift();
                if (node.nodeType === Node.TEXT_NODE) {
                    processTextNode(node);
                }
                else if (node.nodeType === Node.ELEMENT_NODE) {
                    const el = node;
                    if (!shouldSkipElement(el)) {
                        for (let i = 0; i < el.childNodes.length; i++) {
                            queue.push(el.childNodes[i]);
                        }
                    }
                }
                processed++;
            }
            await new Promise((r) => setTimeout(r, 0));
        }
        return { ops };
    };
    removeBlinkingStyles();
    window.__accessibleFindStyles = {
        highlightBgColor,
        highlightTextColor,
        outlineColor,
        borderWidth,
        matchFontSize,
        blinkInterval,
        numBlinks,
        numSurroundingWords,
        selectedBgColor,
        selectedBorderColor,
        selectedTextColor,
    };
    setMatches([]);
    setCurrentIndex(null);
    if (!searchTerm.trim()) {
        return { blinkIntervalId: null, count: 0, currentIndex: null };
    }
    // Run traversal in chunks so cancellation can interrupt promptly
    const { ops } = await walkAndMatchAsync(document.body, searchTerm);
    if (isCancelled()) {
        return { blinkIntervalId: null, count: 0, currentIndex: null };
    }
    // Apply all queued DOM changes in one pass to avoid intermediate highlights
    for (let i = 0; i < ops.length; i++) {
        const { parent, node, html } = ops[i];
        const spanContainer = document.createElement("span");
        spanContainer.innerHTML = html;
        // parent may be detached; guard
        if (!parent || !node || !parent.contains(node))
            continue;
        parent.replaceChild(spanContainer, node);
    }
    const blinkElementsApplied = document.querySelectorAll(".blink");
    setElementsHighlighted(blinkElementsApplied, true);
    blinkElementsApplied.forEach((el) => {
        el.style.fontSize = `${matchFontSize}px`;
    });
    const matches = Array.from(document.querySelectorAll(".blink"));
    setMatches(matches);
    // Determine default selection closest to viewport center
    let defaultIndex = null;
    if (matches.length > 0) {
        const viewportCenterY = window.scrollY + window.innerHeight / 2;
        let bestDist = Number.POSITIVE_INFINITY;
        let bestIdx = 0;
        for (let i = 0; i < matches.length; i++) {
            const rect = matches[i].getBoundingClientRect();
            const centerY = rect.top + window.scrollY + rect.height / 2;
            const dist = Math.abs(centerY - viewportCenterY);
            if (dist < bestDist) {
                bestDist = dist;
                bestIdx = i;
            }
        }
        defaultIndex = bestIdx;
    }
    setCurrentIndex(defaultIndex);
    applyCurrentSelection(defaultIndex);
    const id = applyBlinkingStyles();
    return {
        blinkIntervalId: id,
        count: matches.length,
        currentIndex: defaultIndex,
    };
}
export function cancelSearchAndCleanup() {
    // Invalidate any ongoing search by setting a new token
    const setActiveToken = (token) => {
        window.__accessibleFindActiveToken = token;
    };
    setActiveToken(Math.floor(Date.now() ^ (Math.random() * 1e9)));
    const getBlinkIntervalId = () => window
        .__accessibleFindBlinkIntervalId ?? null;
    const setBlinkIntervalId = (id) => {
        window.__accessibleFindBlinkIntervalId = id;
    };
    const prevBlinkIntervalId = getBlinkIntervalId();
    if (typeof prevBlinkIntervalId === "number") {
        window.clearInterval(prevBlinkIntervalId);
        setBlinkIntervalId(null);
    }
    const removeBlinkingStyles = () => {
        const blinkingElements = document.querySelectorAll(".blink, .blink-off");
        blinkingElements.forEach((element) => {
            const parent = element.parentNode;
            if (!parent)
                return;
            parent.innerHTML = parent.textContent ?? "";
        });
    };
    removeBlinkingStyles();
    window.__accessibleFindMatches = [];
    window.__accessibleFindCurrentIndex = null;
    // Clear any selected-only blink interval
    try {
        const sel = window
            .__afSelectedBlinkId ?? null;
        if (typeof sel === "number") {
            window.clearInterval(sel);
            window.__afSelectedBlinkId = null;
        }
        // Reset any tracked group and token
        window.__afSelectedBlinkGroup = null;
        window.__afSelectedBlinkToken = null;
    }
    catch { }
}
export function navigateMatches(direction) {
    const getMatches = () => window
        .__accessibleFindMatches ?? [];
    const styles = window.__accessibleFindStyles ?? defaultSettings;
    // Inline helper so it survives chrome.scripting serialization
    function blinkSelectedInline(node, st) {
        const maxSur = Math.max(0, Number(st.numSurroundingWords ?? 1));
        const collectSurrounding = (n, dir) => {
            const out = [];
            let cur = n;
            let count = 0;
            while (cur && count < maxSur) {
                cur = dir === "left" ? cur.previousSibling : cur.nextSibling;
                if (!cur)
                    break;
                if (cur.nodeType === Node.TEXT_NODE)
                    continue;
                const el2 = cur;
                if (el2.classList && el2.classList.contains("blink-off")) {
                    out.push(el2);
                    count++;
                }
                else {
                    break;
                }
            }
            return out;
        };
        const left = collectSurrounding(node, "left").reverse();
        const right = collectSurrounding(node, "right");
        const groupBlink = [node];
        const groupOff = [...left, ...right];
        const applySelected = (elements, highlighted) => {
            elements.forEach((e) => {
                if (highlighted) {
                    e.style.backgroundColor = st.selectedBgColor ?? st.highlightBgColor;
                    e.style.color = st.selectedTextColor ?? st.highlightTextColor;
                }
                else {
                    e.style.removeProperty("background-color");
                    e.style.removeProperty("color");
                }
            });
        };
        const applyOff = (elements, highlighted) => {
            elements.forEach((e) => {
                if (highlighted) {
                    e.style.backgroundColor = st.highlightBgColor;
                    e.style.color = st.highlightTextColor;
                }
                else {
                    e.style.removeProperty("background-color");
                    e.style.removeProperty("color");
                }
            });
        };
        const getSelBlinkId = () => window
            .__afSelectedBlinkId ?? null;
        const setSelBlinkId = (v) => {
            window.__afSelectedBlinkId = v;
        };
        const getSelBlinkGroup = () => window.__afSelectedBlinkGroup ?? null;
        const setSelBlinkGroup = (g) => {
            window.__afSelectedBlinkGroup = g;
        };
        const getSelBlinkToken = () => window
            .__afSelectedBlinkToken ?? null;
        const setSelBlinkToken = (t) => {
            window.__afSelectedBlinkToken = t;
        };
        // Reset previous group's visual state before switching:
        // revert previously selected element to normal highlight, and remove off-highlights
        try {
            const prevGroup = getSelBlinkGroup();
            if (prevGroup) {
                applyOff(prevGroup.on, true);
                applyOff(prevGroup.off, false);
            }
        }
        catch { }
        const prevId = getSelBlinkId();
        if (typeof prevId === "number") {
            window.clearInterval(prevId);
            setSelBlinkId(null);
        }
        // New token to invalidate any stray ticks from previous intervals
        const token = Math.floor(Date.now() ^ (Math.random() * 1e9));
        setSelBlinkToken(token);
        let remaining = Math.max(1, Number(st.numBlinks ?? 2)) * 2;
        const interval = Math.max(50, Number(st.blinkInterval ?? 400));
        // Ensure initial state matches default: ON for blink, OFF for blink-off
        applySelected(groupBlink, true);
        applyOff(groupOff, false);
        // Publish the current group so a future navigation can reset it
        setSelBlinkGroup({ on: groupBlink, off: groupOff });
        const id = window.setInterval(() => {
            // Invalidate ticks from a previous selection quickly
            if (getSelBlinkToken() !== token) {
                window.clearInterval(id);
                return;
            }
            if (remaining <= 0) {
                window.clearInterval(id);
                setSelBlinkId(null);
                applySelected(groupBlink, true);
                applyOff(groupOff, false);
                return;
            }
            const on = remaining % 2 === 1;
            applySelected(groupBlink, on);
            applyOff(groupOff, !on);
            remaining--;
        }, interval);
        setSelBlinkId(id);
    }
    const setCurrentIndex = (idx) => {
        window.__accessibleFindCurrentIndex = idx;
    };
    const getCurrentIndex = () => window
        .__accessibleFindCurrentIndex ?? null;
    const matches = getMatches();
    const count = matches.length;
    if (count === 0) {
        setCurrentIndex(null);
        return { count: 0, currentIndex: null };
    }
    let idx = getCurrentIndex();
    if (idx === null)
        idx = 0;
    if (direction === "next") {
        idx = (idx + 1) % count;
    }
    else {
        idx = (idx - 1 + count) % count;
    }
    setCurrentIndex(idx);
    // Apply selection outline and scroll
    matches.forEach((m) => {
        m.style.removeProperty("outline");
        m.style.removeProperty("border");
        m.style.removeProperty("outline-offset");
        m.style.removeProperty("margin-left");
        m.style.removeProperty("margin-right");
        m.style.removeProperty("display");
        // Ensure any previously selected match reverts to normal highlight colors
        try {
            const st = window.__accessibleFindStyles;
            if (st) {
                m.style.backgroundColor = st.highlightBgColor;
                m.style.color = st.highlightTextColor;
            }
        }
        catch { }
    });
    const el = matches[idx];
    if (el) {
        const selectedBorderColor = styles.selectedBorderColor ?? styles.outlineColor;
        el.style.outline = `${styles.borderWidth}px solid ${selectedBorderColor}`;
        el.style.display = "inline-block";
        el.style.marginLeft = `${styles.borderWidth}px`;
        el.style.marginRight = `${styles.borderWidth}px`;
        const selectedBgColor = styles.selectedBgColor ?? styles.highlightBgColor;
        const selectedTextColor = styles.selectedTextColor ?? styles.highlightTextColor;
        el.style.backgroundColor = selectedBgColor;
        el.style.color = selectedTextColor;
        el.scrollIntoView({ block: "center", inline: "nearest" });
        // Blink only the selected match (and its surrounding words) using the standard timings/colors
        try {
            blinkSelectedInline(el, styles);
        }
        catch { }
    }
    return { count, currentIndex: idx };
}
