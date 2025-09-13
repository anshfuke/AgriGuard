import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShoppingCart, Search, Filter, Star, Percent, Truck } from "lucide-react";

interface Product {
  id: string;
  name: string;
  category: "seeds" | "fertilizer" | "pesticide" | "tools" | "equipment";
  originalPrice: number;
  discountedPrice: number;
  discount: number;
  rating: number;
  inStock: boolean;
  supplier: string;
  description: string;
  forClimateRisk?: string;
}

interface AgriMarketplaceProps {
  onAddToCart: (productId: string) => void;
  onCheckout: () => void;
}

export default function AgriMarketplace({ onAddToCart, onCheckout }: AgriMarketplaceProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [cartItems, setCartItems] = useState<string[]>([]);

  // TODO: Remove mock data - replace with real product data
  const mockProducts: Product[] = [
    {
      id: '1',
      name: 'Drought-Resistant Wheat Seeds',
      category: 'seeds',
      originalPrice: 2500,
      discountedPrice: 1875,
      discount: 25,
      rating: 4.5,
      inStock: true,
      supplier: 'Maharashtra Seeds Corp',
      description: 'High-yield drought-resistant wheat variety suitable for water-scarce conditions',
      forClimateRisk: 'drought'
    },
    {
      id: '2',
      name: 'Organic NPK Fertilizer',
      category: 'fertilizer',
      originalPrice: 1800,
      discountedPrice: 1440,
      discount: 20,
      rating: 4.2,
      inStock: true,
      supplier: 'BioFarm Solutions',
      description: 'Complete nutrition for better crop yield and soil health'
    },
    {
      id: '3',
      name: 'Weather-Resistant Crop Cover',
      category: 'equipment',
      originalPrice: 5000,
      discountedPrice: 3750,
      discount: 25,
      rating: 4.7,
      inStock: true,
      supplier: 'AgroProtect Ltd',
      description: 'Protective covering for crops during extreme weather events',
      forClimateRisk: 'storm'
    },
    {
      id: '4',
      name: 'Bio-Pesticide (Neem-based)',
      category: 'pesticide',
      originalPrice: 1200,
      discountedPrice: 960,
      discount: 20,
      rating: 4.3,
      inStock: false,
      supplier: 'EcoCrop Solutions',
      description: 'Natural pest control solution safe for environment'
    }
  ];

  const filteredProducts = mockProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleAddToCart = (productId: string) => {
    if (!cartItems.includes(productId)) {
      setCartItems([...cartItems, productId]);
      onAddToCart(productId);
    }
  };

  const getCategoryIcon = (category: string) => {
    // Return appropriate icons based on category
    return "🌾"; // Default icon
  };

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
          <Button onClick={onCheckout} size="sm" data-testid="button-checkout">
            Checkout with UPI
          </Button>
        </div>
      </div>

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
        {filteredProducts.map((product) => (
          <Card key={product.id} className="hover-elevate" data-testid={`card-product-${product.id}`}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg" data-testid={`text-product-name-${product.id}`}>
                    {product.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">{product.supplier}</p>
                </div>
                {product.forClimateRisk && (
                  <Badge variant="outline" className="bg-green-100 text-green-800">
                    Climate Solution
                  </Badge>
                )}
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{product.description}</p>
              
              <div className="flex items-center gap-2">
                <div className="flex items-center">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm ml-1" data-testid={`text-rating-${product.id}`}>
                    {product.rating}
                  </span>
                </div>
                <div className="flex items-center text-green-600">
                  <Percent className="w-4 h-4" />
                  <span className="text-sm font-medium">{product.discount}% OFF</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-lg font-bold" data-testid={`text-price-${product.id}`}>
                      ₹{product.discountedPrice.toLocaleString()}
                    </span>
                    <span className="text-sm text-muted-foreground line-through ml-2">
                      ₹{product.originalPrice.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Truck className="w-4 h-4 mr-1" />
                    Free delivery
                  </div>
                </div>

                <Button
                  onClick={() => handleAddToCart(product.id)}
                  disabled={!product.inStock || cartItems.includes(product.id)}
                  className="w-full"
                  data-testid={`button-add-cart-${product.id}`}
                >
                  {!product.inStock ? 'Out of Stock' : 
                   cartItems.includes(product.id) ? 'Added to Cart' : 'Add to Cart'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <Card data-testid="card-no-products">
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No products found matching your criteria.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}