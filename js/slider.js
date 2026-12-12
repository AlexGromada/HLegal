/*
 * Slider, shared by the homepage (team quotes) and the About page (awards).
 *
 * Markup it expects (class names are free, the data- attributes are what matters):
 *
 *   <div data-slider data-slider-autoplay="6000">     <- autoplay delay in ms, optional
 *       <div class="...">                              <- viewport, needs overflow: hidden
 *           <div data-slider-track> ...slides... </div>
 *       </div>
 *       <ul data-slider-dots></ul>                      <- filled by this script
 *   </div>
 *
 * The slides go round in a circle: copies of the last slides are put before the first one
 * and copies of the first slides after the last one. The track moves onto a copy and then,
 * without animation, jumps to the real slide it copies, which looks exactly the same.
 */

const SWIPE_THRESHOLD_PX = 50; // shorter swipes don't change the slide
const DRAG_START_PX = 10; // movement after which a press counts as a drag
const EDGE_RESISTANCE = 3; // past the ends of the track it moves this many times slower

document.querySelectorAll("[data-slider]").forEach(initSlider);

function initSlider(slider) {
    const track = slider.querySelector("[data-slider-track]");
    const viewport = track.parentElement;
    const dotsList = slider.querySelector("[data-slider-dots]");
    const autoplayDelay = Number(slider.dataset.sliderAutoplay) || 0;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let slides = []; // the real slides, without the copies
    let cloneCount = 0; // copies at each end of the track
    let visibleCount = 1;
    let positionsCount = 0;
    let currentIndex = 0; // the real slide at the left edge, as the dots show it
    let shownIndex = 0; // where the track actually is; below 0 or past the end means a copy
    let autoplayTimer = null;
    let swipeStartX = null;
    let isDragging = false;

    const mutationObserver = new MutationObserver(refresh);

    function refresh() {
        rebuildClones();
        renderDots();
        if (positionsCount === 0) return;

        currentIndex = Math.min(currentIndex, positionsCount - 1);
        show(currentIndex, false);
        markVisibleSlides();
        startAutoplay();
    }

    function rebuildClones() {
        // Adding the copies must not count as "the slides have changed"
        mutationObserver.disconnect();

        track.querySelectorAll(":scope > [data-slider-clone]").forEach(clone => clone.remove());
        slides = [...track.children];
        measure();

        if (positionsCount > 1) {
            cloneCount = visibleCount;
            track.prepend(...slides.slice(-cloneCount).map(makeClone));
            track.append(...slides.slice(0, cloneCount).map(makeClone));
        } else {
            cloneCount = 0;
        }

        mutationObserver.takeRecords();
        mutationObserver.observe(track, { childList: true });
    }

    function measure() {
        if (slides.length === 0) {
            positionsCount = 0;
            return;
        }

        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        const slideWidth = slides[0].offsetWidth + gap;

        visibleCount = Math.max(1, Math.round((viewport.clientWidth + gap) / slideWidth));
        positionsCount = slides.length > visibleCount ? slides.length : 1;
    }

    function makeClone(slide) {
        const clone = slide.cloneNode(true);
        clone.dataset.sliderClone = "";
        clone.setAttribute("aria-hidden", "true");

        // Not inert (the copied slide may be): an inert copy doesn't receive the press that starts
        // a drag while it's on screen. Hidden from screen readers above, and out of the Tab order here
        clone.inert = false;
        clone
            .querySelectorAll("a, button, input, select, textarea, [tabindex]")
            .forEach(element => element.setAttribute("tabindex", "-1"));

        return clone;
    }

    // Dots are only rebuilt when their number changes, so the active one doesn't flicker
    function renderDots() {
        if (dotsList.children.length === positionsCount) return;

        const dots = [];

        for (let i = 0; i < positionsCount; i++) {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "dot";
            dot.setAttribute("aria-label", `${i + 1} / ${positionsCount}`);
            dot.addEventListener("click", () => {
                goTo(i);
                startAutoplay();
            });

            const item = document.createElement("li");
            item.append(dot);
            dots.push(item);
        }

        dotsList.replaceChildren(...dots);

        // A single dot has nothing to switch, but it keeps its space so the layout doesn't jump
        dotsList.style.visibility = positionsCount < 2 ? "hidden" : "";
    }

    // index may point at a copy (-1, or one past the last slide); the track then returns to the real slide
    function goTo(index) {
        if (positionsCount === 0) return;

        returnFromClone();
        currentIndex = ((index % positionsCount) + positionsCount) % positionsCount;
        show(cloneCount ? index : currentIndex, true);
        markVisibleSlides();

        // Without an animation there is no transitionend to wait for
        if (getComputedStyle(track).transitionDuration === "0s") returnFromClone();
    }

    function show(index, animate) {
        shownIndex = index;

        if (animate) {
            track.style.transform = `translateX(${-offsetOf(index)}px)`;
            return;
        }

        track.style.transition = "none";
        track.style.transform = `translateX(${-offsetOf(index)}px)`;
        track.offsetWidth; // applies the jump now, before the transition is turned back on
        if (!isDragging) track.style.transition = "";
    }

    function returnFromClone() {
        if (shownIndex !== currentIndex) show(currentIndex, false);
    }

    track.addEventListener("transitionend", event => {
        if (event.target === track && !isDragging) returnFromClone();
    });

    // Slides out of view can't be focused with Tab or read by screen readers
    function markVisibleSlides() {
        slides.forEach((slide, i) => {
            slide.inert = i < currentIndex || i >= currentIndex + visibleCount;
        });

        dotsList.querySelectorAll(".dot").forEach((dot, i) => {
            const isActive = i === currentIndex;
            dot.classList.toggle("active", isActive);
            dot.toggleAttribute("aria-current", isActive);
        });
    }

    function offsetOf(index) {
        const children = track.children;
        return children[index + cloneCount].offsetLeft - children[0].offsetLeft;
    }

    function firstIndex() {
        return -cloneCount;
    }

    function lastIndex() {
        return track.children.length - cloneCount - visibleCount;
    }

    function nearestIndex(offset) {
        let nearest = firstIndex();
        for (let i = nearest + 1; i <= lastIndex(); i++) {
            if (Math.abs(offsetOf(i) - offset) < Math.abs(offsetOf(nearest) - offset)) nearest = i;
        }
        return nearest;
    }

    function startAutoplay() {
        stopAutoplay();
        if (!autoplayDelay || prefersReducedMotion || positionsCount < 2) return;

        autoplayTimer = setInterval(() => goTo(currentIndex + 1), autoplayDelay);
    }

    function stopAutoplay() {
        clearInterval(autoplayTimer);
    }

    slider.addEventListener("mouseenter", stopAutoplay);
    slider.addEventListener("mouseleave", startAutoplay);
    slider.addEventListener("focusin", stopAutoplay);
    slider.addEventListener("focusout", startAutoplay);

    // Only a few pixels of sideways movement count as a drag, so smaller movements
    // stay ordinary clicks and text selection (quotes can still be copied)
    track.addEventListener("pointerdown", event => {
        if (event.button !== 0) return; // main mouse button, finger or pen only
        swipeStartX = event.clientX;
    });

    track.addEventListener("pointermove", event => {
        if (swipeStartX === null || positionsCount === 0) return;

        const distance = event.clientX - swipeStartX;

        if (!isDragging) {
            if (Math.abs(distance) < DRAG_START_PX) return;

            returnFromClone();
            isDragging = true;
            slider.style.userSelect = "none";
            getSelection().removeAllRanges(); // whatever got selected before the drag was recognised
            track.style.transition = "none";
            stopAutoplay();

            // pointerup now comes to the track, wherever it happens; it also means that a drag
            // started on a link doesn't open the link when released
            track.setPointerCapture(event.pointerId);
        }

        track.style.transform = `translateX(${-draggedOffset(distance)}px)`;
    });

    track.addEventListener("pointerup", event => {
        if (swipeStartX === null) return;

        const distance = event.clientX - swipeStartX;
        const wasDragging = isDragging;
        endSwipe();

        if (!wasDragging) return;

        let index = nearestIndex(draggedOffset(distance));
        if (index === currentIndex && Math.abs(distance) >= SWIPE_THRESHOLD_PX) {
            index = currentIndex + (distance < 0 ? 1 : -1);
        }

        goTo(index);
        startAutoplay();
    });

    // The browser took the gesture over (e.g. the page started scrolling): the slide goes back in place
    track.addEventListener("pointercancel", () => {
        const wasDragging = isDragging;
        endSwipe();
        if (wasDragging) {
            goTo(currentIndex);
            startAutoplay();
        }
    });

    // The browser's own dragging of images and links would cancel the swipe
    track.addEventListener("dragstart", event => event.preventDefault());

    // Past the ends of the track it moves slower, like stretching
    function draggedOffset(distance) {
        const offset = offsetOf(currentIndex) - distance;
        const firstOffset = offsetOf(firstIndex());
        const lastOffset = offsetOf(lastIndex());

        if (offset < firstOffset) return firstOffset + (offset - firstOffset) / EDGE_RESISTANCE;
        if (offset > lastOffset) return lastOffset + (offset - lastOffset) / EDGE_RESISTANCE;
        return offset;
    }

    function endSwipe() {
        swipeStartX = null;
        isDragging = false;
        slider.style.userSelect = "";
        track.style.transition = "";
    }

    new ResizeObserver(refresh).observe(viewport);
    mutationObserver.observe(track, { childList: true });
}
