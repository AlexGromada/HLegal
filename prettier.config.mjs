// Prettier rewrites the layout of the code (indents, line breaks, quotes, spaces) the same way every time,
// so formatting never needs a decision or a review comment. It never changes what the code does.
// Check: npm run format:check   Fix: npm run format

/** @type {import('prettier').Config} */
export default {
    // The project's existing style
    tabWidth: 4,
    printWidth: 120, // at the default 80, hundreds of HTML lines would be broken up
    singleQuote: false, // JS uses "double" quotes
    arrowParens: "avoid", // item => ..., not (item) => ...

    // Files keep the line endings they have (CRLF on Windows, git stores LF)
    endOfLine: "auto",

    overrides: [
        {
            files: "*.scss",
            options: { singleQuote: true }, // SCSS uses 'single' quotes
        },
    ],
};
