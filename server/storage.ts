import {
  users,
  climateData,
  climateRisks,
  mentalHealthChats,
  communityPosts,
  communityReplies,
  products,
  cartItems,
  orders,
  crisisLogs,
  type User,
  type UpsertUser,
  type ClimateData,
  type InsertClimateData,
  type ClimateRisk,
  type InsertClimateRisk,
  type MentalHealthChat,
  type InsertMentalHealthChat,
  type CommunityPost,
  type InsertCommunityPost,
  type CommunityReply,
  type InsertCommunityReply,
  type Product,
  type InsertProduct,
  type CartItem,
  type InsertCartItem,
  type Order,
  type InsertOrder,
  type CrisisLog,
  type InsertCrisisLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Climate data operations
  getLatestClimateData(location: string): Promise<ClimateData | undefined>;
  insertClimateData(data: InsertClimateData): Promise<ClimateData>;
  getClimateRisksForUser(userId: string): Promise<ClimateRisk[]>;
  insertClimateRisk(risk: InsertClimateRisk): Promise<ClimateRisk>;

  // Mental health operations
  getChatHistory(userId: string, sessionId?: string): Promise<MentalHealthChat[]>;
  insertChatMessage(chat: InsertMentalHealthChat): Promise<MentalHealthChat>;
  logCrisisEvent(crisis: InsertCrisisLog): Promise<CrisisLog>;

  // Community operations
  getCommunityPosts(category?: string): Promise<CommunityPost[]>;
  insertCommunityPost(post: InsertCommunityPost): Promise<CommunityPost>;
  getCommunityReplies(postId: string): Promise<CommunityReply[]>;
  insertCommunityReply(reply: InsertCommunityReply): Promise<CommunityReply>;
  updatePostLikes(postId: string, increment: number): Promise<void>;

  // Marketplace operations
  getProducts(category?: string): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  insertProduct(product: InsertProduct): Promise<Product>;
  getUserCart(userId: string): Promise<CartItem[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  removeFromCart(userId: string, productId: string): Promise<void>;
  createOrder(order: InsertOrder): Promise<Order>;
  getUserOrders(userId: string): Promise<Order[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations - mandatory for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Climate data operations
  async getLatestClimateData(location: string): Promise<ClimateData | undefined> {
    const [data] = await db
      .select()
      .from(climateData)
      .where(eq(climateData.location, location))
      .orderBy(desc(climateData.recordedAt))
      .limit(1);
    return data;
  }

  async insertClimateData(data: InsertClimateData): Promise<ClimateData> {
    const [result] = await db.insert(climateData).values(data).returning();
    return result;
  }

  async getClimateRisksForUser(userId: string): Promise<ClimateRisk[]> {
    return await db
      .select()
      .from(climateRisks)
      .where(eq(climateRisks.userId, userId))
      .orderBy(desc(climateRisks.probability));
  }

  async insertClimateRisk(risk: InsertClimateRisk): Promise<ClimateRisk> {
    const [result] = await db.insert(climateRisks).values(risk).returning();
    return result;
  }

  // Mental health operations
  async getChatHistory(userId: string, sessionId?: string): Promise<MentalHealthChat[]> {
    if (sessionId) {
      return await db
        .select()
        .from(mentalHealthChats)
        .where(
          and(
            eq(mentalHealthChats.userId, userId),
            eq(mentalHealthChats.sessionId, sessionId)
          )
        )
        .orderBy(desc(mentalHealthChats.createdAt))
        .limit(50);
    } else {
      return await db
        .select()
        .from(mentalHealthChats)
        .where(eq(mentalHealthChats.userId, userId))
        .orderBy(desc(mentalHealthChats.createdAt))
        .limit(50);
    }
  }

  async insertChatMessage(chat: InsertMentalHealthChat): Promise<MentalHealthChat> {
    const [result] = await db.insert(mentalHealthChats).values(chat).returning();
    return result;
  }

  async logCrisisEvent(crisis: InsertCrisisLog): Promise<CrisisLog> {
    const [result] = await db.insert(crisisLogs).values(crisis).returning();
    return result;
  }

  // Community operations
  async getCommunityPosts(category?: string): Promise<CommunityPost[]> {
    if (category && category !== 'all') {
      return await db
        .select()
        .from(communityPosts)
        .where(eq(communityPosts.category, category))
        .orderBy(desc(communityPosts.createdAt))
        .limit(50);
    } else {
      return await db
        .select()
        .from(communityPosts)
        .orderBy(desc(communityPosts.createdAt))
        .limit(50);
    }
  }

  async insertCommunityPost(post: InsertCommunityPost): Promise<CommunityPost> {
    const [result] = await db.insert(communityPosts).values(post).returning();
    return result;
  }

  async getCommunityReplies(postId: string): Promise<CommunityReply[]> {
    return await db
      .select()
      .from(communityReplies)
      .where(eq(communityReplies.postId, postId))
      .orderBy(desc(communityReplies.createdAt));
  }

  async insertCommunityReply(reply: InsertCommunityReply): Promise<CommunityReply> {
    const [result] = await db.insert(communityReplies).values(reply).returning();
    
    // Update post reply count
    await db
      .update(communityPosts)
      .set({
        replies: sql`${communityPosts.replies} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(communityPosts.id, reply.postId!));
    
    return result;
  }

  async updatePostLikes(postId: string, increment: number): Promise<void> {
    await db
      .update(communityPosts)
      .set({
        likes: sql`${communityPosts.likes} + ${increment}`,
        updatedAt: new Date(),
      })
      .where(eq(communityPosts.id, postId));
  }

  // Marketplace operations
  async getProducts(category?: string): Promise<Product[]> {
    if (category && category !== 'all') {
      return await db
        .select()
        .from(products)
        .where(
          and(
            eq(products.inStock, true),
            eq(products.category, category)
          )
        )
        .orderBy(desc(products.createdAt));
    } else {
      return await db
        .select()
        .from(products)
        .where(eq(products.inStock, true))
        .orderBy(desc(products.createdAt));
    }
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async insertProduct(product: InsertProduct): Promise<Product> {
    const [result] = await db.insert(products).values(product).returning();
    return result;
  }

  async getUserCart(userId: string): Promise<CartItem[]> {
    return await db
      .select()
      .from(cartItems)
      .where(eq(cartItems.userId, userId))
      .orderBy(desc(cartItems.addedAt));
  }

  async addToCart(item: InsertCartItem): Promise<CartItem> {
    // Check if item already exists in cart
    const [existing] = await db
      .select()
      .from(cartItems)
      .where(
        and(
          eq(cartItems.userId, item.userId!),
          eq(cartItems.productId, item.productId!)
        )
      );

    if (existing) {
      // Update quantity if item exists
      const [result] = await db
        .update(cartItems)
        .set({
          quantity: sql`${cartItems.quantity} + ${item.quantity || 1}`,
        })
        .where(eq(cartItems.id, existing.id))
        .returning();
      return result;
    } else {
      // Insert new item
      const [result] = await db.insert(cartItems).values(item).returning();
      return result;
    }
  }

  async removeFromCart(userId: string, productId: string): Promise<void> {
    await db
      .delete(cartItems)
      .where(
        and(
          eq(cartItems.userId, userId),
          eq(cartItems.productId, productId)
        )
      );
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [result] = await db.insert(orders).values(order).returning();
    
    // Clear user cart after successful order
    if (order.userId) {
      await db.delete(cartItems).where(eq(cartItems.userId, order.userId));
    }
    
    return result;
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));
  }
}

export const storage = new DatabaseStorage();