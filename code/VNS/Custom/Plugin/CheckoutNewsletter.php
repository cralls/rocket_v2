<?php
/** RSS Rev1, 2026-12-13: explicit checkout opt-in through native newsletter confirmation. */
namespace VNS\Custom\Plugin;

use Magento\Framework\App\Config\ScopeConfigInterface;
use Magento\Framework\Event\Observer;
use Magento\Framework\Event\ObserverInterface;
use Magento\Newsletter\Model\Subscriber;
use Magento\Newsletter\Model\SubscriberFactory;
use Magento\Store\Model\ScopeInterface;
use Psr\Log\LoggerInterface;

class CheckoutNewsletter implements ObserverInterface
{
    private $subscribers;
    private $config;
    private $logger;
    private $quoteId = 0;
    private $optIn = false;

    public function __construct(SubscriberFactory $subscribers, ScopeConfigInterface $config, LoggerInterface $logger)
    {
        $this->subscribers = $subscribers;
        $this->config = $config;
        $this->logger = $logger;
    }

    public function afterGetConfig($subject, array $result): array
    {
        $result['rssNewsletterEnabled'] = $this->config->isSetFlag('newsletter/general/active', ScopeInterface::SCOPE_STORE)
            && (!empty($result['isCustomerLoggedIn'])
                || $this->config->isSetFlag('newsletter/subscription/allow_guest_subscribe', ScopeInterface::SCOPE_STORE));
        return $result;
    }

    public function beforeSavePaymentInformation($subject, $cartId, $paymentMethod, $billingAddress = null)
    {
        $data = (array) $paymentMethod->getAdditionalData();
        $this->quoteId = (int) $cartId;
        $this->optIn = in_array($data['rss_newsletter_opt_in'] ?? null, [true, 1, '1'], true);
        unset($data['rss_newsletter_opt_in']);
        $paymentMethod->setAdditionalData($data);
        return [$cartId, $paymentMethod, $billingAddress];
    }

    public function execute(Observer $observer)
    {
        $order = $observer->getEvent()->getOrder();
        $quote = $observer->getEvent()->getQuote();
        if (!$this->optIn || !$quote || !$order || (int) $quote->getId() !== $this->quoteId) {
            return;
        }
        $this->optIn = false;
        $storeId = (int) $order->getStoreId();
        if (!$this->config->isSetFlag('newsletter/general/active', ScopeInterface::SCOPE_STORE, $storeId)
            || ($order->getCustomerIsGuest()
                && !$this->config->isSetFlag('newsletter/subscription/allow_guest_subscribe', ScopeInterface::SCOPE_STORE, $storeId))
        ) {
            return;
        }

        try {
            $email = (string) $order->getCustomerEmail();
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                return;
            }
            $subscriber = $this->subscribers->create()->setStoreId($storeId)->loadByEmail($email);
            if ($subscriber->getId()
                && in_array((int) $subscriber->getSubscriberStatus(), [
                    Subscriber::STATUS_SUBSCRIBED, Subscriber::STATUS_NOT_ACTIVE, Subscriber::STATUS_UNCONFIRMED
                ], true)
            ) {
                return;
            }
            // Retains the store's native confirmation-email and double-opt-in settings.
            $subscriber->subscribe($email);
        } catch (\Exception $exception) {
            // A subscription failure must never interrupt an already-placed order.
            $this->logger->warning('RSS checkout newsletter subscription failed: ' . $exception->getMessage());
        }
    }
}
