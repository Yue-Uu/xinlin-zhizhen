import { describe, expect, it } from "vitest";
import { retrieveKnowledge, buildRAGContext, SKIN_DISEASE_KB } from "./knowledgeBase";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ===== 知识库测试 =====
describe("RAG知识库检索", () => {
  it("应该能检索到湿疹相关知识", () => {
    const results = retrieveKnowledge(["湿疹"]);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].disease).toContain("湿疹");
  });

  it("应该能通过英文别名检索", () => {
    const results = retrieveKnowledge(["eczema"]);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].aliases).toContain("eczema");
  });

  it("应该能检索到痤疮相关知识", () => {
    const results = retrieveKnowledge(["痤疮", "青春痘"]);
    expect(results.length).toBeGreaterThan(0);
    const diseases = results.map(r => r.disease);
    expect(diseases.some(d => d.includes("痤疮"))).toBe(true);
  });

  it("无匹配时应返回默认知识条目", () => {
    const results = retrieveKnowledge(["未知疾病xyz"]);
    expect(results.length).toBeGreaterThan(0);
  });

  it("topK参数应限制返回数量", () => {
    const results = retrieveKnowledge(["皮肤"], 2);
    expect(results.length).toBeLessThanOrEqual(2);
  });

  it("知识库应包含至少5种皮肤病", () => {
    expect(SKIN_DISEASE_KB.length).toBeGreaterThanOrEqual(5);
  });

  it("每个知识条目应包含必要字段", () => {
    for (const entry of SKIN_DISEASE_KB) {
      expect(entry.disease).toBeTruthy();
      expect(entry.symptoms).toBeTruthy();
      expect(entry.treatment).toBeTruthy();
      expect(entry.icdCode).toBeTruthy();
      expect(["low", "medium", "high"]).toContain(entry.urgency);
    }
  });
});

describe("RAG上下文构建", () => {
  it("应该生成包含疾病名称的上下文", () => {
    const entries = retrieveKnowledge(["湿疹"]);
    const context = buildRAGContext(entries);
    expect(context).toContain("湿疹");
    expect(context).toContain("ICD-10");
  });

  it("空条目应返回空字符串", () => {
    const context = buildRAGContext([]);
    expect(context).toBe("");
  });

  it("应该包含治疗建议", () => {
    const entries = retrieveKnowledge(["银屑病"]);
    const context = buildRAGContext(entries);
    expect(context).toContain("治疗");
  });
});

// ===== Auth路由测试 =====
describe("auth.logout", () => {
  it("应该清除session cookie并返回成功", async () => {
    const clearedCookies: Array<{ name: string; options: Record<string, unknown> }> = [];
    const ctx: TrpcContext = {
      user: {
        id: 1, openId: "test-user", email: "test@test.com", name: "测试用户",
        loginMethod: "manus", role: "user", createdAt: new Date(),
        updatedAt: new Date(), lastSignedIn: new Date(),
      },
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: {
        clearCookie: (name: string, options: Record<string, unknown>) => {
          clearedCookies.push({ name, options });
        },
      } as TrpcContext["res"],
    };

    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();

    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.options).toMatchObject({ maxAge: -1, httpOnly: true });
  });
});

// ===== 统计路由测试 =====
describe("stats.global", () => {
  it("应该返回统计数据结构", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    const stats = await caller.stats.global();

    expect(stats).toHaveProperty("totalDiagnoses");
    expect(stats).toHaveProperty("totalUsers");
    expect(stats).toHaveProperty("diseaseDistribution");
    expect(stats).toHaveProperty("trend");
    expect(typeof stats.totalDiagnoses).toBe("number");
    expect(Array.isArray(stats.trend)).toBe(true);
  });
});
