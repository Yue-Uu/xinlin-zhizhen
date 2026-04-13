import { eq, desc, sql, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, diagnoses, consultations, dailyStats, InsertDiagnosis, InsertConsultation } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) { console.error("[Database] Failed to upsert user:", error); throw error; }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ===== 诊断记录 =====
export async function createDiagnosis(data: InsertDiagnosis) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(diagnoses).values(data);
  return result[0].insertId;
}

export async function updateDiagnosis(id: number, data: Partial<InsertDiagnosis>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(diagnoses).set(data).where(eq(diagnoses.id, id));
}

export async function getDiagnosisByIdAndUser(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.select().from(diagnoses)
    .where(and(eq(diagnoses.id, id), eq(diagnoses.userId, userId)))
    .limit(1);
  return result[0] ?? null;
}

export async function getDiagnosesByUser(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(diagnoses)
    .where(eq(diagnoses.userId, userId))
    .orderBy(desc(diagnoses.createdAt))
    .limit(limit);
}

// ===== 问诊对话 =====
export async function createConsultation(data: InsertConsultation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(consultations).values(data);
  return result[0].insertId;
}

export async function getConsultationById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.select().from(consultations).where(eq(consultations.id, id)).limit(1);
  return result[0] ?? null;
}

export async function updateConsultationMessages(id: number, messages: Array<{ role: "user" | "assistant"; content: string; timestamp: number }>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(consultations).set({ messages }).where(eq(consultations.id, id));
}

// ===== 统计数据 =====
export async function getGlobalStats() {
  const db = await getDb();
  if (!db) return { totalDiagnoses: 0, totalUsers: 0, diseaseDistribution: {} };
  const [diagCount] = await db.select({ count: sql<number>`count(*)` }).from(diagnoses);
  const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
  // 疾病分布
  const diseaseRows = await db.select({
    disease: diagnoses.primaryDisease,
    count: sql<number>`count(*)`
  }).from(diagnoses)
    .where(sql`${diagnoses.primaryDisease} IS NOT NULL`)
    .groupBy(diagnoses.primaryDisease)
    .limit(10);
  const diseaseDistribution: Record<string, number> = {};
  for (const row of diseaseRows) {
    if (row.disease) diseaseDistribution[row.disease] = Number(row.count);
  }
  return {
    totalDiagnoses: Number(diagCount?.count ?? 0),
    totalUsers: Number(userCount?.count ?? 0),
    diseaseDistribution,
  };
}

export async function getDailyTrend(days = 7) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(dailyStats)
    .orderBy(desc(dailyStats.date))
    .limit(days);
  return rows.reverse();
}

export async function upsertDailyStat(date: string, totalDiagnoses: number, activeUsers: number, diseaseDistribution: Record<string, number>) {
  const db = await getDb();
  if (!db) return;
  await db.insert(dailyStats).values({ date, totalDiagnoses, activeUsers, diseaseDistribution })
    .onDuplicateKeyUpdate({ set: { totalDiagnoses, activeUsers, diseaseDistribution } });
}
