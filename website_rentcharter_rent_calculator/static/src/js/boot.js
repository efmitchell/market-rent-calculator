/**
 * Draws the calculator when its building block is dropped onto a page in the
 * website builder, not only when a page first loads.
 */
(function () {
    "use strict";

    var queued = false;

    function draw() {
        queued = false;
        if (window.RentEstimator) {
            window.RentEstimator.boot();
        }
    }

    if (!window.MutationObserver) {
        return;
    }
    new MutationObserver(function () {
        if (!queued) {
            queued = true;
            window.setTimeout(draw, 200);
        }
    }).observe(document.documentElement, { childList: true, subtree: true });
})();
