import { useState, useRef, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { Link } from "wouter";
import {
  AlertTriangle, ArrowRight, Brain, CheckCircle, ChevronDown, ChevronUp,
  FileImage, Info, Loader2, Microscope, Shield, Sparkles, Upload, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Streamdown } from "streamdown";

type AnalysisResult = {
  diagnosisId: number;
  primaryDisease: string;
  confidence: number;
  severity: "mild" | "moderate" | "severe";
  candidates: Array<{ disease: string; confidence: number; description: string }>;
  imageFindings: string;
  heatmapRegions: string;
  report: {
    summary: string;
    symptoms: string;
    possibleCauses: string;
    treatmentAdvice: string;
    lifestyleAdvice: string;
    urgencyLevel: string;
    references: string[];
  };
  imageUrl: string;
  knowledgeUsed: string[];
};

const SEVERITY_MAP = {
  mild: { label: "轻度", className: "severity-mild", color: "oklch(0.65 0.18 155)" },
  moderate: { label: "中度", className: "severity-moderate", color: "oklch(0.75 0.18 75)" },
  severe: { label: "重度", className: "severity-severe", color: "oklch(0.60 0.22 25)" },
};

const BODY_PARTS = ["面部", "颈部", "胸部", "背部", "腹部", "手臂", "手部", "腿部", "足部", "头皮", "其他"];
const DURATIONS = ["1-3天", "1周内", "2-4周", "1-3个月", "3个月以上"];

export default function Analyze() {
  const { isAuthenticated } = useAuth();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [userSymptoms, setUserSymptoms] = useState("");
  const [bodyPart, setBodyPart] = useState("");
  const [duration, setDuration] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [step, setStep] = useState<"upload" | "analyzing" | "result">("upload");
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [expandedSection, setExpandedSection] = useState<string | null>("summary");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = trpc.diagnosis.uploadImage.useMutation();
  const analyzeMutation = trpc.diagnosis.analyze.useMutation();

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) { toast.error("请上传图片文件"); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error("图片大小不能超过10MB"); return; }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setImagePreview(dataUrl);
      const base64 = dataUrl.split(",")[1];
      setImageBase64(base64 || null);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const simulateProgress = (texts: string[], totalMs: number) => {
    const step = totalMs / texts.length;
    texts.forEach((text, i) => {
      setTimeout(() => {
        setProgressText(text);
        setProgress(Math.round(((i + 1) / texts.length) * 100));
      }, i * step);
    });
  };

  const handleAnalyze = async () => {
    if (!imageBase64) { toast.error("请先上传图片"); return; }
    setStep("analyzing");
    setProgress(0);

    const progressSteps = [
      "正在上传图像到安全服务器...",
      "VLM视觉大模型加载中...",
      "分析皮肤病灶特征...",
      "识别病变区域，生成热力图...",
      "检索RAG医学知识库...",
      "匹配循证医学指南...",
      "生成结构化诊断报告...",
      "完成分析，整理结果...",
    ];
    simulateProgress(progressSteps, 12000);

    try {
      let diagnosisId: number;
      let imageUrl: string;

      if (isAuthenticated) {
        const uploadResult = await uploadMutation.mutateAsync({
          imageBase64,
          mimeType: imageFile?.type || "image/jpeg",
          userSymptoms,
          bodyPart,
          duration,
        });
        diagnosisId = uploadResult.diagnosisId;
        imageUrl = uploadResult.imageUrl;
      } else {
        // 未登录用户：直接用base64 URL进行分析（不保存）
        diagnosisId = -1;
        imageUrl = imagePreview!;
      }

      const analysisResult = await analyzeMutation.mutateAsync({
        diagnosisId,
        imageUrl,
        userSymptoms,
        bodyPart,
        duration,
      });

      setProgress(100);
      setProgressText("分析完成！");
      setTimeout(() => {
        setResult(analysisResult as AnalysisResult);
        setStep("result");
      }, 500);
    } catch (err) {
      toast.error("分析失败，请重试");
      setStep("upload");
    }
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setImageBase64(null);
    setUserSymptoms("");
    setBodyPart("");
    setDuration("");
    setResult(null);
    setStep("upload");
    setProgress(0);
  };

  const toggleSection = (key: string) => {
    setExpandedSection(expandedSection === key ? null : key);
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container max-w-5xl">
        {/* 页面标题 */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <Link href="/" className="hover:text-primary">首页</Link>
            <span>/</span>
            <span className="text-foreground">AI皮肤诊断</span>
          </div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, oklch(0.65 0.20 200), oklch(0.60 0.22 285))" }}>
              <Microscope className="w-5 h-5 text-white" />
            </div>
            AI皮肤图像分析
          </h1>
          <p className="text-muted-foreground mt-2">上传皮肤患处图片，获取VLM多模态分析 + RAG增强诊断报告</p>
        </div>

        {/* 免责声明 - 始终显示 */}
        <div className="disclaimer-banner mb-6 flex items-start gap-3">
          <Shield className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "oklch(0.75 0.18 75)" }} />
          <div>
            <p className="text-sm font-semibold" style={{ color: "oklch(0.75 0.18 75)" }}>
              ⚠️ 医疗免责声明：仅供参考，不替代专业医生诊断
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              本平台AI分析结果仅作为辅助参考，不构成医疗诊断。如有皮肤健康问题，请及时就诊专业皮肤科医生。
            </p>
          </div>
        </div>

        {/* 上传区域 */}
        {step === "upload" && (
          <div className="grid lg:grid-cols-5 gap-6">
            {/* 图片上传 */}
            <div className="lg:col-span-3">
              <div className="glow-card p-6">
                <h2 className="font-semibold mb-4 flex items-center gap-2">
                  <FileImage className="w-4 h-4 text-primary" />
                  上传皮肤图像
                </h2>
                <div
                  className={`relative border-2 border-dashed rounded-xl transition-all duration-200 cursor-pointer ${
                    isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-secondary/30"
                  }`}
                  style={{ minHeight: imagePreview ? "auto" : "240px" }}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => !imagePreview && fileInputRef.current?.click()}>
                  {imagePreview ? (
                    <div className="relative rounded-xl overflow-hidden">
                      <img src={imagePreview} alt="预览" className="w-full object-cover max-h-64 rounded-xl" />
                      <button
                        onClick={(e) => { e.stopPropagation(); handleReset(); }}
                        className="absolute top-2 right-2 px-2 py-1 rounded-lg text-xs font-medium"
                        style={{ background: "oklch(0.08 0.015 240 / 0.8)", color: "oklch(0.60 0.22 25)" }}>
                        重新上传
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-60 gap-3">
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                        style={{ background: "oklch(0.65 0.20 200 / 0.1)", border: "1px solid oklch(0.65 0.20 200 / 0.3)" }}>
                        <Upload className="w-7 h-7" style={{ color: "oklch(0.65 0.20 200)" }} />
                      </div>
                      <div className="text-center">
                        <p className="font-medium text-foreground">拖拽图片到此处，或点击上传</p>
                        <p className="text-sm text-muted-foreground mt-1">支持 JPG、PNG、WebP，最大 10MB</p>
                      </div>
                    </div>
                  )}
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
                {imagePreview && (
                  <button onClick={() => fileInputRef.current?.click()}
                    className="mt-3 w-full py-2 rounded-lg text-sm border border-border hover:border-primary/50 text-muted-foreground hover:text-foreground transition-colors">
                    更换图片
                  </button>
                )}
              </div>
            </div>

            {/* 症状信息 */}
            <div className="lg:col-span-2">
              <div className="glow-card p-6 h-full">
                <h2 className="font-semibold mb-4 flex items-center gap-2">
                  <Info className="w-4 h-4 text-primary" />
                  补充症状信息（可选）
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">患处部位</label>
                    <div className="flex flex-wrap gap-1.5">
                      {BODY_PARTS.map(part => (
                        <button key={part} onClick={() => setBodyPart(bodyPart === part ? "" : part)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                            bodyPart === part
                              ? "text-primary-foreground"
                              : "border border-border text-muted-foreground hover:border-primary/50"
                          }`}
                          style={bodyPart === part ? { background: "oklch(0.65 0.20 200)" } : {}}>
                          {part}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">发病时长</label>
                    <div className="flex flex-wrap gap-1.5">
                      {DURATIONS.map(d => (
                        <button key={d} onClick={() => setDuration(duration === d ? "" : d)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                            duration === d
                              ? "text-primary-foreground"
                              : "border border-border text-muted-foreground hover:border-primary/50"
                          }`}
                          style={duration === d ? { background: "oklch(0.65 0.20 200)" } : {}}>
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">症状描述</label>
                    <textarea
                      value={userSymptoms}
                      onChange={(e) => setUserSymptoms(e.target.value)}
                      placeholder="描述症状，如：瘙痒、红肿、脱皮、渗液等..."
                      className="w-full px-3 py-2 rounded-lg text-sm resize-none border border-border bg-secondary/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                      rows={4} />
                  </div>
                </div>

                <button
                  onClick={handleAnalyze}
                  disabled={!imagePreview}
                  className={`mt-4 w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                    imagePreview ? "btn-glow-cyan" : "opacity-40 cursor-not-allowed bg-secondary text-muted-foreground"
                  }`}>
                  <Zap className="w-4 h-4" />
                  开始AI分析
                  <ArrowRight className="w-4 h-4" />
                </button>
                {!isAuthenticated && (
                  <p className="text-xs text-muted-foreground text-center mt-2">
                    <a href={getLoginUrl()} className="text-primary hover:underline">登录</a> 后可保存诊断记录
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 分析中 */}
        {step === "analyzing" && (
          <div className="glow-card p-12 text-center">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 pulse-glow"
              style={{ background: "linear-gradient(135deg, oklch(0.65 0.20 200 / 0.2), oklch(0.60 0.22 285 / 0.2))", border: "1px solid oklch(0.65 0.20 200 / 0.4)" }}>
              <Loader2 className="w-10 h-10 animate-spin" style={{ color: "oklch(0.65 0.20 200)" }} />
            </div>
            <h2 className="text-xl font-bold mb-2">AI正在分析中...</h2>
            <p className="text-muted-foreground text-sm mb-8">{progressText}</p>
            <div className="max-w-md mx-auto">
              <div className="flex justify-between text-xs text-muted-foreground mb-2">
                <span>分析进度</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: "oklch(0.16 0.025 240)" }}>
                <div className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progress}%`,
                    background: "linear-gradient(90deg, oklch(0.65 0.20 200), oklch(0.60 0.22 285))",
                    boxShadow: "0 0 10px oklch(0.65 0.20 200 / 0.5)"
                  }} />
              </div>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-4 max-w-sm mx-auto">
              {["VLM分析", "RAG检索", "报告生成"].map((label, i) => (
                <div key={label} className="text-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-1 ${
                    progress > (i + 1) * 33 ? "" : "opacity-40"
                  }`}
                    style={{ background: progress > (i + 1) * 33 ? "oklch(0.65 0.18 155 / 0.2)" : "oklch(0.16 0.025 240)", border: `1px solid ${progress > (i + 1) * 33 ? "oklch(0.65 0.18 155 / 0.5)" : "oklch(0.22 0.025 240)"}` }}>
                    {progress > (i + 1) * 33
                      ? <CheckCircle className="w-4 h-4" style={{ color: "oklch(0.65 0.18 155)" }} />
                      : <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
                  </div>
                  <span className="text-xs text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 分析结果 */}
        {step === "result" && result && (
          <div className="space-y-6">
            {/* 免责声明 - 结果页再次显示 */}
            <div className="disclaimer-banner flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" style={{ color: "oklch(0.75 0.18 75)" }} />
              <p className="text-sm font-semibold" style={{ color: "oklch(0.75 0.18 75)" }}>
                ⚠️ 仅供参考，不替代专业医生诊断 — 如有疑虑请及时就诊皮肤科
              </p>
            </div>

            {/* 主诊断结果 */}
            <div className="grid lg:grid-cols-5 gap-6">
              {/* 图像 + 热力图 */}
              <div className="lg:col-span-2">
                <div className="glow-card p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-sm">图像分析</h3>
                    <button onClick={() => setShowHeatmap(!showHeatmap)}
                      className="text-xs px-2 py-1 rounded border border-border text-muted-foreground hover:border-primary/50 transition-colors">
                      {showHeatmap ? "隐藏" : "显示"}热力图
                    </button>
                  </div>
                  <div className="relative rounded-xl overflow-hidden">
                    <img src={imagePreview!} alt="分析图像" className="w-full object-cover rounded-xl" />
                    {showHeatmap && (
                      <div className="heatmap-overlay" />
                    )}
                    {showHeatmap && (
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-xs font-mono"
                        style={{ background: "oklch(0.08 0.015 240 / 0.8)", color: "oklch(0.65 0.20 200)" }}>
                        Grad-CAM 热力图
                      </div>
                    )}
                  </div>
                  <div className="mt-3 p-3 rounded-lg text-xs text-muted-foreground"
                    style={{ background: "oklch(0.14 0.020 240)" }}>
                    <p className="font-medium text-foreground mb-1">图像所见：</p>
                    <p>{result.imageFindings}</p>
                  </div>
                </div>
              </div>

              {/* 诊断摘要 */}
              <div className="lg:col-span-3 space-y-4">
                <div className="glow-card p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">主要诊断</p>
                      <h2 className="text-2xl font-black gradient-text-cyan">{result.primaryDisease}</h2>
                    </div>
                    <span className={result.severity === "mild" ? "severity-mild" : result.severity === "moderate" ? "severity-moderate" : "severity-severe"}>
                      {SEVERITY_MAP[result.severity]?.label}
                    </span>
                  </div>

                  {/* 置信度 */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground">AI置信度</span>
                      <span className="font-mono font-bold" style={{ color: "oklch(0.65 0.20 200)" }}>
                        {(result.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: "oklch(0.16 0.025 240)" }}>
                      <div className="h-full rounded-full"
                        style={{
                          width: `${result.confidence * 100}%`,
                          background: "linear-gradient(90deg, oklch(0.65 0.20 200), oklch(0.60 0.22 285))",
                          boxShadow: "0 0 8px oklch(0.65 0.20 200 / 0.4)"
                        }} />
                    </div>
                  </div>

                  {/* 候选诊断 */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">鉴别诊断</p>
                    <div className="space-y-2">
                      {result.candidates.map((c, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground w-4">{i + 1}.</span>
                          <div className="flex-1">
                            <div className="flex justify-between text-xs mb-0.5">
                              <span className={i === 0 ? "font-semibold text-foreground" : "text-muted-foreground"}>{c.disease}</span>
                              <span className="font-mono text-muted-foreground">{(c.confidence * 100).toFixed(1)}%</span>
                            </div>
                            <div className="h-1 rounded-full overflow-hidden" style={{ background: "oklch(0.16 0.025 240)" }}>
                              <div className="h-full rounded-full"
                                style={{
                                  width: `${c.confidence * 100}%`,
                                  background: i === 0 ? "oklch(0.65 0.20 200)" : "oklch(0.40 0.05 240)"
                                }} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* RAG知识库标识 */}
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs"
                  style={{ background: "oklch(0.60 0.22 285 / 0.1)", border: "1px solid oklch(0.60 0.22 285 / 0.3)" }}>
                  <Sparkles className="w-3.5 h-3.5" style={{ color: "oklch(0.70 0.20 285)" }} />
                  <span style={{ color: "oklch(0.70 0.20 285)" }}>
                    RAG增强：已检索 {result.knowledgeUsed.length} 条医学知识库条目 · {result.knowledgeUsed.join("、")}
                  </span>
                </div>
              </div>
            </div>

            {/* 结构化诊断报告 */}
            <div className="glow-card p-6">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Brain className="w-5 h-5 text-primary" />
                RAG增强诊断报告
                <span className="text-xs font-normal px-2 py-0.5 rounded font-mono"
                  style={{ background: "oklch(0.65 0.20 200 / 0.1)", color: "oklch(0.65 0.20 200)" }}>
                  基于循证医学知识库
                </span>
              </h3>

              <div className="space-y-3">
                {[
                  { key: "summary", label: "📋 综合摘要", content: result.report.summary },
                  { key: "symptoms", label: "🔍 症状分析", content: result.report.symptoms },
                  { key: "causes", label: "🧬 病因分析", content: result.report.possibleCauses },
                  { key: "treatment", label: "💊 治疗建议", content: result.report.treatmentAdvice },
                  { key: "lifestyle", label: "🌱 生活调整", content: result.report.lifestyleAdvice },
                  { key: "urgency", label: "⏰ 就医建议", content: result.report.urgencyLevel },
                ].map(({ key, label, content }) => (
                  <div key={key} className="rounded-xl overflow-hidden border border-border/50">
                    <button
                      onClick={() => toggleSection(key)}
                      className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium hover:bg-secondary/30 transition-colors text-left">
                      <span>{label}</span>
                      {expandedSection === key ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                    </button>
                    {expandedSection === key && (
                      <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-border/30"
                        style={{ background: "oklch(0.10 0.015 240)" }}>
                        <div className="pt-3">
                          <Streamdown>{content}</Streamdown>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* 参考文献 */}
              {result.report.references && result.report.references.length > 0 && (
                <div className="mt-4 pt-4 border-t border-border/30">
                  <p className="text-xs text-muted-foreground mb-2">📚 参考依据（RAG知识库来源）：</p>
                  <div className="flex flex-wrap gap-2">
                    {result.report.references.map((ref, i) => (
                      <span key={i} className="text-xs px-2 py-0.5 rounded font-mono"
                        style={{ background: "oklch(0.14 0.020 240)", color: "oklch(0.55 0.01 220)", border: "1px solid oklch(0.22 0.025 240)" }}>
                        [{i + 1}] {ref}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 操作按钮 */}
            <div className="flex flex-wrap gap-3">
              <button onClick={handleReset} className="px-6 py-2.5 rounded-xl font-semibold text-sm border border-border hover:border-primary/50 text-muted-foreground hover:text-foreground transition-colors">
                重新诊断
              </button>
              <Link href={`/consult?diagnosisId=${result.diagnosisId}&disease=${encodeURIComponent(result.primaryDisease)}`}>
                <button className="btn-glow-cyan px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2">
                  <Brain className="w-4 h-4" />
                  继续智能问诊
                </button>
              </Link>
              {isAuthenticated && (
                <Link href="/history">
                  <button className="px-6 py-2.5 rounded-xl font-semibold text-sm border border-border hover:border-primary/50 text-muted-foreground hover:text-foreground transition-colors">
                    查看历史记录
                  </button>
                </Link>
              )}
            </div>

            {/* 底部免责声明 */}
            <div className="disclaimer-banner flex items-start gap-3">
              <Shield className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "oklch(0.75 0.18 75)" }} />
              <p className="text-xs" style={{ color: "oklch(0.75 0.18 75)" }}>
                <strong>重要提示：</strong>仅供参考，不替代专业医生诊断。以上分析结果由AI系统生成，基于图像特征和医学知识库，存在一定误差。皮肤疾病诊断需结合临床检查、病史等综合判断，请务必就诊专业皮肤科医生获取正式诊断和治疗方案。
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
