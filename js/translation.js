/*
 * Translation loader, shared by every page.
 *
 * Each page defines three globals in its own <script> (they are read only after
 * the JSON has arrived, so it's fine that they come after this file):
 *   pageCategory   - "static", or "entry" for pages that show one item chosen by ?id=
 *   pageName       - key in translation.pages
 *   componentsList - keys in translation.components used on the page
 *
 * After the text is applied, a "contentloaded" event is fired on document.
 * Page scripts that depend on the final text (sizes, line breaks, sliders) listen
 * to it, so they run at the right moment and again after every language change.
 */

const SITE_NAME = "HLegal";
const DEFAULT_LANG = "en";

// Found from this script's own address, so it works both from index.html and from pages/
const TRANSLATION_URL = new URL("../data/translation.json", document.currentScript.src);

const ENTRY_FALLBACK_PAGES = {
    service_entry: "services_page.html",
    publication_entry: "publications_page.html",
    team_entry: "team_page.html",
};

let currentLang = localStorage.getItem("currentLang") || DEFAULT_LANG;
let translation;

document.querySelectorAll("[data-lang]").forEach(button => {
    button.addEventListener("click", () => changeLang(button.dataset.lang));
});

fetch(TRANSLATION_URL)
    .then(res => res.json())
    .then(json => {
        translation = json;
        loadContent(pageCategory, pageName, componentsList);
    })
    .catch(console.error);

function changeLang(newLang) {
    localStorage.setItem("currentLang", newLang);
    currentLang = newLang;

    if (translation) loadContent(pageCategory, pageName, componentsList);
}

function loadContent(pageCategory, pageName, componentsList) {
    const content = collectPageContent(pageCategory, pageName, componentsList);
    if (!content) return;

    document.documentElement.lang = currentLang;
    highlightActiveLang();
    updateDocumentTitle(content);
    applyTranslations(content);

    document.dispatchEvent(new CustomEvent("contentloaded", { detail: { content } }));
}

// When keys collide, page text wins over component text
function collectPageContent(pageCategory, pageName, componentsList) {
    const pageContent = translation.pages?.[pageName] || {};
    let content = { ...pageContent };

    if (pageCategory === "entry") {
        const entryId = new URLSearchParams(window.location.search).get("id");

        if (!entryId || !Object.hasOwn(pageContent, entryId)) {
            window.location.replace(ENTRY_FALLBACK_PAGES[pageName] || "../index.html");
            return null;
        }

        content = { ...content, ...pageContent[entryId] };
    }

    (componentsList || []).forEach(componentName => {
        content = { ...translation.components?.[componentName], ...content };
    });

    if (Object.keys(content).length === 0) {
        document.body.innerHTML = "<h2>Content not found</h2>";
        return null;
    }

    return content;
}

function highlightActiveLang() {
    document.querySelectorAll("[data-lang]").forEach(button => {
        const isActive = button.dataset.lang === currentLang;

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", isActive);
    });
}

function updateDocumentTitle(content) {
    const pageTitle = getText(content.document_title);
    if (pageTitle) document.title = `${pageTitle} | ${SITE_NAME}`;
}

// Fills every [data-translate] element; data-attr="..." puts the text into that attribute instead
function applyTranslations(content) {
    document.querySelectorAll("[data-translate]").forEach(el => {
        const value = content[el.dataset.translate];
        if (!value) return;

        const text = getText(value);
        const targetAttr = el.dataset.attr;

        if (targetAttr) {
            el.setAttribute(targetAttr, text);
        } else if (el.tagName === "IMG") {
            el.src = resolveAssetPath(text);
        } else {
            el.textContent = text;
        }
    });
}

function getText(value) {
    return typeof value === "object" ? value?.[currentLang] : value;
}

// Asset paths in translation.json are written relative to the data/ folder
function resolveAssetPath(path) {
    return new URL(path, TRANSLATION_URL).href;
}
