/* RSS Rev1, 2026-11-28: display the quote's currency beside the estimated total. */
define(['Magento_Checkout/js/view/summary/grand-total', 'Magento_Checkout/js/model/quote'], function (Total, quote) {
    'use strict';

    return Total.extend({
        getCurrencyCode: function () {
            var totals = quote.getTotals()();

            return (totals && totals.quote_currency_code) || '';
        }
    });
});
