/* RSS Rev1, 2026-12-13: Contact styling also works with third-party email templates. */
define(['js/rss-checkout-newsletter', 'mage/translate'], function (newsletter, $t) {
    'use strict';
    return function (config, root) {
        function updateContact() {
            var fieldset = root.querySelector('#customer-email-fieldset'),
                label, choice, checkbox, text;
            if (!fieldset) {
                return;
            }
            label = fieldset.querySelector('label[for="customer-email"] span');
            if (label && label.textContent !== $t('Email')) {
                label.textContent = $t('Email');
            }
            if (!(window.checkoutConfig && window.checkoutConfig.rssNewsletterEnabled)
                || fieldset.querySelector('.rss-newsletter-choice')) {
                return;
            }
            choice = document.createElement('label');
            choice.className = 'rss-newsletter-choice';
            checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.name = 'rss_newsletter_opt_in';
            checkbox.checked = newsletter.selected();
            checkbox.addEventListener('change', function () {
                newsletter.selected(checkbox.checked);
            });
            text = document.createElement('span');
            text.textContent = $t('Email me with news and offers');
            choice.appendChild(checkbox);
            choice.appendChild(text);
            fieldset.appendChild(choice);
        }
        updateContact();
        new MutationObserver(updateContact).observe(root, {childList: true, subtree: true});
    };
});
