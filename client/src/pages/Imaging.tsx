import { useState, useRef, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  AlertCircle, AlertTriangle, CheckCircle, ChevronDown, ChevronRight,
  FileText, Info, Loader2, Scan, Shield, Upload, X, ZoomIn
} from "lucide-react";
import { Streamdown } from "streamdown";
import { Link } from "wouter";

type UploadState = "idle" | "uploading" | "analyzing" | "done" | "error";

const REPORT_TYPES = [
  { value: "blood", label: "血常规报告" },
  { value: "urine", label: "尿常规报告" },
  { value: "biochemistry", label: "生化检查报告" },
  { value: "ecg", label: "心电图报告" },
  { value: "xray", label: "X光/CT报告" },
  { value: "mri", label: "MRI报告" },
  { value: "ultrasound", label: "超声/B超报告" },
  { value: "pathology", label: "病理报告" },
  { value: "other", label: "其他体检报告" },
];

export default function Imaging() {
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [fileType, setFileType] = useState<"image" | "pdf">("image");
  const [reportType, setReportType] = useState("blood");
  const [isDragging, setIsDragging] = useState(false);
  const [result, setResult] = useState<{ report: string; summary: string } | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const analyzeImageMutation = trpc.imaging.analyze.useMutation();
  const uploadFileMutation = trpc.imaging.uploadFile.useMutation();

  const handleFile = useCallback(async (file: File) => {


    const isImage = file.type.startsWith("image/");
    const isPdf = file.type === "application/pdf";
    if (!isImage && !isPdf) { toast.error("请上传图片（JPG/PNG）或PDF文件"); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error("文件大小不能超过10MB"); return; }

    setFileName(file.name);
    setFileType(isImage ? "image" : "pdf");
    setResult(null);
    setUploadState("uploading");

    if (isImage) {
      const reader = new FileReader();
      reader.onload = e => setPreviewUrl(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }

    try {
      // 读取文件为base64并上传到服务端
      const fileBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = e => {
          const result = e.target?.result as string;
          // 移除 data:xxx;base64, 前缀
          resolve(result.split(",")[1] || result);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const uploadResult = await uploadFileMutation.mutateAsync({
        fileBase64,
        mimeType: file.type,
        fileName: file.name,
      });

      setUploadState("analyzing");

      // 调用AI分析
      const analysis = await analyzeImageMutation.mutateAsync({
        fileUrl: uploadResult.fileUrl,
        fileType: isImage ? "image" : "pdf",
        reportType,
        fileName: file.name,
      });

      setResult({ report: analysis.report, summary: analysis.summary });
      setUploadState("done");
    } catch (err) {
      console.error(err);
      setUploadState("error");
      toast.error("分析失败，请重试");
    }
  }, [reportType]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleReset = () => {
    setUploadState("idle");
    setPreviewUrl(null);
    setFileName("");
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const toggleSection = (key: string) => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen" style={{ background: "oklch(0.97 0.005 220)" }}>
      <div className="container py-6 max-w-5xl">
        {/* 页头 */}
        <div className="mb-5">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
            <Link href="/" className="hover:underline" style={{ color: "oklch(0.52 0.18 210)" }}>首页</Link>
            <span>/</span>
            <span className="text-gray-800">AI影像识别</span>
          </div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5" style={{ color: "oklch(0.15 0.025 240)" }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, oklch(0.45 0.18 165), oklch(0.42 0.20 175))" }}>
              <Scan className="w-5 h-5 text-white" />
            </div>
            AI影像识别
          </h1>
          <p className="text-gray-500 mt-1 text-sm">上传体检报告、病理报告图片或PDF，AI逐项解读各项指标，提供专业医学建议</p>
        </div>

        {/* 免责声明 */}
        <div className="disclaimer-banner mb-5 flex items-start gap-2.5">
          <Shield className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "oklch(0.50 0.16 75)" }} />
          <p className="text-sm" style={{ color: "oklch(0.40 0.12 75)" }}>
            <strong>AI医疗判断声明：</strong>本平台仅供参考，不替代专业医生诊断。报告解读结果仅作参考，请以医院正式诊断为准。
          </p>
        </div>



        <div className="grid lg:grid-cols-5 gap-5">
          {/* 左侧：上传区 */}
          <div className="lg:col-span-2 space-y-4">
            {/* 报告类型选择 */}
            <div className="med-card p-4">
              <label className="block text-sm font-semibold mb-2" style={{ color: "oklch(0.15 0.025 240)" }}>
                报告类型
              </label>
              <select
                value={reportType}
                onChange={e => setReportType(e.target.value)}
                className="w-full text-sm rounded-lg border border-gray-200 px-3 py-2 focus:outline-none focus:border-blue-400 bg-white text-gray-700">
                {REPORT_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            {/* 上传区域 */}
            <div className="med-card p-4">
              <label className="block text-sm font-semibold mb-3" style={{ color: "oklch(0.15 0.025 240)" }}>
                上传报告文件
              </label>

              {uploadState === "idle" ? (
                <div
                  className={`upload-zone p-6 text-center cursor-pointer ${isDragging ? "drag-over" : ""}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}>
                  <Upload className="w-10 h-10 mx-auto mb-3" style={{ color: "oklch(0.52 0.18 210)" }} />
                  <p className="text-sm font-medium text-gray-700 mb-1">点击或拖拽上传</p>
                  <p className="text-xs text-gray-400">支持 JPG、PNG、PDF，最大 10MB</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    className="hidden"
                    onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  {/* 文件预览 */}
                  <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                    {previewUrl ? (
                      <img src={previewUrl} alt="报告预览" className="w-full object-contain max-h-48" />
                    ) : (
                      <div className="flex items-center justify-center h-32 gap-3">
                        <FileText className="w-8 h-8" style={{ color: "oklch(0.45 0.18 165)" }} />
                        <div>
                          <p className="text-sm font-medium text-gray-700">{fileName}</p>
                          <p className="text-xs text-gray-400">PDF文档</p>
                        </div>
                      </div>
                    )}
                    {uploadState !== "analyzing" && uploadState !== "uploading" && (
                      <button onClick={handleReset}
                        className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full shadow flex items-center justify-center hover:bg-red-50">
                        <X className="w-3.5 h-3.5 text-gray-500" />
                      </button>
                    )}
                  </div>

                  {/* 状态 */}
                  {(uploadState === "uploading" || uploadState === "analyzing") && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg"
                      style={{ background: "oklch(0.92 0.040 210)" }}>
                      <Loader2 className="w-4 h-4 animate-spin" style={{ color: "oklch(0.52 0.18 210)" }} />
                      <span className="text-sm font-medium" style={{ color: "oklch(0.38 0.18 210)" }}>
                        {uploadState === "uploading" ? "正在上传文件..." : "AI正在分析报告，请稍候..."}
                      </span>
                    </div>
                  )}
                  {uploadState === "done" && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg"
                      style={{ background: "oklch(0.93 0.040 155)" }}>
                      <CheckCircle className="w-4 h-4" style={{ color: "oklch(0.45 0.16 155)" }} />
                      <span className="text-sm font-medium" style={{ color: "oklch(0.38 0.16 155)" }}>分析完成</span>
                    </div>
                  )}
                  {uploadState === "error" && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg"
                      style={{ background: "oklch(0.95 0.050 25)" }}>
                      <AlertCircle className="w-4 h-4" style={{ color: "oklch(0.45 0.20 25)" }} />
                      <span className="text-sm font-medium" style={{ color: "oklch(0.38 0.20 25)" }}>分析失败，请重试</span>
                    </div>
                  )}

                  {uploadState === "done" || uploadState === "error" ? (
                    <button onClick={handleReset}
                      className="w-full py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
                      重新上传
                    </button>
                  ) : null}
                </div>
              )}
            </div>

            {/* 使用说明 */}
            <div className="med-card p-4">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5" style={{ color: "oklch(0.15 0.025 240)" }}>
                <Info className="w-4 h-4" style={{ color: "oklch(0.52 0.18 210)" }} />
                使用说明
              </h3>
              <div className="space-y-2 text-xs text-gray-500">
                <p>1. 选择对应的报告类型</p>
                <p>2. 上传清晰的报告图片或PDF</p>
                <p>3. AI将逐项解读各项指标含义</p>
                <p>4. 标注异常项目并给出建议</p>
                <p className="text-orange-500 font-medium">⚠ 请确保上传的报告图片清晰可读</p>
              </div>
            </div>
          </div>

          {/* 右侧：分析结果 */}
          <div className="lg:col-span-3">
            {result ? (
              <div className="space-y-4 animate-fade-in-up">
                {/* 摘要 */}
                <div className="med-card p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: "oklch(0.93 0.040 155)" }}>
                      <CheckCircle className="w-4 h-4" style={{ color: "oklch(0.45 0.16 155)" }} />
                    </div>
                    <h2 className="font-bold text-lg" style={{ color: "oklch(0.15 0.025 240)" }}>报告解读摘要</h2>
                  </div>
                  <div className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-xl p-4">
                    <Streamdown>{result.summary}</Streamdown>
                  </div>
                </div>

                {/* 详细报告 */}
                <div className="med-card p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: "oklch(0.92 0.040 210)" }}>
                      <FileText className="w-4 h-4" style={{ color: "oklch(0.52 0.18 210)" }} />
                    </div>
                    <h2 className="font-bold text-lg" style={{ color: "oklch(0.15 0.025 240)" }}>详细分析报告</h2>
                  </div>
                  <div className="prose prose-sm max-w-none text-gray-700
                    [&_h2]:text-gray-800 [&_h2]:font-bold [&_h2]:text-base [&_h2]:mt-4 [&_h2]:mb-2
                    [&_h3]:text-gray-700 [&_h3]:font-semibold [&_h3]:text-sm [&_h3]:mt-3 [&_h3]:mb-1.5
                    [&_strong]:text-gray-900 [&_p]:text-gray-600 [&_li]:text-gray-600
                    [&_blockquote]:border-l-blue-300 [&_blockquote]:bg-blue-50 [&_blockquote]:rounded-r-lg [&_blockquote]:py-1
                    [&_table]:w-full [&_th]:bg-gray-100 [&_th]:text-gray-700 [&_td]:border-gray-200">
                    <Streamdown>{result.report}</Streamdown>
                  </div>
                </div>

                {/* 免责声明 */}
                <div className="disclaimer-banner flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "oklch(0.50 0.16 75)" }} />
                  <p className="text-sm" style={{ color: "oklch(0.40 0.12 75)" }}>
                    <strong>AI医疗判断声明：</strong>本平台仅供参考，不替代专业医生诊断。以上分析结果仅供参考，请以医院正式诊断和医生建议为准。如有异常指标，请及时就医。
                  </p>
                </div>
              </div>
            ) : (
              <div className="med-card p-10 text-center h-full flex flex-col items-center justify-center min-h-80">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: "oklch(0.93 0.040 155)" }}>
                  <Scan className="w-8 h-8" style={{ color: "oklch(0.45 0.18 165)" }} />
                </div>
                <h3 className="font-bold text-lg mb-2" style={{ color: "oklch(0.15 0.025 240)" }}>
                  上传报告开始分析
                </h3>
                <p className="text-gray-500 text-sm max-w-xs leading-relaxed">
                  上传您的体检报告或病理报告，AI将逐项解读各项指标，标注异常项目，提供专业的医学建议
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3 w-full max-w-xs text-xs text-gray-400">
                  {["血常规", "生化检查", "CT/X光", "病理报告", "心电图", "B超报告"].map(t => (
                    <div key={t} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-50">
                      <CheckCircle className="w-3.5 h-3.5" style={{ color: "oklch(0.45 0.16 155)" }} />
                      {t}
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
