/* RSS Rev1, 2026-11-28: responsive summary, backed by Magento's live quote. */
define([
    'Magento_Checkout/js/view/sidebar',
    'Magento_Checkout/js/model/quote',
    'Magento_Catalog/js/price-utils',
    'uiRegistry',
    'mage/translate'
], function (Sidebar, quote, priceUtils, registry, $t) {
    'use strict';

    return Sidebar.extend({
        defaults: {
            isSummaryOpen: false,
            coupon: null,
            grandTotal: null
        },

        initObservable: function () {
            this._super().observe(['isSummaryOpen', 'coupon', 'grandTotal']);

            registry.async('checkout.steps.billing-step.payment.afterMethods.discount')(function (coupon) {
                this.coupon(coupon);
            }.bind(this));
            registry.async('checkout.sidebar.summary.totals.grand-total')(function (grandTotal) {
                this.grandTotal(grandTotal);
            }.bind(this));

            return this;
        },

        toggleSummary: function () {
            this.isSummaryOpen(!this.isSummaryOpen());
        },

        summaryLabel: function () {
            return this.isSummaryOpen() ? $t('Hide order summary') : $t('Show order summary');
        },

        showEstimatedTotal: function () {
            var grandTotal = this.grandTotal();

            return grandTotal && !grandTotal.isDisplayed() && this.getEstimatedTotal() !== '';
        },

        getEstimatedTotal: function () {
            var totals = quote.getTotals()();

            return totals && totals.grand_total != null
                ? priceUtils.formatPrice(totals.grand_total, quote.getPriceFormat())
                : '';
        }
    });
});
