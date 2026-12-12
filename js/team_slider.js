// Builds the homepage team slides from <template id="team_slide_template">: the quote comes from
// pages.homepage.team_slider, photo, name and role from pages.team_entry, so they match the Team pages

document.addEventListener("contentloaded", renderTeamSlides);

function renderTeamSlides() {
    const track = document.getElementById("team_slider_track");
    const template = document.getElementById("team_slide_template");

    const homepage = translation.pages.homepage;
    const members = translation.pages.team_entry;

    const slides = homepage.team_slider
        .filter(slide => members[slide.member])
        .map(slide => {
            const member = members[slide.member];
            const slideElement = template.content.firstElementChild.cloneNode(true);
            const photo = slideElement.querySelector("img");

            photo.src = resolveAssetPath(member.photo);
            photo.alt = getText(member.name);

            slideElement.querySelector(".text_box__link a").textContent = getText(homepage.slider_team_link);
            slideElement.querySelector(".text_box__title").textContent = getText(slide.quote);
            slideElement.querySelector(".text_box__name").textContent = getText(member.name);
            slideElement.querySelector(".text_box__role").textContent = getText(member.role);

            return slideElement;
        });

    track.replaceChildren(...slides);
}
