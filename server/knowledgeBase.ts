/**
 * 皮肤病医学知识库（RAG知识库）
 * 模拟向量数据库检索，包含常见皮肤病的症状、病因、治疗指南
 * 实际生产环境中应替换为Milvus/Pinecone等向量数据库
 */

export interface KnowledgeEntry {
  disease: string;
  aliases: string[];
  symptoms: string;
  causes: string;
  treatment: string;
  lifestyle: string;
  urgency: "low" | "medium" | "high";
  icdCode: string;
  references: string[];
}

export const SKIN_DISEASE_KB: KnowledgeEntry[] = [
  {
    disease: "湿疹（特应性皮炎）",
    aliases: ["eczema", "atopic dermatitis", "湿疹", "特应性皮炎"],
    symptoms: "皮肤出现红斑、丘疹、水疱，伴有剧烈瘙痒，慢性期可见皮肤增厚、苔藓化。好发于肘窝、腘窝、颈部等屈侧部位。",
    causes: "遗传因素（FLG基因突变导致皮肤屏障功能障碍）、免疫失调（Th2细胞过度激活）、环境因素（过敏原、刺激物）及微生物因素（金黄色葡萄球菌定植）共同作用。",
    treatment: "局部治疗：中低效糖皮质激素软膏（如氢化可的松）或钙调神经磷酸酶抑制剂（他克莫司0.1%软膏）；系统治疗：口服抗组胺药缓解瘙痒；重度患者可考虑度普利尤单抗（Dupilumab）生物制剂治疗。",
    lifestyle: "使用温和无香料保湿剂，每日至少2次；避免过热水洗浴；穿着纯棉宽松衣物；识别并回避个人过敏原（尘螨、宠物皮屑等）。",
    urgency: "medium",
    icdCode: "L20",
    references: ["中国特应性皮炎诊疗指南（2020版）", "EADV特应性皮炎治疗指南2022"],
  },
  {
    disease: "痤疮（寻常痤疮）",
    aliases: ["acne", "acne vulgaris", "痤疮", "青春痘"],
    symptoms: "面部、胸背部出现粉刺（白头、黑头）、丘疹、脓疱、结节或囊肿。可伴有皮脂溢出，严重者留有痘印或瘢痕。",
    causes: "皮脂腺过度分泌（雄激素刺激）、毛囊皮脂腺导管角化异常、痤疮丙酸杆菌（C. acnes）定植及炎症反应四大核心机制。",
    treatment: "轻度：外用维A酸类（阿达帕林0.1%凝胶）或过氧化苯甲酰；中度：联合外用抗生素（克林霉素）；重度结节囊肿型：口服异维A酸（0.5-1mg/kg/d）；女性患者可考虑抗雄激素治疗。",
    lifestyle: "温和洁面，每日2次，避免过度清洁；禁止挤压粉刺；减少高糖高GI食物摄入；保持规律作息，减少精神压力。",
    urgency: "low",
    icdCode: "L70.0",
    references: ["中国痤疮治疗指南（2019修订版）", "AAD痤疮治疗指南2016"],
  },
  {
    disease: "银屑病（寻常型）",
    aliases: ["psoriasis", "银屑病", "牛皮癣"],
    symptoms: "境界清楚的红色斑块，上覆银白色鳞屑，刮除鳞屑可见点状出血（Auspitz征）。好发于头皮、肘膝伸侧、骶尾部，可累及指甲（顶针样凹陷）。",
    causes: "自身免疫性疾病，T细胞（Th1/Th17）异常激活导致角质形成细胞过度增殖。遗传易感性（HLA-Cw6等位基因）与环境诱因（感染、应激、药物）共同作用。",
    treatment: "局部：糖皮质激素+维生素D3衍生物（卡泊三醇）联合；光疗：窄谱UVB（NB-UVB）；系统：甲氨蝶呤、环孢素；生物制剂：TNF-α抑制剂（依那西普）、IL-17抑制剂（司库奇尤单抗）。",
    lifestyle: "保持皮肤湿润，避免皮肤外伤（Koebner现象）；戒烟限酒；控制体重；避免诱发加重因素（链球菌感染、β受体阻滞剂等）。",
    urgency: "medium",
    icdCode: "L40.0",
    references: ["中国银屑病诊疗指南（2023版）", "EADV银屑病治疗指南2019"],
  },
  {
    disease: "荨麻疹",
    aliases: ["urticaria", "hives", "荨麻疹", "风疹块"],
    symptoms: "皮肤突发风团（红色或苍白色隆起），伴剧烈瘙痒，24小时内消退不留痕迹。急性荨麻疹可伴血管性水肿（眼睑、嘴唇肿胀），严重时可有喉头水肿危及生命。",
    causes: "肥大细胞脱颗粒释放组胺。诱因包括：食物（海鲜、坚果）、药物（阿司匹林、青霉素）、感染、物理刺激（压力、冷热）、自身免疫（慢性自发性荨麻疹）。",
    treatment: "首选第二代抗组胺药（西替利嗪、氯雷他定）；症状严重时可短期使用糖皮质激素；慢性难治性荨麻疹可使用奥马珠单抗（抗IgE生物制剂）。",
    lifestyle: "详细记录发作日记，寻找并回避诱因；避免阿司匹林等非甾体抗炎药；急性发作伴喉头水肿应立即就医。",
    urgency: "high",
    icdCode: "L50",
    references: ["中国荨麻疹诊疗指南（2022版）", "EAACI/GA²LEN/EDF/WAO荨麻疹指南2022"],
  },
  {
    disease: "脂溢性皮炎",
    aliases: ["seborrheic dermatitis", "脂溢性皮炎", "头皮屑"],
    symptoms: "头皮、面部（鼻唇沟、眉弓、耳后）出现油腻性黄色鳞屑，伴轻度红斑和瘙痒。头皮受累时表现为大量头皮屑。",
    causes: "马拉色菌（Malassezia）过度定植，分解皮脂产生不饱和脂肪酸刺激皮肤；皮脂腺分泌旺盛；免疫功能异常（HIV感染者发病率显著升高）。",
    treatment: "头皮：含酮康唑2%或硫化硒洗发水；面部：局部抗真菌药（酮康唑乳膏）或低效糖皮质激素；维持治疗：每周1-2次使用抗真菌洗发水。",
    lifestyle: "规律洗发，避免过度油腻食物；减少精神压力；避免用手搔抓。",
    urgency: "low",
    icdCode: "L21",
    references: ["中国脂溢性皮炎诊疗共识（2019）"],
  },
  {
    disease: "接触性皮炎",
    aliases: ["contact dermatitis", "接触性皮炎"],
    symptoms: "接触部位出现红斑、丘疹、水疱，边界清楚，与接触物形状一致。刺激性接触性皮炎在接触后立即发生；过敏性接触性皮炎有1-2天潜伏期。",
    causes: "刺激性：强酸强碱、洗涤剂等直接损伤皮肤；过敏性：镍（金属饰品）、香料、橡胶、染发剂等半抗原引起IV型超敏反应。",
    treatment: "立即去除致病因素；冷湿敷缓解急性期症状；局部糖皮质激素（中强效）；严重者口服泼尼松短期治疗；斑贴试验明确过敏原。",
    lifestyle: "明确并彻底回避过敏原；使用低敏保湿剂保护皮肤屏障；职业性接触者使用防护手套。",
    urgency: "medium",
    icdCode: "L23/L24",
    references: ["接触性皮炎诊疗指南（2020）"],
  },
  {
    disease: "体癣（皮肤癣菌病）",
    aliases: ["tinea corporis", "ringworm", "体癣", "皮肤癣菌病"],
    symptoms: "躯干、四肢出现环形或多环形红斑，边缘活跃（丘疹、水疱、鳞屑），中央消退，形成典型的'环形'皮损。伴有瘙痒。",
    causes: "皮肤癣菌（红色毛癣菌、须癣毛癣菌等）感染表皮角质层。通过直接接触患者或受污染物品传播；温暖潮湿环境利于发病。",
    treatment: "局部抗真菌药（特比萘芬乳膏、克霉唑乳膏）连用2-4周；皮损广泛或局部治疗失败者口服特比萘芬（250mg/d×2-4周）或伊曲康唑。",
    lifestyle: "保持皮肤干燥；避免共用毛巾、衣物；治疗期间同时处理同患者的足癣、甲癣；宠物可能是传染源。",
    urgency: "low",
    icdCode: "B35.4",
    references: ["皮肤癣菌病诊疗指南（2017）"],
  },
  {
    disease: "带状疱疹",
    aliases: ["herpes zoster", "shingles", "带状疱疹", "缠腰龙"],
    symptoms: "沿单侧神经节段分布的簇集性水疱，伴有明显的神经痛（灼痛、刺痛），皮疹出现前数天可有前驱疼痛。好发于胸腰部（肋间神经），也可累及面部（三叉神经）。",
    causes: "水痘-带状疱疹病毒（VZV）在神经节潜伏后再激活。免疫力下降（老年、免疫抑制、恶性肿瘤）是主要诱因。",
    treatment: "抗病毒治疗（72小时内）：阿昔洛韦800mg 5次/天×7天或伐昔洛韦1g 3次/天×7天；镇痛：加巴喷丁、普瑞巴林；预防带状疱疹后神经痛（PHN）。",
    lifestyle: "保持皮损清洁干燥，避免搔抓；注意隔离（对未患过水痘者有传染性）；50岁以上接种重组带状疱疹疫苗（Shingrix）预防。",
    urgency: "high",
    icdCode: "B02",
    references: ["带状疱疹中国专家共识（2022）"],
  },
];

/**
 * 基于疾病名称检索相关知识（模拟RAG向量检索）
 * 实际应用中应使用embedding模型计算语义相似度
 */
export function retrieveKnowledge(diseaseNames: string[], topK = 3): KnowledgeEntry[] {
  const results: Array<{ entry: KnowledgeEntry; score: number }> = [];
  
  for (const entry of SKIN_DISEASE_KB) {
    let score = 0;
    for (const name of diseaseNames) {
      const nameLower = name.toLowerCase();
      // 精确匹配
      if (entry.disease.includes(name) || name.includes(entry.disease)) score += 10;
      // 别名匹配
      for (const alias of entry.aliases) {
        if (alias.toLowerCase().includes(nameLower) || nameLower.includes(alias.toLowerCase())) {
          score += 8;
        }
      }
      // 关键词匹配
      if (entry.symptoms.includes(name)) score += 3;
    }
    if (score > 0) results.push({ entry, score });
  }
  
  // 如果没有匹配，返回前topK条通用知识
  if (results.length === 0) {
    return SKIN_DISEASE_KB.slice(0, topK);
  }
  
  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(r => r.entry);
}

/**
 * 构建RAG上下文提示词
 */
export function buildRAGContext(entries: KnowledgeEntry[]): string {
  if (entries.length === 0) return "";
  
  const contextParts = entries.map(entry => `
【${entry.disease}（ICD-10: ${entry.icdCode}）】
症状特征：${entry.symptoms}
病因机制：${entry.causes}
治疗方案：${entry.treatment}
生活建议：${entry.lifestyle}
紧急程度：${entry.urgency === 'high' ? '高（建议尽快就医）' : entry.urgency === 'medium' ? '中（建议近期就诊）' : '低（可先观察）'}
参考依据：${entry.references.join('；')}
`);
  
  return `以下是从皮肤病医学知识库中检索到的相关专业知识（RAG增强）：\n${contextParts.join('\n---\n')}`;
}
