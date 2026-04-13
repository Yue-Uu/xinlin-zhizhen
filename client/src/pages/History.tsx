import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import {
  BookOpen, Calendar, ChevronRight, Clock, ExternalLink,
  FileText, Heart, MessageSquare, Pill, Shield,
  Siren, Stethoscope, TrendingUp, X
} from "lucide-react";

const SEVERITY_CONFIG: Record<string, { label: string; textClass: string; badgeClass: string }> = {
  mild:     { label: "轻度", textClass: "text-emerald-700", badgeClass: "bg-emerald-50 border border-emerald-200 text-emerald-700" },
  moderate: { label: "中度", textClass: "text-amber-700",   badgeClass: "bg-amber-50 border border-amber-200 text-amber-700" },
  severe:   { label: "重度", textClass: "text-red-700",     badgeClass: "bg-red-50 border border-red-200 text-red-700" },
};

function formatDate(date: Date | string) {
  const d = new Date(date);
  return d.toLocaleDateString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit" });
}
function formatTime(date: Date | string) {
  const d = new Date(date);
  return d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
}

type Report = {
  summary?: string;
  symptoms?: string;
  possibleCauses?: string;
  treatmentAdvice?: string;
  lifestyleAdvice?: string;
  urgencyLevel?: string;
  references?: string[];
};

type Diagnosis = {
  id: number;
  imageUrl: string | null;
  primaryDisease: string | null;
  confidence: number | null;
  severity: string | null;
  status: string;
  bodyPart: string | null;
  userSymptoms: string | null;
  duration: string | null;
  candidates: unknown;
  report: unknown;
  createdAt: Date;
};

function DetailModal({ diagnosis, onClose }: { diagnosis: Diagnosis; onClose: () => void }) {
  const sevKey = (diagnosis.severity as keyof typeof SEVERITY_CONFIG) || "mild";
  const sevCfg = SEVERITY_CONFIG[sevKey] || SEVERITY_CONFIG.mild;
  const report = diagnosis.report as Report | null;
  const candidates = diagnosis.candidates as Array<{ disease: string; confidence: number; description?: string }> | null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.45)" }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[88vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center">
              <FileText className="w-4 h-4 text-blue-500" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">{diagnosis.primaryDisease || "诊断详情"}</h3>
              <p className="text-xs text-slate-400">{formatDate(diagnosis.createdAt)} {formatTime(diagnosis.createdAt)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {diagnosis.severity && (
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${sevCfg.badgeClass}`}>
                {sevCfg.label}
              </span>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
            >
              <X className="w-4 h-4 text-slate-500" />
            </button>
          </div>
        </div>

        {/* 内容 */}
        <div className="overflow-y-auto flex-1 p-6 space-y-4">
          {/* 免责声明 */}
          <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl">
            <Shield className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-700">
              <span className="font-semibold">AI医疗判断声明：</span>本平台仅供参考，不替代专业医生诊断。
            </p>
          </div>

          {/* 图像 + 基本信息 */}
          <div className="flex gap-4">
            {diagnosis.imageUrl && (
              <img
                src={diagnosis.imageUrl}
                alt="诊断图像"
                className="w-24 h-24 rounded-xl object-cover border border-slate-200 shrink-0"
              />
            )}
            <div className="flex-1 space-y-2">
              {diagnosis.confidence && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">诊断置信度：</span>
                  <div className="flex items-center gap-2">
                    <div className="w-28 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${(diagnosis.confidence * 100).toFixed(0)}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-blue-600">{(diagnosis.confidence * 100).toFixed(0)}%</span>
                  </div>
                </div>
              )}
              {diagnosis.bodyPart && (
                <p className="text-xs text-slate-500">患处部位：<span className="text-slate-700 font-medium">{diagnosis.bodyPart}</span></p>
              )}
              {diagnosis.duration && (
                <p className="text-xs text-slate-500">病程时长：<span className="text-slate-700 font-medium">{diagnosis.duration}</span></p>
              )}
              {diagnosis.userSymptoms && (
                <p className="text-xs text-slate-500">患者描述：<span className="text-slate-700">{diagnosis.userSymptoms}</span></p>
              )}
            </div>
          </div>

          {/* 鉴别诊断 */}
          {candidates && candidates.length > 0 && (
            <div className="p-4 bg-slate-50 rounded-xl">
              <h4 className="text-xs font-semibold text-slate-600 mb-3 flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5" />鉴别诊断
              </h4>
              <div className="space-y-2">
                {candidates.map((c, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 w-4">{i + 1}</span>
                    <span className="text-sm text-slate-700 flex-1">{c.disease}</span>
                    <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(c.confidence * 100).toFixed(0)}%`,
                          background: i === 0 ? "#3b82f6" : "#94a3b8"
                        }}
                      />
                    </div>
                    <span className="text-xs font-mono w-9 text-right text-slate-500">{(c.confidence * 100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 诊断报告 */}
          {report && (
            <div className="space-y-3">
              {report.summary && (
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                  <div className="text-xs font-semibold text-blue-700 mb-1.5">综合摘要</div>
                  <p className="text-sm text-slate-700 leading-relaxed">{report.summary}</p>
                </div>
              )}
              {[
                { icon: Stethoscope, label: "症状分析", content: report.symptoms, cls: "text-blue-600" },
                { icon: BookOpen,    label: "可能病因", content: report.possibleCauses, cls: "text-purple-600" },
                { icon: Pill,        label: "治疗建议", content: report.treatmentAdvice, cls: "text-emerald-600" },
                { icon: Heart,       label: "生活建议", content: report.lifestyleAdvice, cls: "text-pink-600" },
                { icon: Siren,       label: "就医建议", content: report.urgencyLevel, cls: "text-amber-600" },
              ].filter(item => item.content).map(({ icon: Icon, label, content, cls }) => (
                <div key={label} className="p-3 bg-slate-50 rounded-xl">
                  <div className={`text-xs font-semibold mb-1 flex items-center gap-1.5 ${cls}`}>
                    <Icon className="w-3.5 h-3.5" />{label}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{content}</p>
                </div>
              ))}
              {report.references && report.references.length > 0 && (
                <div className="p-3 bg-slate-50 rounded-xl">
                  <div className="text-xs font-semibold text-slate-500 mb-1.5 flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5" />参考来源
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {report.references.map((ref, i) => (
                      <span key={i} className="text-xs px-2 py-0.5 bg-white border border-slate-200 rounded-full text-slate-500">
                        {ref}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 底部操作 */}
        <div className="p-4 border-t border-slate-100 flex gap-2">
          <Link href="/consult">
            <a className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 transition-colors">
              <MessageSquare className="w-4 h-4" />
              继续问诊
            </a>
          </Link>
          <button
            onClick={onClose}
            className="flex-1 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-200 transition-colors"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}

export default function History() {
  const [selectedDiagnosis, setSelectedDiagnosis] = useState<Diagnosis | null>(null);

  const { data: diagnoses, isLoading } = trpc.diagnosis.list.useQuery(
    { limit: 50 }
  );

  return (
    <div className="min-h-screen" style={{ background: "oklch(0.97 0.005 220)" }}>
      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* 页面标题 */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">皮肤健康档案</h1>
          </div>
          <p className="text-slate-500 text-sm ml-[52px]">查看历史皮肤诊断记录，追踪健康变化趋势</p>
        </div>

        {/* 统计卡片 */}
        {diagnoses && diagnoses.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center shadow-sm">
              <div className="text-2xl font-bold text-blue-500">{diagnoses.length}</div>
              <div className="text-xs text-slate-500 mt-1">累计诊断</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center shadow-sm">
              <div className="text-2xl font-bold text-emerald-500">
                {(diagnoses as Diagnosis[]).filter(d => d.status === "completed").length}
              </div>
              <div className="text-xs text-slate-500 mt-1">已完成</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center shadow-sm">
              <div className="text-2xl font-bold text-red-400">
                {(diagnoses as Diagnosis[]).filter(d => d.severity === "severe").length}
              </div>
              <div className="text-xs text-slate-500 mt-1">需关注</div>
            </div>
          </div>
        )}

        {/* 诊断列表 */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse">
                <div className="flex gap-4">
                  <div className="w-14 h-14 bg-slate-100 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-100 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                    <div className="h-3 bg-slate-100 rounded w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : !diagnoses || diagnoses.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center shadow-sm">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <Stethoscope className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 mb-2">暂无诊断记录</h3>
            <p className="text-slate-400 text-sm mb-6">上传皮肤照片进行AI分析，记录将保存在这里</p>
            <Link href="/skin">
              <a className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 transition-colors">
                <Stethoscope className="w-4 h-4" />
                开始皮肤检测
              </a>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {(diagnoses as Diagnosis[]).map((diagnosis, index) => {
              const sevKey = (diagnosis.severity as keyof typeof SEVERITY_CONFIG) || "mild";
              const sevCfg = SEVERITY_CONFIG[sevKey] || SEVERITY_CONFIG.mild;
              return (
                <div
                  key={diagnosis.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer group"
                  onClick={() => setSelectedDiagnosis(diagnosis)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-400 shrink-0">
                      {(diagnoses as Diagnosis[]).length - index}
                    </div>
                    {diagnosis.imageUrl ? (
                      <img
                        src={diagnosis.imageUrl}
                        alt="诊断图像"
                        className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                        <Stethoscope className="w-6 h-6 text-slate-300" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-semibold text-slate-800 truncate">
                          {diagnosis.primaryDisease || "分析中..."}
                        </span>
                        {diagnosis.severity && (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sevCfg.badgeClass}`}>
                            {sevCfg.label}
                          </span>
                        )}
                        {diagnosis.status === "completed" && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium">
                            已完成
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />{formatDate(diagnosis.createdAt)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />{formatTime(diagnosis.createdAt)}
                        </span>
                        {diagnosis.confidence && (
                          <span className="flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            {(diagnosis.confidence * 100).toFixed(0)}%
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-400 transition-colors shrink-0" />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 快捷入口 */}
        {diagnoses && diagnoses.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link href="/skin">
              <a className="flex items-center gap-3 p-4 bg-white rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-sm transition-all">
                <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Stethoscope className="w-4 h-4 text-blue-500" />
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-700">新建皮肤检测</div>
                  <div className="text-xs text-slate-400">上传皮肤照片分析</div>
                </div>
              </a>
            </Link>
            <Link href="/consult">
              <a className="flex items-center gap-3 p-4 bg-white rounded-xl border border-slate-200 hover:border-teal-300 hover:shadow-sm transition-all">
                <div className="w-9 h-9 bg-teal-50 rounded-lg flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 text-teal-500" />
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-700">AI问诊咨询</div>
                  <div className="text-xs text-slate-400">多轮对话问诊</div>
                </div>
              </a>
            </Link>
          </div>
        )}

        {/* 免责声明 */}
        <div className="mt-6 flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl">
          <Shield className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
          <p className="text-xs text-amber-700">
            <span className="font-semibold">AI医疗判断声明：</span>
            本平台仅供参考，不替代专业医生诊断。历史记录仅作为参考，如有疑问请及时就医。
          </p>
        </div>
      </div>

      {/* 详情弹窗 */}
      {selectedDiagnosis && (
        <DetailModal
          diagnosis={selectedDiagnosis}
          onClose={() => setSelectedDiagnosis(null)}
        />
      )}
    </div>
  );
}
