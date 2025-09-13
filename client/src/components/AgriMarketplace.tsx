import { useState } from 'react';
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingCart, Search, Filter, Star, Percent, Truck, RefreshCw, Plus } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface Product {
  id: string;
  name: string;
  description: string;
  category: "seeds" | "fertilizer" | "pesticide" | "tools" | "equipment";
  originalPrice: number;
  discountedPrice?: number;
  discount: number;
  supplier: string;
  imageUrl?: string;
  inStock: boolean;
  isClimateResilient: boolean;
  forClimateRisk?: "drought" | "flood" | "heatwave" | "storm";
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

interface CartItem {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  addedAt: string;
  product?: Product;
}

interface AgriMarketplaceProps {
  onAddToCart?: (productId: string) => void;
  onCheckout?: () => void;
}

export default function AgriMarketplace({ onAddToCart, onCheckout }: AgriMarketplaceProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  const { toast } = useToast();
  const { user } = useAuth();

  // Fetch products
  const { 
    data: products = [], 
    isLoading: productsLoading, 
    refetch: refetchProducts 
  } = useQuery({
    queryKey: ["/api/marketplace/products", selectedCategory === 'all' ? '' : selectedCategory],
    select: (data: Product[]) => data || [],
  });

  // Fetch cart items
  const { data: cartItems = [], refetch: refetchCart } = useQuery({
    queryKey: ["/api/marketplace/cart"],
    select: (data: CartItem[]) => data || [],
  });

  // Fetch recommendations
  const { data: recommendations = [] } = useQuery({
    queryKey: ["/api/marketplace/recommendations"],
    select: (data: Product[]) => data || [],
  });

  // Fetch current offers
  const { data: offers = [] } = useQuery({
    queryKey: ["/api/marketplace/offers"],
    select: (data: any[]) => data || [],
  });

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: async (productId: string) => {
      const response = await apiRequest('POST', '/api/marketplace/cart', {
        productId,
        quantity: 1
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/marketplace/cart"] });
      toast({
        title: "Added to Cart",
        description: "Product has been added to your cart.",
      });
      onAddToCart && onAddToCart('');
    },
    onError: (error) => {
      console.error("Error adding to cart:", error);
      toast({
        title: "Error",
        description: "Failed to add product to cart. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Remove from cart mutation
  const removeFromCartMutation = useMutation({
    mutationFn: async (productId: string) => {
      const response = await apiRequest('DELETE', `/api/marketplace/cart/${productId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/marketplace/cart"] });
      toast({
        title: "Removed from Cart",
        description: "Product has been removed from your cart.",
      });
    },
    onError: (error) => {
      console.error("Error removing from cart:", error);
      toast({
        title: "Error",
        description: "Failed to remove product from cart.",
        variant: "destructive",
      });
    },
  });

  // Checkout mutation
  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const orderResponse = await apiRequest('POST', '/api/marketplace/orders', {
        items: cartItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        }))
      });
      
      const order = await orderResponse.json();
      
      // Simulate UPI payment
      const paymentResponse = await apiRequest('POST', '/api/marketplace/payment/simulate', {
        orderId: order.id,
        amount: order.totalAmount,
        paymentMethod: 'upi'
      });
      
      return { order, payment: await paymentResponse.json() };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["/api/marketplace/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/marketplace/orders"] });
      toast({
        title: "Order Placed Successfully!",
        description: `Order ${result.order.id} has been placed. Payment of ₹${result.order.totalAmount} processed via UPI.`,
      });
      onCheckout && onCheckout();
    },
    onError: (error) => {
      console.error("Error during checkout:", error);
      toast({
        title: "Checkout Failed",
        description: "Failed to complete your order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const isInCart = (productId: string) => {
    return cartItems.some(item => item.productId === productId);
  };

  const handleAddToCart = (productId: string) => {
    if (isInCart(productId)) {
      removeFromCartMutation.mutate(productId);
    } else {
      addToCartMutation.mutate(productId);
    }
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Please add some products to your cart before checkout.",
        variant: "destructive",
      });
      return;
    }
    checkoutMutation.mutate();
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'seeds': return '🌱';
      case 'fertilizer': return '🧪';
      case 'pesticide': return '🛡️';
      case 'tools': return '🔧';
      case 'equipment': return '⚙️';
      default: return '📦';
    }
  };

  const getDiscountedPrice = (product: Product) => {
    return product.discountedPrice || (product.originalPrice * (1 - product.discount / 100));
  };

  const getTotalCartValue = () => {
    return cartItems.reduce((total, item) => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        return total + (getDiscountedPrice(product) * item.quantity);
      }
      return total;
    }, 0);
  };

  if (productsLoading) {
    return (
      <div className="space-y-6" data-testid="marketplace-agri">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48 mt-2" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="marketplace-agri">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" data-testid="text-marketplace-title">Agri Marketplace</h2>
          <p className="text-muted-foreground">Discounted supplies for climate-resilient farming</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <ShoppingCart className="w-4 h-4 mr-2" />
            Cart ({cartItems.length})
          </Button>
          <Button 
            onClick={handleCheckout} 
            size="sm" 
            disabled={cartItems.length === 0 || checkoutMutation.isPending}
            data-testid="button-checkout"
          >
            {checkoutMutation.isPending ? 'Processing...' : `Checkout ₹${getTotalCartValue().toFixed(2)}`}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchProducts()}
            data-testid="button-refresh-products"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Special Offers */}
      {offers.length > 0 && (
        <Card className="border-green-200 bg-green-50" data-testid="card-offers">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <Percent className="w-5 h-5" />
              Special Offers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {offers.slice(0, 2).map((offer, index) => (
                <div key={index} className="p-3 bg-white rounded-md border border-green-200" data-testid={`offer-${index}`}>
                  <p className="font-medium">{offer.title}</p>
                  <p className="text-sm text-muted-foreground">{offer.description}</p>
                  <Badge variant="outline" className="mt-2 bg-green-100 text-green-800">
                    {offer.discount}% OFF
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Climate-Based Recommendations */}
      {recommendations.length > 0 && (
        <Card data-testid="card-recommendations">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              Recommended for Your Climate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendations.slice(0, 3).map((product) => (
                <div key={product.id} className="p-3 border rounded-md hover-elevate" data-testid={`recommendation-${product.id}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{getCategoryIcon(product.category)}</span>
                    <span className="font-medium text-sm">{product.name}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{product.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="text-sm">
                      <span className="font-bold text-green-600">₹{getDiscountedPrice(product).toFixed(2)}</span>
                      {product.discount > 0 && (
                        <span className="text-xs text-muted-foreground line-through ml-1">
                          ₹{product.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAddToCart(product.id)}
                      disabled={!product.inStock}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search and Filters */}
      <Card data-testid="card-search-filters">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-product-search"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-category">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="seeds">Seeds</SelectItem>
                <SelectItem value="fertilizer">Fertilizers</SelectItem>
                <SelectItem value="pesticide">Pesticides</SelectItem>
                <SelectItem value="tools">Tools</SelectItem>
                <SelectItem value="equipment">Equipment</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="p-12 text-center">
                <ShoppingCart className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">No products found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or category filter.
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <Card key={product.id} className="hover-elevate" data-testid={`card-product-${product.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{getCategoryIcon(product.category)}</span>
                      <Badge variant="outline" className="text-xs">
                        {product.category}
                      </Badge>
                    </div>
                    <h3 className="font-semibold">{product.name}</h3>
                    <p className="text-xs text-muted-foreground">{product.supplier}</p>
                  </div>
                  <div className="text-right">
                    {!product.inStock && (
                      <Badge variant="outline" className="bg-red-100 text-red-800 text-xs">
                        Out of Stock
                      </Badge>
                    )}
                    {product.isClimateResilient && (
                      <Badge variant="outline" className="bg-green-100 text-green-800 text-xs mt-1">
                        Climate Resilient
                      </Badge>
                    )}
                    {product.forClimateRisk && (
                      <Badge variant="outline" className="bg-orange-100 text-orange-800 text-xs mt-1">
                        For {product.forClimateRisk}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{product.description}</p>
                
                <div className="flex items-center gap-2">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i < Math.floor(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {product.rating} ({product.reviewCount} reviews)
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-lg font-bold text-green-600">
                        ₹{getDiscountedPrice(product).toFixed(2)}
                      </span>
                      {product.discount > 0 && (
                        <>
                          <span className="text-sm text-muted-foreground line-through ml-2">
                            ₹{product.originalPrice.toFixed(2)}
                          </span>
                          <Badge variant="outline" className="ml-2 bg-red-100 text-red-800">
                            {product.discount}% OFF
                          </Badge>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <Button
                    className="w-full"
                    onClick={() => handleAddToCart(product.id)}
                    disabled={!product.inStock || addToCartMutation.isPending || removeFromCartMutation.isPending}
                    variant={isInCart(product.id) ? "outline" : "default"}
                    data-testid={`button-cart-${product.id}`}
                  >
                    {isInCart(product.id) ? (
                      <>Remove from Cart</>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Add to Cart
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}