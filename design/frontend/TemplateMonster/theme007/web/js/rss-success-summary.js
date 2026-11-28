/* RSS Rev1, 2026-11-28: mobile order summary disclosure. */
define([], function () {
    'use strict';

    return function (config, element) {
        var button = element.querySelector('.rss-checkout-summary-toggle'),
            title = button.querySelector('.rss-checkout-summary-title'),
            summary = element.querySelector('.rss-checkout-summary-body');

        function setExpanded(expanded) {
            button.setAttribute('aria-expanded', String(expanded));
            title.textContent = button.getAttribute(expanded ? 'data-hide' : 'data-show');
            summary.classList.toggle('_open', expanded);
        }

        setExpanded(false);
        button.addEventListener('click', function () {
            setExpanded(button.getAttribute('aria-expanded') !== 'true');
        });
    };
});
