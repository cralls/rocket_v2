<?php
/** RSS Rev2, 2026-11-28: omit empty lines from confirmation addresses. */

namespace VNS\Custom\ViewModel;

use Magento\Catalog\Helper\Image;
use Magento\Checkout\Model\Session;
use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\View\Element\Block\ArgumentInterface;
use Magento\Sales\Model\Order;
use Magento\Sales\Model\Order\Address;
use Magento\Sales\Model\Order\Address\Renderer;
use Magento\Sales\Model\Order\Item;

class CheckoutSuccess implements ArgumentInterface
{
    private $session;
    private $image;
    private $addressRenderer;

    public function __construct(Session $session, Image $image, Renderer $addressRenderer)
    {
        $this->session = $session;
        $this->image = $image;
        $this->addressRenderer = $addressRenderer;
    }

    public function getOrder(): ?Order
    {
        $order = $this->session->getLastRealOrder();

        return $order->getId() && (int) $order->getId() === (int) $this->session->getLastOrderId()
            ? $order
            : null;
    }

    public function formatAddress(Address $address): string
    {
        $formatted = (string) $this->addressRenderer->format($address, 'text');
        $lines = preg_split('/\\r\\n|\\r|\\n/', $formatted);
        $lines = array_filter(array_map('trim', $lines), static function ($line) {
            return $line !== '';
        });

        return implode("\n", $lines);
    }

    public function getPaymentLabel(Order $order): string
    {
        $payment = $order->getPayment();
        if (!$payment) {
            return '';
        }

        try {
            $title = (string) $payment->getMethodInstance()->getTitle();
        } catch (LocalizedException $exception) {
            $title = (string) __('Payment');
        }

        $lastFour = (string) $payment->getCcLast4();
        return preg_match('/^[0-9]{4}$/D', $lastFour)
            ? (string) __('%1 ending in %2', $title, $lastFour)
            : $title;
    }

    public function getThumbnail(Item $item): string
    {
        $product = $item->getProduct();

        return $product
            ? $this->image->init($product, 'cart_page_product_thumbnail')->getUrl()
            : $this->image->getDefaultPlaceholderUrl('thumbnail');
    }

    public function getOptions(Item $item): array
    {
        $options = $item->getProductOptions() ?: [];
        $labels = [];

        foreach (['attributes_info', 'options', 'additional_options'] as $group) {
            foreach ((array) ($options[$group] ?? []) as $option) {
                $value = $option['print_value'] ?? $option['value'] ?? null;
                if (is_scalar($value) && (string) $value !== '') {
                    $labels[] = strip_tags((string) $value);
                }
            }
        }

        return $labels;
    }
}
