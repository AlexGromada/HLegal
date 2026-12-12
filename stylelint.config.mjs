// Stylelint checks the SCSS sources for mistakes and enforces the project's conventions.
// Run it with: npm run lint:css   (add --fix to let it repair what it can by itself)

/** @type {import('stylelint').Config} */
export default {
    // A widely used ruleset for SCSS; the rules below adjust it to this project
    extends: "stylelint-config-standard-scss",

    rules: {
        // Classes: block__element, words joined with "_" (text_box, text_box__title)
        "selector-class-pattern": [
            "^[a-z][a-z0-9]*(_[a-z0-9]+)*(__[a-z][a-z0-9]*(_[a-z0-9]+)*)?$",
            { message: "Class names follow block__element with snake_case words (text_box__title)" },
        ],

        // Blank lines group related properties (box, then grid, then text...);
        // where they go is the author's choice, not a rule
        "declaration-empty-line-before": null,
        "rule-empty-line-before": null,
        "at-rule-empty-line-before": null,
        "comment-empty-line-before": null,
        "scss/double-slash-comment-empty-line-before": null,
        "scss/dollar-variable-empty-line-before": null,
        "scss/at-else-empty-line-before": null,

        // -webkit-background-clip stays next to background-clip: without it, gradient text
        // (mixin gradient-text) turns invisible in Chrome older than 120
        "property-no-vendor-prefix": [true, { ignoreProperties: ["-webkit-background-clip"] }],

        // Left off on purpose, as in the SCSS ruleset: it can't read &__element correctly and
        // ignores rules in different @media blocks, so here it only reports false alarms
        "no-descending-specificity": null,
    },
};
