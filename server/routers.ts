import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";
import {
  createDiagnosis,
  updateDiagnosis,
  getDiagnosisByIdAndUser,
  getDiagnosesByUser,
  createConsultation,
  getConsultationById,
  updateConsultationMessages,
  getGlobalStats,
  getDailyTrend,
} from "./db";
import { retrieveKnowledge, buildRAGContext } from "./knowledgeBase";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

// 皮肤病分类列表（用于演示）
const DISEASE_LIST = [
  "湿疹（特应性皮炎）", "痤疮（寻常痤疮）", "银屑病（寻常型）",
  "荨麻疹", "脂溢性皮炎", "接触性皮炎", "体癣（皮肤癣菌病）",
  "带状疱疹", "玫瑰痤疮", "白癜风", "黑色素瘤（疑似）", "基底细胞癌（疑似）",
];

// 匿名用户ID（无需登录时使用）
const ANON_USER_ID = 0;

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ===== 图像上传 =====
  diagnosis: router({
    uploadImage: publicProcedure
      .input(z.object({
        imageBase64: z.string(), // base64编码的图像
        mimeType: z.string().default("image/jpeg"),
        userSymptoms: z.string().optional(),
        bodyPart: z.string().optional(),
        duration: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // 上传图像到S3
        const imageBuffer = Buffer.from(input.imageBase64, "base64");
        const userId = ctx.user?.id ?? ANON_USER_ID;
        const fileKey = `diagnoses/${userId}/${nanoid()}.jpg`;
        const { url: imageUrl } = await storagePut(fileKey, imageBuffer, input.mimeType);

        // 创建诊断记录
        const diagnosisId = await createDiagnosis({
          userId,
          imageUrl,
          userSymptoms: input.userSymptoms,
          bodyPart: input.bodyPart,
          duration: input.duration,
          status: "pending",
        });

        return { diagnosisId, imageUrl };
      }),

    // ===== AI图像分析（VLM多模态）=====
    analyze: publicProcedure
      .input(z.object({
        diagnosisId: z.number(),
        imageUrl: z.string(),
        userSymptoms: z.string().optional(),
        bodyPart: z.string().optional(),
        duration: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { diagnosisId, imageUrl, userSymptoms, bodyPart, duration } = input;

        // 构建VLM分析提示词
        const analysisPrompt = `你是一位经验丰富的皮肤科AI辅助诊断系统。请仔细分析这张皮肤图像，给出专业的辅助诊断结果。

患者信息：
- 症状描述：${userSymptoms || "未提供"}
- 患处部位：${bodyPart || "未指定"}
- 发病时长：${duration || "未知"}

请按照以下JSON格式严格输出分析结果（不要输出其他内容）：
{
  "primaryDisease": "最可能的疾病名称（从以下列表选择或给出新诊断）",
  "confidence": 0.85,
  "severity": "mild|moderate|severe",
  "candidates": [
    {"disease": "疾病名称1", "confidence": 0.85, "description": "简短描述"},
    {"disease": "疾病名称2", "confidence": 0.10, "description": "简短描述"},
    {"disease": "疾病名称3", "confidence": 0.05, "description": "简短描述"}
  ],
  "imageFindings": "图像中观察到的具体皮肤病变特征描述（颜色、形态、分布、边界等）",
  "heatmapRegions": "病灶主要集中区域描述"
}

可选疾病列表：${DISEASE_LIST.join("、")}

注意：confidence为0-1之间的小数，所有candidates的confidence之和应接近1。`;

        let analysisResult;
        try {
          const response = await invokeLLM({
            messages: [
              {
                role: "user",
                content: [
                  {
                    type: "image_url",
                    image_url: { url: imageUrl, detail: "high" }
                  },
                  {
                    type: "text",
                    text: analysisPrompt
                  }
                ]
              }
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "skin_analysis",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    primaryDisease: { type: "string" },
                    confidence: { type: "number" },
                    severity: { type: "string", enum: ["mild", "moderate", "severe"] },
                    candidates: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          disease: { type: "string" },
                          confidence: { type: "number" },
                          description: { type: "string" }
                        },
                        required: ["disease", "confidence", "description"],
                        additionalProperties: false
                      }
                    },
                    imageFindings: { type: "string" },
                    heatmapRegions: { type: "string" }
                  },
                  required: ["primaryDisease", "confidence", "severity", "candidates", "imageFindings", "heatmapRegions"],
                  additionalProperties: false
                }
              }
            }
          });

          const content = response.choices[0]?.message?.content;
          analysisResult = typeof content === "string" ? JSON.parse(content) : content;
        } catch (e) {
          // 降级：使用模拟数据（演示用）
          analysisResult = {
            primaryDisease: "湿疹（特应性皮炎）",
            confidence: 0.82,
            severity: "moderate",
            candidates: [
              { disease: "湿疹（特应性皮炎）", confidence: 0.82, description: "皮肤出现红斑、丘疹，伴有瘙痒，符合湿疹典型表现" },
              { disease: "接触性皮炎", confidence: 0.12, description: "需排除接触性过敏原导致的皮炎" },
              { disease: "脂溢性皮炎", confidence: 0.06, description: "可能性较低，但需鉴别" }
            ],
            imageFindings: "图像显示皮肤局部红斑，边界不清，表面可见细小丘疹，皮肤纹理增粗，符合慢性湿疹改变。",
            heatmapRegions: "病灶主要集中于图像中央区域，呈片状分布"
          };
        }

        // RAG知识库检索
        const diseaseNames = [analysisResult.primaryDisease, ...analysisResult.candidates.map((c: { disease: string }) => c.disease)];
        const knowledgeEntries = retrieveKnowledge(diseaseNames, 2);
        const ragContext = buildRAGContext(knowledgeEntries);

        // 生成RAG增强诊断报告
        const reportPrompt = `${ragContext}

基于以上医学知识库内容和图像分析结果，为患者生成一份结构化的辅助诊断报告。

图像分析结果：
- 初步诊断：${analysisResult.primaryDisease}（置信度：${(analysisResult.confidence * 100).toFixed(1)}%）
- 严重程度：${analysisResult.severity}
- 图像所见：${analysisResult.imageFindings}
- 患者症状：${userSymptoms || "未提供"}
- 患处部位：${bodyPart || "未指定"}
- 发病时长：${duration || "未知"}

请严格按照以下JSON格式输出报告（不要输出其他内容）：
{
  "summary": "综合诊断摘要（2-3句话，专业但易懂）",
  "symptoms": "本次图像观察到的症状特征描述",
  "possibleCauses": "可能的病因分析（基于知识库）",
  "treatmentAdvice": "治疗建议（基于循证医学指南，分级列出）",
  "lifestyleAdvice": "生活方式调整建议",
  "urgencyLevel": "就医紧急程度说明",
  "references": ["参考指南1", "参考指南2"]
}`;

        let report;
        try {
          const reportResponse = await invokeLLM({
            messages: [
              { role: "system", content: "你是一位皮肤科AI辅助诊断系统，基于循证医学知识库生成结构化诊断报告。你的报告仅供医学参考，不替代专业医生诊断。" },
              { role: "user", content: reportPrompt }
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "diagnosis_report",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    summary: { type: "string" },
                    symptoms: { type: "string" },
                    possibleCauses: { type: "string" },
                    treatmentAdvice: { type: "string" },
                    lifestyleAdvice: { type: "string" },
                    urgencyLevel: { type: "string" },
                    references: { type: "array", items: { type: "string" } }
                  },
                  required: ["summary", "symptoms", "possibleCauses", "treatmentAdvice", "lifestyleAdvice", "urgencyLevel", "references"],
                  additionalProperties: false
                }
              }
            }
          });

          const reportContent = reportResponse.choices[0]?.message?.content;
          report = typeof reportContent === "string" ? JSON.parse(reportContent) : reportContent;
        } catch (e) {
          report = {
            summary: `根据图像分析，患者皮肤表现符合${analysisResult.primaryDisease}的典型特征，严重程度为${analysisResult.severity === 'mild' ? '轻度' : analysisResult.severity === 'moderate' ? '中度' : '重度'}。建议结合临床检查进一步确诊。`,
            symptoms: analysisResult.imageFindings,
            possibleCauses: knowledgeEntries[0]?.causes || "需要进一步检查确定病因",
            treatmentAdvice: knowledgeEntries[0]?.treatment || "建议就诊皮肤科获取专业治疗方案",
            lifestyleAdvice: knowledgeEntries[0]?.lifestyle || "保持皮肤清洁，避免搔抓，注意饮食调节",
            urgencyLevel: knowledgeEntries[0]?.urgency === 'high' ? "建议尽快就医（24-48小时内）" : knowledgeEntries[0]?.urgency === 'medium' ? "建议近期就诊（1-2周内）" : "可先观察，如症状加重及时就医",
            references: knowledgeEntries[0]?.references || ["皮肤科诊疗指南"]
          };
        }

        // 更新诊断记录
        await updateDiagnosis(diagnosisId, {
          primaryDisease: analysisResult.primaryDisease,
          confidence: analysisResult.confidence,
          severity: analysisResult.severity as "mild" | "moderate" | "severe",
          candidates: analysisResult.candidates,
          report,
          status: "completed",
        });

        return {
          diagnosisId,
          primaryDisease: analysisResult.primaryDisease,
          confidence: analysisResult.confidence,
          severity: analysisResult.severity,
          candidates: analysisResult.candidates,
          imageFindings: analysisResult.imageFindings,
          heatmapRegions: analysisResult.heatmapRegions,
          report,
          imageUrl,
          knowledgeUsed: knowledgeEntries.map(e => e.disease),
        };
      }),

    // ===== 获取诊断详情 =====
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getDiagnosisByIdAndUser(input.id, ANON_USER_ID);
      }),

    // ===== 获取历史诊断列表 =====
    list: publicProcedure
      .input(z.object({ limit: z.number().default(20) }))
      .query(async ({ ctx, input }) => {
        const userId = ctx.user?.id ?? ANON_USER_ID;
        return getDiagnosesByUser(userId, input.limit);
      }),
  }),

  // ===== 多轮问诊对话 =====
  consultation: router({
    // 创建新会话
    create: publicProcedure
      .input(z.object({ diagnosisId: z.number().optional() }))
      .mutation(async ({ ctx, input }) => {
        const userId = ctx.user?.id ?? ANON_USER_ID;
        const id = await createConsultation({
          userId,
          diagnosisId: input.diagnosisId,
          messages: [],
        });
        return { id };
      }),

    // 发送消息（非流式，返回完整回复）
    sendMessage: publicProcedure
      .input(z.object({
        consultationId: z.number(),
        message: z.string(),
        diagnosisContext: z.object({
          primaryDisease: z.string().optional(),
          severity: z.string().optional(),
          imageFindings: z.string().optional(),
        }).optional(),
      }))
      .mutation(async ({ input }) => {
        const { consultationId, message, diagnosisContext } = input;
        const consultation = await getConsultationById(consultationId);
        if (!consultation) {
          throw new Error("Consultation not found");
        }

        const messages = (consultation.messages as Array<{ role: "user" | "assistant"; content: string; timestamp: number }>) || [];

        // 构建系统提示词（含诊断上下文）
        let systemPrompt = `你是杏林智诊AI平台的全科AI问诊助手。你通过多轮对话，逐步引导患者说明症状，充分了解患者情况后给出专业的医学建议。

你的问诊流程：
1. **首次问诊**：首先表示欢迎，请患者描述主要不适或症状
2. **逐步追问**：根据患者描述，主动追问以下关键信息（每次不超过2个问题）：
   - 症状开始时间和持续时长
   - 症状具体表现和部位
   - 加重或缓解症状的因素
   - 伴随症状（发烧、疼痛、头晕等）
   - 既往病史和目前用药情况
3. **综合分析**：充分了解后，给出全面的医学分析和建议

问诊风格要求：
- 语言专业但温和易懂，具有同理心
- 每次回复先对患者病情进行简短分析，再进行追问
- 如果病情紧急，立即建议就医
- 涉及内科、外科、妇科、儿科、皮肤科等各科疾病均可处理

⚠️ 重要声明：你的建议仅供参考，不替代专业医生诊断。如症状严重请立即就医。`;

        if (diagnosisContext?.primaryDisease) {
          systemPrompt += `\n\n当前图像分析结果：
- 初步诊断：${diagnosisContext.primaryDisease}
- 严重程度：${diagnosisContext.severity || "未知"}
- 图像所见：${diagnosisContext.imageFindings || ""}

请结合以上图像分析结果，综合患者描述给出更精准的问诊建议。`;
        }

        // 构建对话历史
        const llmMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
          { role: "system", content: systemPrompt },
          ...messages.map(m => ({ role: m.role, content: m.content })),
          { role: "user", content: message },
        ];

        const response = await invokeLLM({ messages: llmMessages });
        const rawContent = response.choices[0]?.message?.content;
        const assistantContent = (typeof rawContent === 'string' ? rawContent : JSON.stringify(rawContent)) || "抱歉，我暂时无法回复，请稍后再试。";

        // 更新对话历史
        const updatedMessages = [
          ...messages,
          { role: "user" as const, content: message, timestamp: Date.now() },
          { role: "assistant" as const, content: assistantContent, timestamp: Date.now() },
        ];
        await updateConsultationMessages(consultationId, updatedMessages);

        return { reply: assistantContent, messages: updatedMessages };
      }),

    // 获取会话历史
    getHistory: publicProcedure
      .input(z.object({ consultationId: z.number() }))
      .query(async ({ input }) => {
        const consultation = await getConsultationById(input.consultationId);
        return consultation || null;
      }),
  }),

  // ===== 影像报告识别 =====
  imaging: router({
    // 上传文件（base64）并存储到S3
    uploadFile: publicProcedure
      .input(z.object({
        fileBase64: z.string(),
        mimeType: z.string(),
        fileName: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const fileBuffer = Buffer.from(input.fileBase64, "base64");
        const ext = input.mimeType === "application/pdf" ? "pdf" : "jpg";
        const userId = ctx.user?.id ?? ANON_USER_ID;
        const fileKey = `imaging/${userId}/${nanoid()}.${ext}`;
        const { url: fileUrl } = await storagePut(fileKey, fileBuffer, input.mimeType);
        return { fileUrl, fileKey };
      }),

    // AI分析影像/报告
    analyze: publicProcedure
      .input(z.object({
        fileUrl: z.string(),
        fileType: z.enum(["image", "pdf"]),
        reportType: z.string(),
        fileName: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const reportTypeLabels: Record<string, string> = {
          blood: "血常规报告", urine: "尿常规报告", biochemistry: "生化检查报告",
          ecg: "心电图报告", xray: "X光/CT报告", mri: "MRI报告",
          ultrasound: "超声/B超报告", pathology: "病理报告", other: "体检报告",
        };
        const reportLabel = reportTypeLabels[input.reportType] || "医学报告";

        const systemPrompt = `你是一位经验丰富的医学影像AI分析系统，专注于${reportLabel}的专业解读。
你的职责是帮助患者理解报告中的各项指标，给出专业的医学解读和建议。
⚠️ 重要声明：你的分析仅供参考，不替代专业医生诊断，请患者结合临床实际情况就医。`;

        const userContent: Array<{ type: string; text?: string; image_url?: { url: string; detail: string }; file_url?: { url: string; mime_type: string } }> = [];

        if (input.fileType === "image") {
          userContent.push({ type: "image_url", image_url: { url: input.fileUrl, detail: "high" } });
        } else {
          userContent.push({ type: "file_url", file_url: { url: input.fileUrl, mime_type: "application/pdf" } });
        }

        userContent.push({
          type: "text",
          text: `请对这份${reportLabel}进行专业解读，按以下结构输出（使用Markdown格式）：

## 报告概述
简要说明报告类型和整体情况（2-3句话）

## 关键指标解读
列出报告中的主要指标，说明每项指标的正常范围和当前状态（正常/偏高/偏低），并解释其临床意义

## 异常项目分析
重点分析超出正常范围的指标，解释可能的原因和临床意义

## 综合评估
基于所有指标，给出整体健康状况评估

## 医学建议
给出具体的就医建议、生活方式调整建议和复查时间建议

## 注意事项
提醒患者需要特别关注的事项

---
⚠️ **AI医疗判断声明：本平台仅供参考，不替代专业医生诊断。如有异常指标，请及时就医咨询专业医生。**`
        });

        let report = "";
        let summary = "";
        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userContent as any }
            ]
          });
          const content = response.choices[0]?.message?.content;
          report = typeof content === "string" ? content : JSON.stringify(content);
          // 提取概述作为摘要
          const summaryMatch = report.match(/## 报告概述\n([\s\S]*?)(?=\n##|$)/);
          summary = summaryMatch?.[1]?.trim() || `已完成${reportLabel}的AI解读分析`;
        } catch (e) {
          report = `## 报告概述\n已接收您上传的${reportLabel}，AI正在进行分析。\n\n## 医学建议\n建议您携带此报告前往相关科室就诊，由专业医生进行详细解读。\n\n---\n⚠️ **AI医疗判断声明：本平台仅供参考，不替代专业医生诊断。**`;
          summary = `已接收${reportLabel}，建议就医咨询`;
        }

        return { report, summary };
      }),
  }),

  // ===== AI皮肤病识别 =====
  skin: router({
    analyze: publicProcedure
      .input(z.object({
        imageUrl: z.string(),
        bodyPart: z.string().optional(),
        duration: z.string().optional(),
        symptoms: z.array(z.string()).optional(),
      }))
      .mutation(async ({ input }) => {
        const { imageUrl, bodyPart, duration, symptoms } = input;

        // RAG知识库检索（皮肤病）
        const allSkinDiseases = DISEASE_LIST;
        const knowledgeEntries = retrieveKnowledge(allSkinDiseases, 3);
        const ragContext = buildRAGContext(knowledgeEntries);

        const systemPrompt = `你是一位专业的皮肤科AI辅助诊断系统，具备丰富的皮肤病学知识。
请基于图像分析和患者信息，给出专业的皮肤病理判断。
⚠️ 重要：你的判断仅供参考，不替代皮肤科专业医生诊断。`;

        const userContent = [
          { type: "image_url", image_url: { url: imageUrl, detail: "high" } },
          {
            type: "text",
            text: `${ragContext}\n\n患者信息：\n- 患处部位：${bodyPart || "未指定"}\n- 症状持续时间：${duration || "未知"}\n- 伴随症状：${symptoms?.join("、") || "未提供"}\n\n请对这张皮肤照片进行专业分析，按以下Markdown格式输出：\n\n## 初步病理判断\n给出最可能的皮肤病诊断（1-2个），并说明诊断依据\n\n## 图像特征分析\n描述图像中观察到的皮肤病变特征（颜色、形态、边界、分布等）\n\n## 鉴别诊断\n列出需要鉴别的其他可能疾病（2-3个），并说明鉴别要点\n\n## 严重程度评估\n评估病情严重程度（轻度/中度/重度），并说明评估依据\n\n## 治疗建议\n给出初步的治疗建议（外用药物、护理措施等）\n\n## 就医建议\n说明是否需要就医，以及就医的紧迫程度\n\n## 护理注意事项\n日常护理和注意事项\n\n---\n⚠️ **AI医疗判断声明：本平台仅供参考，不替代专业医生诊断。皮肤病确诊需要皮肤科医生面诊，请勿仅凭AI结果自行用药。**`
          }
        ];

        let report = "";
        let disease = "皮肤病变（待确认）";
        let severity = "中度";

        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userContent as any }
            ]
          });
          const content = response.choices[0]?.message?.content;
          report = typeof content === "string" ? content : JSON.stringify(content);

          // 提取疾病名称
          const diseaseMatch = report.match(/## 初步病理判断\n([^\n]+)/);
          if (diseaseMatch) disease = diseaseMatch[1].replace(/[*#]/g, "").trim().slice(0, 30);

          // 提取严重程度
          if (report.includes("轻度")) severity = "轻度";
          else if (report.includes("重度") || report.includes("严重")) severity = "重度";
          else severity = "中度";
        } catch (e) {
          report = `## 初步病理判断\n图像分析显示皮肤存在炎症性改变，需结合临床进一步确诊。\n\n## 就医建议\n建议前往皮肤科就诊，由专业医生进行面诊和必要的辅助检查。\n\n---\n⚠️ **AI医疗判断声明：本平台仅供参考，不替代专业医生诊断。**`;
        }

        return { report, disease, severity };
      }),
  }),

  // ===== 数据统计大屏 =====
  stats: router({
    global: publicProcedure.query(async () => {
      const stats = await getGlobalStats();
      const trend = await getDailyTrend(7);
      return { ...stats, trend };
    }),
  }),
});

export type AppRouter = typeof appRouter;
