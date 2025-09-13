import AgriMarketplace from '../AgriMarketplace';

export default function AgriMarketplaceExample() {
  const handleAddToCart = (productId: string) => {
    console.log('Added to cart:', productId);
  };

  const handleCheckout = () => {
    console.log('Initiating UPI checkout...');
    alert('Redirecting to UPI payment gateway...');
  };

  return <AgriMarketplace onAddToCart={handleAddToCart} onCheckout={handleCheckout} />;
}