<?php
/** RSS Rev1, 2026-12-13: preserve checkout image metadata while using remote originals. */
namespace VNS\Custom\Plugin;

use Magento\Catalog\Model\Product\Configuration\Item\ItemResolverInterface;

class CheckoutItemMedia
{
    private $itemResolver;
    private $mediaUrls;

    public function __construct(ItemResolverInterface $itemResolver, DevProductMediaUrl $mediaUrls)
    {
        $this->itemResolver = $itemResolver;
        $this->mediaUrls = $mediaUrls;
    }

    public function afterGetItemData($subject, array $result, $item): array
    {
        if (!isset($result['product_image']) || !is_array($result['product_image'])) {
            return $result;
        }

        $product = $this->itemResolver->getFinalProduct($item);
        foreach (['thumbnail', 'small_image', 'image'] as $role) {
            $url = $this->mediaUrls->getExternalImageUrl((string) $product->getData($role), $product);
            if ($url !== null) {
                $result['product_image']['src'] = $url;
                break;
            }
        }

        return $result;
    }
}
