/* RSS Rev1, 2026-12-13: carry explicit newsletter consent with checkout requests. */
var config = {
    config: {
        mixins: {
            'Magento_Checkout/js/action/place-order': {
                'js/rss-checkout-newsletter-mixin': true
            }
        }
    }
};
