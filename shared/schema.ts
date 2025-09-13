import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, boolean, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  location: varchar("location"), // Farmer's location (district, state)
  farmSize: decimal("farm_size", { precision: 10, scale: 2 }), // in acres
  primaryCrops: text("primary_crops").array(), // JSON array of crops
  phoneNumber: varchar("phone_number"),
  preferredLanguage: varchar("preferred_language").default("en"), // en, hi, etc.
  mentalHealthScore: integer("mental_health_score").default(50), // 1-100 scale
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Climate data and weather information
export const climateData = pgTable("climate_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  location: varchar("location").notNull(), // district/area
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  temperature: decimal("temperature", { precision: 5, scale: 2 }),
  humidity: decimal("humidity", { precision: 5, scale: 2 }),
  rainfall: decimal("rainfall", { precision: 8, scale: 2 }),
  windSpeed: decimal("wind_speed", { precision: 6, scale: 2 }),
  pressure: decimal("pressure", { precision: 7, scale: 2 }),
  weatherCondition: varchar("weather_condition"), // sunny, cloudy, rainy, stormy
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// Climate risk assessments
export const climateRisks = pgTable("climate_risks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  location: varchar("location").notNull(),
  riskType: varchar("risk_type").notNull(), // drought, flood, heatwave, storm
  severity: varchar("severity").notNull(), // low, medium, high, critical
  probability: integer("probability").notNull(), // 0-100 percentage
  description: text("description"),
  actionRequired: boolean("action_required").default(false),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Mental health chat conversations
export const mentalHealthChats = pgTable("mental_health_chats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  sessionId: varchar("session_id"), // to group messages in same conversation
  message: text("message").notNull(),
  isFromUser: boolean("is_from_user").default(true),
  language: varchar("language").default("en"),
  sentiment: varchar("sentiment"), // positive, negative, neutral, crisis
  isEmergency: boolean("is_emergency").default(false),
  aiResponse: text("ai_response"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Community support posts
export const communityPosts = pgTable("community_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  content: text("content").notNull(),
  isAnonymous: boolean("is_anonymous").default(false),
  category: varchar("category").notNull(), // general, mental-health, farming-tips, climate-concern
  isUrgent: boolean("is_urgent").default(false),
  tags: text("tags").array(), // array of relevant tags
  likes: integer("likes").default(0),
  replies: integer("replies").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Community post replies/comments
export const communityReplies = pgTable("community_replies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").references(() => communityPosts.id),
  userId: varchar("user_id").references(() => users.id),
  content: text("content").notNull(),
  isAnonymous: boolean("is_anonymous").default(false),
  isCounselorResponse: boolean("is_counselor_response").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Agricultural marketplace products
export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  category: varchar("category").notNull(), // seeds, fertilizer, pesticide, tools, equipment
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }).notNull(),
  discountedPrice: decimal("discounted_price", { precision: 10, scale: 2 }),
  discount: integer("discount").default(0), // percentage
  supplier: varchar("supplier"),
  imageUrl: varchar("image_url"),
  inStock: boolean("in_stock").default(true),
  isClimateResilient: boolean("is_climate_resilient").default(false),
  forClimateRisk: varchar("for_climate_risk"), // drought, flood, heatwave, storm
  rating: decimal("rating", { precision: 3, scale: 2 }).default(sql`4.0`),
  reviewCount: integer("review_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User cart items
export const cartItems = pgTable("cart_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  productId: varchar("product_id").references(() => products.id),
  quantity: integer("quantity").default(1),
  addedAt: timestamp("added_at").defaultNow(),
});

// Order history
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  products: jsonb("products"), // Array of {productId, quantity, price}
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }),
  paymentStatus: varchar("payment_status").default("pending"), // pending, paid, failed
  paymentMethod: varchar("payment_method").default("upi"),
  deliveryAddress: text("delivery_address"),
  orderStatus: varchar("order_status").default("processing"), // processing, shipped, delivered, cancelled
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Crisis intervention logs
export const crisisLogs = pgTable("crisis_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  triggerType: varchar("trigger_type"), // chat, community_post, direct_call
  severity: varchar("severity").notNull(), // low, medium, high, critical
  description: text("description"),
  actionTaken: text("action_taken"),
  counselorAssigned: varchar("counselor_assigned"),
  resolved: boolean("resolved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

// Create insert schemas
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export const insertClimateDataSchema = createInsertSchema(climateData);
export type InsertClimateData = z.infer<typeof insertClimateDataSchema>;
export type ClimateData = typeof climateData.$inferSelect;

export const insertClimateRiskSchema = createInsertSchema(climateRisks);
export type InsertClimateRisk = z.infer<typeof insertClimateRiskSchema>;
export type ClimateRisk = typeof climateRisks.$inferSelect;

export const insertMentalHealthChatSchema = createInsertSchema(mentalHealthChats);
export type InsertMentalHealthChat = z.infer<typeof insertMentalHealthChatSchema>;
export type MentalHealthChat = typeof mentalHealthChats.$inferSelect;

export const insertCommunityPostSchema = createInsertSchema(communityPosts);
export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;
export type CommunityPost = typeof communityPosts.$inferSelect;

export const insertCommunityReplySchema = createInsertSchema(communityReplies);
export type InsertCommunityReply = z.infer<typeof insertCommunityReplySchema>;
export type CommunityReply = typeof communityReplies.$inferSelect;

export const insertProductSchema = createInsertSchema(products);
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export const insertCartItemSchema = createInsertSchema(cartItems);
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type CartItem = typeof cartItems.$inferSelect;

export const insertOrderSchema = createInsertSchema(orders);
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

export const insertCrisisLogSchema = createInsertSchema(crisisLogs);
export type InsertCrisisLog = z.infer<typeof insertCrisisLogSchema>;
export type CrisisLog = typeof crisisLogs.$inferSelect;
