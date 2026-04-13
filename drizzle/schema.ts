import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  float,
  json,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// 诊断记录表
export const diagnoses = mysqlTable("diagnoses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  imageUrl: text("imageUrl").notNull(),
  heatmapUrl: text("heatmapUrl"),
  // 主要诊断结果
  primaryDisease: varchar("primaryDisease", { length: 128 }),
  confidence: float("confidence"),
  severity: mysqlEnum("severity", ["mild", "moderate", "severe"]),
  // 所有候选诊断（JSON数组）
  candidates: json("candidates").$type<Array<{
    disease: string;
    confidence: number;
    description: string;
  }>>(),
  // RAG增强诊断报告（JSON结构化）
  report: json("report").$type<{
    summary: string;
    symptoms: string;
    possibleCauses: string;
    treatmentAdvice: string;
    lifestyleAdvice: string;
    urgencyLevel: string;
    references: string[];
  }>(),
  // 用户描述的症状信息
  userSymptoms: text("userSymptoms"),
  bodyPart: varchar("bodyPart", { length: 64 }),
  duration: varchar("duration", { length: 64 }),
  status: mysqlEnum("status", ["pending", "completed", "failed"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Diagnosis = typeof diagnoses.$inferSelect;
export type InsertDiagnosis = typeof diagnoses.$inferInsert;

// 问诊对话表
export const consultations = mysqlTable("consultations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  diagnosisId: int("diagnosisId"),
  // 对话历史（JSON数组）
  messages: json("messages").$type<Array<{
    role: "user" | "assistant";
    content: string;
    timestamp: number;
  }>>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Consultation = typeof consultations.$inferSelect;
export type InsertConsultation = typeof consultations.$inferInsert;

// 平台统计表（每日快照）
export const dailyStats = mysqlTable("daily_stats", {
  id: int("id").autoincrement().primaryKey(),
  date: varchar("date", { length: 16 }).notNull().unique(),
  totalDiagnoses: int("totalDiagnoses").default(0),
  activeUsers: int("activeUsers").default(0),
  diseaseDistribution: json("diseaseDistribution").$type<Record<string, number>>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type DailyStat = typeof dailyStats.$inferSelect;
