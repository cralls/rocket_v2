<?php
/** RSS Rev2, 2026-12-13: streamline delivery fields without changing Phone validation. */

namespace VNS\Custom\Plugin;

use Magento\Checkout\Block\Checkout\LayoutProcessor;

class CheckoutFieldLabels
{
    public function afterProcess(LayoutProcessor $subject, array $layout): array
    {
        $checkout = $layout['components']['checkout'] ?? [];
        if (($checkout['config']['template'] ?? '') !== 'Magento_Checkout/rss/rss-onepage') {
            return $layout;
        }

        if (!isset($checkout['children']['steps']['children'])) {
            return $layout;
        }

        $steps =& $layout['components']['checkout']['children']['steps']['children'];
        if (isset($steps['shipping-step']['children']['shippingAddress']['children']['shipping-address-fieldset']['children'])) {
            $this->applyLabels(
                $steps['shipping-step']['children']['shippingAddress']['children']['shipping-address-fieldset']['children']
            );
        }

        if (isset($steps['billing-step']['children']['payment']['children'])) {
            $this->updateBillingForms($steps['billing-step']['children']['payment']['children']);
        }

        return $layout;
    }

    private function updateBillingForms(array &$components): void
    {
        foreach ($components as &$component) {
            if (!isset($component['children'])) {
                continue;
            }
            if (isset($component['children']['form-fields']['children'])
                && ($component['component'] ?? '') === 'Magento_Checkout/js/view/billing-address'
            ) {
                $this->applyLabels($component['children']['form-fields']['children']);
                continue;
            }
            $this->updateBillingForms($component['children']);
        }
    }

    private function hideExtraFields(array &$fields): void
    {
        foreach ($fields as $key => &$field) {
            $label = strtolower(trim(strip_tags((string) ($field['label'] ?? ''))));
            if (in_array($key, ['company', 'fax', 'shipping_email'], true) || $label === 'shipping email') {
                $field['visible'] = false;
                $field['required'] = false;
                unset($field['validation']['required-entry']);
            }
            if (isset($field['children'])) {
                $this->hideExtraFields($field['children']);
            }
        }
    }

    private function applyLabels(array &$fields): void
    {
        $this->hideExtraFields($fields);
        $titles = [
            'country_id' => [__('Country/Region'), 0],
            'firstname' => [__('First name'), 10],
            'lastname' => [__('Last name'), 20],
            'company' => [__('Company'), 25],
            'street' => [__('Address'), 30],
            'city' => [__('City'), 40],
            'region' => [__('State'), 50],
            'region_id' => [__('State'), 50],
            'postcode' => [__('ZIP code'), 60],
            'telephone' => [
                empty($fields['telephone']['validation']['required-entry']) ? __('Phone (optional)') : __('Phone'),
                70
            ],
            'fax' => [__('Fax'), 80]
        ];

        foreach ($titles as $key => [$title, $order]) {
            if (isset($fields[$key])) {
                $fields[$key]['label'] = (string) $title;
                $fields[$key]['sortOrder'] = $order;
            }
        }

        if (isset($fields['region_id'])) {
            $fields['region_id']['caption'] = (string) __('Select a state');
        }
        if (isset($fields['street']['children'][0])) {
            $fields['street']['children'][0]['label'] = (string) __('Address');
        }
        if (isset($fields['street']['children'][1])) {
            $fields['street']['children'][1]['label'] = (string) __('Apartment, suite, etc. (optional)');
        }
    }
}
