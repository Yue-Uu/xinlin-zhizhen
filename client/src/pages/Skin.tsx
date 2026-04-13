import { useState, useRef, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  AlertTriangle, Camera, CheckCircle, Info, Loader2,
  Microscope, Shield, Upload, X
} from "lucide-react";
import { Streamdown } from "streamdown";
import { Link } from "wouter";

type AnalyzeState = "idle" | "uploading" | "analyzing" | "done" | "error";

const BODY_PARTS = [
  "面部", "头皮", "颈部", "胸部", "背部", "腹部",
  "手臂", "手部", "腿部", "足部", "其他部位"
];

const SKIN_TIPS = [
  "拍摄时确保光线充足，避免阴影遮挡",
  "尽量近距离拍摄，使皮损清晰可见",
  "保持皮肤清洁，避免化妆品遮盖",
  "如有多处皮损，建议分别上传",
];

export default function Skin() {
  const [analyzeState, setAnalyzeState] = useState<AnalyzeState>("idle");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [bodyPart, setBodyPart] = useState("面部");
  const [duration, setDuration] = useState("");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [result, setResult] = useState<{ report: string; disease: string; severity: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const analyzeSkinMutation = trpc.skin.analyze.useMutation();
  const uploadFileMutation = trpc.imaging.uploadFile.useMutation();

  const SYMPTOM_OPTIONS = ["瘙痒", "疼痛", "灼热感", "脱屑", "渗液", "结痂", "色素变化", "肿胀"];

  const toggleSymptom = (s: string) => {
    setSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const handleFile = useCallback(async (file: File) => {

    if (!file.type.startsWith("image/")) { toast.error("请上传图片文件（JPG/PNG）"); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error("图片大小不能超过10MB"); return; }

    const reader = new FileReader();
    reader.onload = e => setPreviewUrl(e.target?.result as string);
    reader.readAsDataURL(file);
    setResult(null);
    setAnalyzeState("uploading");

    try {
      // 读取图片为base64并上传到服务端
      const fileBase64 = await new Promise<string>((resolve, reject) => {
        const b64reader = new FileReader();
        b64reader.onload = e => {
          const result = e.target?.result as string;
          resolve(result.split(",")[1] || result);
        };
        b64reader.onerror = reject;
        b64reader.readAsDataURL(file);
      });

      const uploadResult = await uploadFileMutation.mutateAsync({
        fileBase64,
        mimeType: file.type,
        fileName: file.name,
      });

      setAnalyzeState("analyzing");
      const analysis = await analyzeSkinMutation.mutateAsync({
        imageUrl: uploadResult.fileUrl,
        bodyPart,
        duration,
        symptoms,
      });
      setResult({ report: analysis.report, disease: analysis.disease, severity: analysis.severity });
      setAnalyzeState("done");
    } catch (err) {
      console.error(err);
      setAnalyzeState("error");
      toast.error("分析失败，请重试");
    }
  }, [bodyPart, duration, symptoms]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleReset = () => {
    setAnalyzeState("idle");
    setPreviewUrl(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const severityColor = (s: string) => {
    if (s.includes("轻")) return { bg: "oklch(0.93 0.040 155)", text: "oklch(0.38 0.16 155)" };
    if (s.includes("中")) return { bg: "oklch(0.96 0.060 75)", text: "oklch(0.42 0.16 75)" };
    return { bg: "oklch(0.95 0.050 25)", text: "oklch(0.42 0.20 25)" };
  };

  return (
    <div className="min-h-screen" style={{ background: "oklch(0.97 0.005 220)" }}>
      <div className="container py-6 max-w-5xl">
        {/* 页头 */}
        <div className="mb-5">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
            <Link href="/" className="hover:underline" style={{ color: "oklch(0.52 0.18 210)" }}>首页</Link>
            <span>/</span>
            <span className="text-gray-800">AI皮肤检测</span>
          </div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5" style={{ color: "oklch(0.15 0.025 240)" }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, oklch(0.50 0.18 280), oklch(0.46 0.20 290))" }}>
              <Microscope className="w-5 h-5 text-white" />
            </div>
            AI皮肤检测
          </h1>
          <p className="text-gray-500 mt-1 text-sm">上传皮肤患处照片，AI结合视觉识别与皮肤科知识库，给出专业病理判断与护理建议</p>
        </div>

        {/* 免责声明 */}
        <div className="disclaimer-banner mb-5 flex items-start gap-2.5">
          <Shield className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "oklch(0.50 0.16 75)" }} />
          <p className="text-sm" style={{ color: "oklch(0.40 0.12 75)" }}>
            <strong>AI医疗判断声明：</strong>本平台仅供参考，不替代专业医生诊断。皮肤病AI识别结果仅作参考，确诊请前往皮肤科就诊。
          </p>
        </div>



        <div className="grid lg:grid-cols-5 gap-5">
          {/* 左侧：上传与信息填写 */}
          <div className="lg:col-span-2 space-y-4">
            {/* 图片上传 */}
            <div className="med-card p-4">
              <label className="block text-sm font-semibold mb-3" style={{ color: "oklch(0.15 0.025 240)" }}>
                上传皮肤照片
              </label>
              {!previewUrl ? (
                <div
                  className={`upload-zone p-6 text-center cursor-pointer ${isDragging ? "drag-over" : ""}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}>
                  <Camera className="w-10 h-10 mx-auto mb-3" style={{ color: "oklch(0.50 0.18 280)" }} />
                  <p className="text-sm font-medium text-gray-700 mb-1">点击或拖拽上传皮肤照片</p>
                  <p className="text-xs text-gray-400">支持 JPG、PNG，最大 10MB</p>
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/png" className="hidden"
                    onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden border border-gray-200">
                  <img src={previewUrl} alt="皮肤照片" className="w-full object-contain max-h-52" />
                  {analyzeState !== "analyzing" && analyzeState !== "uploading" && (
                    <button onClick={handleReset}
                      className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full shadow flex items-center justify-center">
                      <X className="w-3.5 h-3.5 text-gray-500" />
                    </button>
                  )}
                </div>
              )}

              {(analyzeState === "uploading" || analyzeState === "analyzing") && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg mt-3"
                  style={{ background: "oklch(0.93 0.030 280)" }}>
                  <Loader2 className="w-4 h-4 animate-spin" style={{ color: "oklch(0.50 0.18 280)" }} />
                  <span className="text-sm font-medium" style={{ color: "oklch(0.38 0.18 280)" }}>
                    {analyzeState === "uploading" ? "上传中..." : "AI正在分析皮肤状况..."}
                  </span>
                </div>
              )}
            </div>

            {/* 补充信息 */}
            <div className="med-card p-4 space-y-3">
              <h3 className="text-sm font-semibold" style={{ color: "oklch(0.15 0.025 240)" }}>补充信息（提高准确性）</h3>

              <div>
                <label className="text-xs text-gray-500 mb-1 block">患处部位</label>
                <select value={bodyPart} onChange={e => setBodyPart(e.target.value)}
                  className="w-full text-sm rounded-lg border border-gray-200 px-3 py-2 bg-white text-gray-700 focus:outline-none focus:border-blue-400">
                  {BODY_PARTS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-1 block">症状持续时间</label>
                <input type="text" value={duration} onChange={e => setDuration(e.target.value)}
                  placeholder="如：3天、2周、1个月"
                  className="w-full text-sm rounded-lg border border-gray-200 px-3 py-2 bg-white text-gray-700 focus:outline-none focus:border-blue-400" />
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-2 block">伴随症状（可多选）</label>
                <div className="flex flex-wrap gap-1.5">
                  {SYMPTOM_OPTIONS.map(s => (
                    <button key={s} onClick={() => toggleSymptom(s)}
                      className="text-xs px-2.5 py-1 rounded-full border transition-all"
                      style={symptoms.includes(s) ? {
                        background: "oklch(0.93 0.030 280)",
                        color: "oklch(0.38 0.18 280)",
                        borderColor: "oklch(0.75 0.060 280)"
                      } : {
                        background: "white",
                        color: "oklch(0.50 0.015 220)",
                        borderColor: "oklch(0.85 0.010 220)"
                      }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 拍摄建议 */}
            <div className="med-card p-4">
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5" style={{ color: "oklch(0.15 0.025 240)" }}>
                <Info className="w-4 h-4" style={{ color: "oklch(0.52 0.18 210)" }} />
                拍摄建议
              </h3>
              <div className="space-y-1.5">
                {SKIN_TIPS.map((tip, i) => (
                  <div key={i} className="flex items-start gap-1.5 text-xs text-gray-500">
                    <span className="w-4 h-4 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0 mt-0.5"
                      style={{ background: "oklch(0.52 0.18 210)", fontSize: "10px" }}>{i + 1}</span>
                    {tip}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 右侧：分析结果 */}
          <div className="lg:col-span-3">
            {result ? (
              <div className="space-y-4 animate-fade-in-up">
                {/* 诊断结果卡片 */}
                <div className="med-card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-bold text-lg flex items-center gap-2" style={{ color: "oklch(0.15 0.025 240)" }}>
                      <CheckCircle className="w-5 h-5" style={{ color: "oklch(0.45 0.16 155)" }} />
                      AI皮肤病理判断
                    </h2>
                    {result.severity && (() => {
                      const c = severityColor(result.severity);
                      return (
                        <span className="text-xs px-3 py-1 rounded-full font-semibold"
                          style={{ background: c.bg, color: c.text }}>
                          {result.severity}
                        </span>
                      );
                    })()}
                  </div>

                  {result.disease && (
                    <div className="px-4 py-3 rounded-xl mb-4"
                      style={{ background: "oklch(0.93 0.030 280)", border: "1px solid oklch(0.80 0.060 280)" }}>
                      <p className="text-xs font-medium mb-1" style={{ color: "oklch(0.50 0.18 280)" }}>初步判断</p>
                      <p className="text-lg font-bold" style={{ color: "oklch(0.35 0.20 280)" }}>{result.disease}</p>
                    </div>
                  )}

                  <div className="prose prose-sm max-w-none
                    [&_h2]:text-gray-800 [&_h2]:font-bold [&_h2]:text-base [&_h2]:mt-4 [&_h2]:mb-2
                    [&_h3]:text-gray-700 [&_h3]:font-semibold [&_h3]:text-sm [&_h3]:mt-3 [&_h3]:mb-1.5
                    [&_strong]:text-gray-900 [&_p]:text-gray-600 [&_li]:text-gray-600
                    [&_blockquote]:border-l-purple-300 [&_blockquote]:bg-purple-50 [&_blockquote]:rounded-r-lg">
                    <Streamdown>{result.report}</Streamdown>
                  </div>
                </div>

                {/* 免责声明 */}
                <div className="disclaimer-banner flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "oklch(0.50 0.16 75)" }} />
                  <p className="text-sm" style={{ color: "oklch(0.40 0.12 75)" }}>
                    <strong>AI医疗判断声明：</strong>本平台仅供参考，不替代专业医生诊断。皮肤病确诊需要皮肤科医生面诊，请勿仅凭AI结果自行用药。
                  </p>
                </div>

                <button onClick={handleReset}
                  className="w-full py-2.5 rounded-xl text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
                  重新检测
                </button>
              </div>
            ) : (
              <div className="med-card p-10 text-center h-full flex flex-col items-center justify-center min-h-80">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: "oklch(0.93 0.030 280)" }}>
                  <Microscope className="w-8 h-8" style={{ color: "oklch(0.50 0.18 280)" }} />
                </div>
                <h3 className="font-bold text-lg mb-2" style={{ color: "oklch(0.15 0.025 240)" }}>
                  上传皮肤照片开始检测
                </h3>
                <p className="text-gray-500 text-sm max-w-xs leading-relaxed">
                  上传皮肤患处照片，AI将结合视觉识别与皮肤科医学知识库，给出专业的病理判断与护理建议
                </p>
                <div className="mt-6 grid grid-cols-2 gap-2 w-full max-w-xs text-xs text-gray-400">
                  {["湿疹", "痤疮", "银屑病", "荨麻疹", "皮炎", "癣症"].map(d => (
                    <div key={d} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-50">
                      <CheckCircle className="w-3.5 h-3.5" style={{ color: "oklch(0.50 0.18 280)" }} />
                      {d}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
