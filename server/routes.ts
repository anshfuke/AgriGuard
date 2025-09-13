import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertClimateDataSchema,
  insertClimateRiskSchema,
  insertMentalHealthChatSchema,
  insertCommunityPostSchema,
  insertCommunityReplySchema,
  insertProductSchema,
  insertCartItemSchema,
  insertOrderSchema,
  insertCrisisLogSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication middleware
  await setupAuth(app);

  // Parse JSON requests
  app.use('/api', (req, res, next) => {
    if (req.headers['content-type']?.includes('application/json') || req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
      req.setEncoding('utf8');
    }
    next();
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Climate data routes
  app.get('/api/climate/data/:location', async (req, res) => {
    try {
      const { location } = req.params;
      const data = await storage.getLatestClimateData(location);
      res.json(data);
    } catch (error) {
      console.error("Error fetching climate data:", error);
      res.status(500).json({ message: "Failed to fetch climate data" });
    }
  });

  // Update weather and risk data for a location
  app.post('/api/climate/update/:location', isAuthenticated, async (req: any, res) => {
    try {
      const { location } = req.params;
      const userId = req.user.claims.sub;
      
      const { weatherService } = await import('./services/weatherService');
      const result = await weatherService.updateLocationWeatherRisks(location, userId);
      
      res.json({
        success: true,
        location,
        weather: result.weather,
        risksIdentified: result.risks.length,
        risks: result.risks,
        recommendations: weatherService.getWeatherRecommendations(result.weather)
      });
    } catch (error) {
      console.error("Error updating weather/risks:", error);
      res.status(500).json({ message: "Failed to update weather data" });
    }
  });

  // Get current weather with recommendations
  app.get('/api/climate/current/:location', async (req, res) => {
    try {
      const { location } = req.params;
      
      const { weatherService } = await import('./services/weatherService');
      const result = await weatherService.updateLocationWeatherRisks(location);
      
      res.json({
        location,
        weather: {
          temperature: result.weather.temperature,
          humidity: result.weather.humidity,
          rainfall: result.weather.rainfall,
          windSpeed: result.weather.windSpeed,
          condition: result.weather.condition,
          forecast: result.weather.forecast
        },
        recommendations: weatherService.getWeatherRecommendations(result.weather),
        lastUpdated: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error fetching current weather:", error);
      res.status(500).json({ message: "Failed to fetch weather data" });
    }
  });

  app.post('/api/climate/data', isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertClimateDataSchema.parse(req.body);
      const data = await storage.insertClimateData(validatedData);
      res.json(data);
    } catch (error) {
      console.error("Error inserting climate data:", error);
      res.status(500).json({ message: "Failed to insert climate data" });
    }
  });

  app.get('/api/climate/risks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const risks = await storage.getClimateRisksForUser(userId);
      res.json(risks);
    } catch (error) {
      console.error("Error fetching climate risks:", error);
      res.status(500).json({ message: "Failed to fetch climate risks" });
    }
  });

  app.post('/api/climate/risks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedRisk = insertClimateRiskSchema.parse({
        ...req.body,
        userId,
      });
      const risk = await storage.insertClimateRisk(validatedRisk);
      res.json(risk);
    } catch (error) {
      console.error("Error inserting climate risk:", error);
      res.status(500).json({ message: "Failed to insert climate risk" });
    }
  });

  // Mental health chat routes
  app.get('/api/mental-health/chat', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessionId = req.query.sessionId as string;
      const chats = await storage.getChatHistory(userId, sessionId);
      res.json(chats);
    } catch (error) {
      console.error("Error fetching chat history:", error);
      res.status(500).json({ message: "Failed to fetch chat history" });
    }
  });

  app.post('/api/mental-health/chat', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { message, sessionId, language = 'en' } = req.body;
      
      if (!message || !sessionId) {
        return res.status(400).json({ message: "Message and sessionId are required" });
      }

      // Get user context for personalized responses
      const user = await storage.getUser(userId);
      const userContext = {
        location: user?.location,
        farmSize: user?.farmSize ? parseFloat(user.farmSize) : undefined,
        crops: user?.primaryCrops
      };

      const { mentalHealthService } = await import('./services/mentalHealthService');
      const result = await mentalHealthService.processChat(
        userId,
        sessionId,
        message,
        language,
        userContext
      );
      
      res.json({
        success: true,
        userMessage: result.userChat,
        aiResponse: result.aiChat,
        isEmergency: result.isEmergency,
        suggestedActions: result.suggestedActions,
        sessionId
      });
    } catch (error) {
      console.error("Error processing chat message:", error);
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  // Get mental health resources
  app.get('/api/mental-health/resources', async (req, res) => {
    try {
      const language = (req.query.language as string) || 'en';
      
      const { mentalHealthService } = await import('./services/mentalHealthService');
      const resources = mentalHealthService.getMentalHealthResources(language);
      
      res.json(resources);
    } catch (error) {
      console.error("Error fetching mental health resources:", error);
      res.status(500).json({ message: "Failed to fetch mental health resources" });
    }
  });

  // Get daily wellness tip
  app.get('/api/mental-health/wellness-tip', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const language = (req.query.language as string) || 'en';
      
      // Get user context
      const user = await storage.getUser(userId);
      const userContext = {
        location: user?.location,
        farmSize: user?.farmSize,
        crops: user?.primaryCrops
      };

      const { mentalHealthService } = await import('./services/mentalHealthService');
      const tip = await mentalHealthService.generateWellnessTip(language, userContext);
      
      res.json({
        tip,
        language,
        date: new Date().toISOString().split('T')[0]
      });
    } catch (error) {
      console.error("Error generating wellness tip:", error);
      res.status(500).json({ message: "Failed to generate wellness tip" });
    }
  });

  // Community support routes
  app.get('/api/community/posts', async (req, res) => {
    try {
      const { category, limit = 20, offset = 0, sortBy = 'recent' } = req.query;
      const posts = await storage.getCommunityPosts(
        category as string,
        parseInt(limit as string),
        parseInt(offset as string),
        sortBy as string
      );
      res.json(posts);
    } catch (error) {
      console.error("Error fetching community posts:", error);
      res.status(500).json({ message: "Failed to fetch community posts" });
    }
  });

  app.get('/api/community/posts/:postId', async (req, res) => {
    try {
      const { postId } = req.params;
      const post = await storage.getCommunityPost(postId);
      
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      res.json(post);
    } catch (error) {
      console.error("Error fetching community post:", error);
      res.status(500).json({ message: "Failed to fetch community post" });
    }
  });

  // Get community categories and stats
  app.get('/api/community/categories', async (req, res) => {
    try {
      const categories = [
        { 
          id: 'mental-health', 
          name: 'Mental Health Support', 
          name_hi: 'मानसिक स्वास्थ्य सहायता',
          description: 'Share your feelings and get support from others',
          description_hi: 'अपनी भावनाओं को साझा करें और दूसरों से सहायता प्राप्त करें',
          icon: '🧠',
          color: 'green'
        },
        { 
          id: 'climate-adaptation', 
          name: 'Climate Adaptation', 
          name_hi: 'जलवायु अनुकूलन',
          description: 'Discuss climate challenges and solutions',
          description_hi: 'जलवायु चुनौतियों और समाधानों पर चर्चा करें',
          icon: '🌦️',
          color: 'blue'
        },
        { 
          id: 'crop-advice', 
          name: 'Crop Advice', 
          name_hi: 'फसल सलाह',
          description: 'Get help with farming techniques and crop issues',
          description_hi: 'कृषि तकनीकों और फसल की समस्याओं में सहायता प्राप्त करें',
          icon: '🌾',
          color: 'yellow'
        },
        { 
          id: 'financial-support', 
          name: 'Financial Support', 
          name_hi: 'वित्तीय सहायता',
          description: 'Discuss loans, subsidies, and financial planning',
          description_hi: 'ऋण, सब्सिडी और वित्तीय योजना पर चर्चा करें',
          icon: '💰',
          color: 'orange'
        },
        { 
          id: 'success-stories', 
          name: 'Success Stories', 
          name_hi: 'सफलता की कहानियां',
          description: 'Share and celebrate farming successes',
          description_hi: 'कृषि सफलताओं को साझा करें और मनाएं',
          icon: '🏆',
          color: 'purple'
        }
      ];
      
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post('/api/community/posts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedPost = insertCommunityPostSchema.parse({
        ...req.body,
        userId,
      });
      
      const post = await storage.insertCommunityPost(validatedPost);
      
      // Check for urgent mental health posts
      if (post.category === 'mental-health' && post.isUrgent) {
        await storage.logCrisisEvent({
          userId,
          triggerType: 'community_post',
          severity: 'medium',
          description: 'Urgent mental health post flagged',
          actionTaken: 'Community post monitored',
          resolved: false,
        });
      }
      
      res.json(post);
    } catch (error) {
      console.error("Error creating community post:", error);
      res.status(500).json({ message: "Failed to create community post" });
    }
  });

  app.get('/api/community/posts/:postId/replies', async (req, res) => {
    try {
      const { postId } = req.params;
      const replies = await storage.getCommunityReplies(postId);
      res.json(replies);
    } catch (error) {
      console.error("Error fetching replies:", error);
      res.status(500).json({ message: "Failed to fetch replies" });
    }
  });

  app.post('/api/community/posts/:postId/replies', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { postId } = req.params;
      const validatedReply = insertCommunityReplySchema.parse({
        ...req.body,
        userId,
        postId,
      });
      
      const reply = await storage.insertCommunityReply(validatedReply);
      res.json(reply);
    } catch (error) {
      console.error("Error creating reply:", error);
      res.status(500).json({ message: "Failed to create reply" });
    }
  });

  app.post('/api/community/posts/:postId/like', isAuthenticated, async (req, res) => {
    try {
      const { postId } = req.params;
      await storage.updatePostLikes(postId, 1);
      res.json({ success: true });
    } catch (error) {
      console.error("Error liking post:", error);
      res.status(500).json({ message: "Failed to like post" });
    }
  });

  // Marketplace routes
  app.get('/api/marketplace/products', async (req, res) => {
    try {
      const category = req.query.category as string;
      const products = await storage.getProducts(category);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/marketplace/products/:productId', async (req, res) => {
    try {
      const { productId } = req.params;
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post('/api/marketplace/products', isAuthenticated, async (req, res) => {
    try {
      const validatedProduct = insertProductSchema.parse(req.body);
      const product = await storage.insertProduct(validatedProduct);
      res.json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  // Cart routes
  app.get('/api/marketplace/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cartItems = await storage.getUserCart(userId);
      res.json(cartItems);
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post('/api/marketplace/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedItem = insertCartItemSchema.parse({
        ...req.body,
        userId,
      });
      const item = await storage.addToCart(validatedItem);
      res.json(item);
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(500).json({ message: "Failed to add to cart" });
    }
  });

  app.delete('/api/marketplace/cart/:productId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { productId } = req.params;
      await storage.removeFromCart(userId, productId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(500).json({ message: "Failed to remove from cart" });
    }
  });

  // Order routes
  app.get('/api/marketplace/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const orders = await storage.getUserOrders(userId);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post('/api/marketplace/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { paymentMethod, shippingAddress, items } = req.body;
      
      // Calculate total amount from cart items
      let totalAmount = 0;
      for (const item of items) {
        const product = await storage.getProduct(item.productId);
        if (product) {
          totalAmount += parseFloat(product.price) * item.quantity;
        }
      }

      const validatedOrder = insertOrderSchema.parse({
        userId,
        totalAmount: totalAmount.toString(),
        status: 'pending',
        paymentMethod: paymentMethod || 'UPI',
        shippingAddress,
      });
      
      const order = await storage.createOrder(validatedOrder);
      
      // Clear user's cart after successful order
      await storage.clearUserCart(userId);
      
      res.json({
        ...order,
        items,
        paymentStatus: 'pending',
        estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      });
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Simulate UPI payment
  app.post('/api/marketplace/payment/simulate', isAuthenticated, async (req: any, res) => {
    try {
      const { orderId, upiId, amount } = req.body;
      
      if (!orderId || !upiId || !amount) {
        return res.status(400).json({ message: "Missing required payment details" });
      }

      // Simulate payment processing (in real app, this would integrate with actual payment gateway)
      const isPaymentSuccessful = Math.random() > 0.1; // 90% success rate for demo
      
      if (isPaymentSuccessful) {
        // Update order status
        await storage.updateOrderStatus(orderId, 'confirmed');
        
        res.json({
          success: true,
          transactionId: `TXN${Date.now()}${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
          status: 'completed',
          amount,
          paymentMethod: 'UPI',
          upiId,
          timestamp: new Date().toISOString(),
          message: 'Payment successful! Your order has been confirmed.'
        });
      } else {
        res.json({
          success: false,
          status: 'failed',
          message: 'Payment failed. Please try again with a different UPI ID or payment method.',
          errorCode: 'PAYMENT_DECLINED'
        });
      }
    } catch (error) {
      console.error("Error processing payment:", error);
      res.status(500).json({ message: "Payment processing failed" });
    }
  });

  // Get product recommendations based on climate data and user location
  app.get('/api/marketplace/recommendations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get climate-resilient products based on user location
      const products = await storage.getProducts(); // Get all products
      
      // Filter and sort products based on climate relevance
      const recommendations = products
        .filter(product => 
          product.category === 'seeds' || 
          product.category === 'fertilizers' || 
          product.category === 'equipment'
        )
        .map(product => ({
          ...product,
          relevanceScore: Math.random(), // In real app, calculate based on climate data
          climateResilience: Math.random() > 0.5 ? 'high' : 'medium',
          seasonalRelevance: Math.random() > 0.3 ? 'high' : 'medium'
        }))
        .sort((a, b) => b.relevanceScore - a.relevanceScore)
        .slice(0, 6);

      res.json({
        recommendations,
        userLocation: user.location,
        criteria: {
          climateResilience: 'Products suitable for climate adaptation',
          seasonalRelevance: 'Products relevant for current season',
          priceRange: 'Budget-friendly options for farmers'
        }
      });
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  // Get special offers and discounts
  app.get('/api/marketplace/offers', async (req, res) => {
    try {
      const offers = [
        {
          id: '1',
          title: 'Climate Resilient Seeds',
          title_hi: 'जलवायु प्रतिरोधी बीज',
          description: '30% off on drought-resistant crop varieties',
          description_hi: 'सूखा प्रतिरोधी फसल किस्मों पर 30% छूट',
          discount: 30,
          validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          category: 'seeds',
          backgroundColor: 'bg-green-50',
          textColor: 'text-green-800'
        },
        {
          id: '2',
          title: 'Organic Fertilizers',
          title_hi: 'जैविक उर्वरक',
          description: 'Buy 2 get 1 free on organic fertilizer packages',
          description_hi: 'जैविक उर्वरक पैकेज पर 2 खरीदें 1 मुफ्त पाएं',
          discount: 25,
          validUntil: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
          category: 'fertilizers',
          backgroundColor: 'bg-blue-50',
          textColor: 'text-blue-800'
        },
        {
          id: '3',
          title: 'Weather Monitoring Kit',
          title_hi: 'मौसम निगरानी किट',
          description: 'Free installation with purchase of weather monitoring equipment',
          description_hi: 'मौसम निगरानी उपकरण की खरीद के साथ मुफ्त स्थापना',
          discount: 15,
          validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          category: 'equipment',
          backgroundColor: 'bg-yellow-50',
          textColor: 'text-yellow-800'
        }
      ];

      res.json(offers);
    } catch (error) {
      console.error("Error fetching offers:", error);
      res.status(500).json({ message: "Failed to fetch offers" });
    }
  });

  // Crisis intervention routes
  app.post('/api/crisis/log', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedCrisis = insertCrisisLogSchema.parse({
        ...req.body,
        userId,
      });
      
      const crisis = await storage.logCrisisEvent(validatedCrisis);
      
      // TODO: Add real crisis intervention logic - notify counselors, etc.
      console.log('CRISIS EVENT LOGGED:', crisis);
      
      res.json(crisis);
    } catch (error) {
      console.error("Error logging crisis:", error);
      res.status(500).json({ message: "Failed to log crisis event" });
    }
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'healthy', 
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
