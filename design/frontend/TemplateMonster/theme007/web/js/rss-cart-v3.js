/* RSS Rev3, 2026-12-13: show options before price and retain Magento quantity/remove actions. */
define(['jquery', 'mage/translate'], function ($, $t) {
    'use strict';

    return function (config, form) {
        var $form = $(form);
        var $update = $form.find('button.action.update');
        var $table = $form.find('#shopping-cart-table');
        var movedAll = true;

        function stepperButton(delta, name) {
            return $('<button>', {
                type: 'button',
                'class': 'rss-cart-step',
                'data-qty-step': delta,
                'aria-label': name,
                text: delta > 0 ? '+' : '−'
            });
        }

        function syncDecrease($input) {
            var quantity = Number($input.val());
            var canRemove = $input.closest('tr').hasClass('rss-cart-removal-via-stepper');

            $input.siblings('[data-qty-step="-1"]')
                .prop('disabled', !Number.isFinite(quantity) || quantity <= 0 || (quantity <= 1 && !canRemove))
                .attr('aria-label', quantity <= 1 && canRemove ? $t('Remove item') : $t('Decrease quantity'));
        }

        $table.find('tr.item-info').each(function () {
            var $row = $(this);
            var $details = $row.find('.product-item-details').first();
            var $name = $details.find('.product-item-name').first();
            var $options = $details.find('.item-options').first();
            var $price = $row.children('td.col.price, td.col.msrp').first();
            var $qty = $row.find('[data-role="cart-item-qty"]').first();

            if ($name.length && $price.length) {
                $('<div>', {'class': 'rss-cart-unit-price'})
                    .append($price.contents()).insertAfter($options.length ? $options : $name);
                $price.addClass('rss-cart-price-moved');
            } else if ($price.length) {
                movedAll = false;
            }

            if (!$update.length || !$qty.length || $qty.prop('disabled') || $qty.prop('readOnly')) {
                return;
            }
            var $stepper = $('<div>', {'class': 'rss-cart-stepper'});
            $qty.before($stepper);
            $stepper.append(stepperButton(-1, $t('Decrease quantity')), $qty,
                stepperButton(1, $t('Increase quantity')));
            if ($row.find('.action-delete[data-post]').length) {
                $row.addClass('rss-cart-removal-via-stepper');
            }
            syncDecrease($qty);
        });

        if (movedAll) {
            $table.addClass('rss-cart-inline-prices');
        }
        if (!$update.length) {
            return;
        }
        $form.addClass('rss-cart-enhanced');
        $form.on('input change', '[data-role="cart-item-qty"]', function () {
            syncDecrease($(this));
            $form.addClass('rss-cart-qty-dirty');
        });
        $form.on('click', '[data-qty-step]', function () {
            var $input = $(this).siblings('[data-role="cart-item-qty"]');
            var quantity = Number($input.val());
            var delta = Number($(this).attr('data-qty-step'));
            var next = Math.max(1, quantity + delta);

            if (!Number.isFinite(quantity)) {
                return;
            }
            if (delta < 0 && quantity > 0 && quantity <= 1) {
                var removeAction = $input.closest('tr').find('.action-delete[data-post]')[0];

                if (removeAction) {
                    removeAction.click();
                }
                return;
            }
            if (next === quantity) {
                return;
            }
            $input.val(next).trigger('change');
            $update[0].click();
        });
    };
});
