/*
 * Contact forms (contact page and the service page popup). Front-end only:
 * the browser checks the fields, and a valid form is simply cleared.
 *
 * Name and message are marked `required` in the HTML. A phone OR an email is
 * enough to answer the visitor; HTML can't express "one of two", so it's checked here.
 */

document.querySelectorAll("form.form").forEach(initContactForm);

function initContactForm(form) {
    const phone = form.querySelector('input[type="tel"]');
    const email = form.querySelector('input[type="email"]');
    const submitButton = form.querySelector('[type="submit"]');

    // A non-empty custom message makes the browser block sending and show that message
    function checkContactProvided() {
        const isProvided = phone.value.trim() !== "" || email.value.trim() !== "";
        const message = isProvided ? "" : getText(translation?.components.form.contact_required) || "";

        phone.setCustomValidity(message);
    }

    // the click comes before the browser's check, also when the form is sent with Enter
    submitButton.addEventListener("click", checkContactProvided);
    phone.addEventListener("input", checkContactProvided);
    email.addEventListener("input", checkContactProvided);

    form.addEventListener("submit", event => {
        event.preventDefault();
        form.reset();
    });
}
