// ESLint checks the JavaScript for mistakes: undefined or unused variables, unreachable code, typos in comparisons...
// Run it with: npm run lint:js   (add --fix to let it repair what it can by itself)

import js from "@eslint/js";
import globals from "globals";

export default [
    // The rules ESLint recommends: each one catches a likely bug, none is about style
    js.configs.recommended,

    {
        files: ["js/**/*.js"],
        languageOptions: {
            // Plain <script> files, not modules: they share one global scope on the page
            sourceType: "script",
            globals: globals.browser, // document, window, localStorage...
        },
        rules: {
            eqeqeq: "error", // === and !==, never == (which converts types first: 0 == "" is true)
            "prefer-const": "error", // let only for variables that really change
            "no-var": "error",
        },
    },

    // Globals that one file creates and another uses. ESLint checks every file on its own,
    // so it has to be told about them, or it reports them as undefined
    {
        files: ["js/**/*.js"],
        ignores: ["js/translation.js"],
        languageOptions: {
            // from js/translation.js, which every page loads first
            globals: { translation: "readonly", getText: "readonly", resolveAssetPath: "readonly" },
        },
    },
    {
        files: ["js/translation.js"],
        languageOptions: {
            // from each page's inline <script>
            globals: { pageCategory: "readonly", pageName: "readonly", componentsList: "readonly" },
        },
    },
];
