/* RSS Rev1, 2026-12-13: attach explicit consent to Magento's native payment request. */
define(['mage/utils/wrapper', 'js/rss-checkout-newsletter'], function (wrapper, newsletter) {
    'use strict';
    return function (placeOrder) {
        return wrapper.wrap(placeOrder, function (proceed, paymentData, messageContainer) {
            var data;
            if (!(window.checkoutConfig && window.checkoutConfig.rssNewsletterEnabled)) {
                return proceed(paymentData, messageContainer);
            }
            data = Object.assign({}, paymentData);
            data.additional_data = Object.assign({}, paymentData.additional_data || {});
            data.additional_data.rss_newsletter_opt_in = newsletter.selected() ? 1 : 0;
            return proceed(data, messageContainer);
        });
    };
});
