import { Link } from "wouter";
import {
  Activity, ArrowRight, BookOpen, CheckCircle, ClipboardList,
  Heart, MessageCircle, Microscope, Scan, Shield, Star, Users, Zap
} from "lucide-react";

const FEATURES = [
  {
    icon: MessageCircle,
    title: "AI智能问诊",
    desc: "基于大语言模型的引导式问诊系统，AI主动追问症状、病程、用药史，全面了解您的健康状况后给出专业医学建议。",
    color: "oklch(0.52 0.18 210)",
    bg: "oklch(0.92 0.040 210)",
    href: "/consult",
    tag: "多轮对话"
  },
  {
    icon: Scan,
    title: "AI影像识别",
    desc: "上传体检报告、病理报告图片或PDF，AI逐项解读各项指标，标注异常项目，提供专业的医学解读与就医建议。",
    color: "oklch(0.45 0.18 165)",
    bg: "oklch(0.93 0.040 155)",
    href: "/imaging",
    tag: "多模态分析"
  },
  {
    icon: Microscope,
    title: "AI皮肤检测",
    desc: "上传皮肤患处照片，AI结合视觉大模型与皮肤科知识库，识别皮肤病类型、严重程度，提供针对性护理与治疗建议。",
    color: "oklch(0.50 0.18 280)",
    bg: "oklch(0.93 0.030 280)",
    href: "/skin",
    tag: "视觉识别"
  },
  {
    icon: BookOpen,
    title: "医学百科",
    desc: "涵盖100+常见病症的专业医学知识库，从感冒发烧到慢性病，每个病症包含病因、症状、治疗方案与预防建议。",
    color: "oklch(0.50 0.16 75)",
    bg: "oklch(0.96 0.050 75)",
    href: "/encyclopedia",
    tag: "112+病症"
  },
  {
    icon: ClipboardList,
    title: "健康档案",
    desc: "自动保存每次皮肤检测记录，形成个人皮肤健康时间线，支持历史记录查看与对比分析，随时了解健康变化趋势。",
    color: "oklch(0.48 0.18 340)",
    bg: "oklch(0.95 0.030 340)",
    href: "/history",
    tag: "历史追踪"
  },
];

const STATS = [
  { value: "112+", label: "医学病症收录", icon: BookOpen },
  { value: "5大", label: "AI核心功能", icon: Heart },
  { value: "24/7", label: "全天候服务", icon: Zap },
  { value: "专业", label: "医学知识支撑", icon: Star },
];

const HOW_IT_WORKS = [
  { step: "01", title: "选择功能", desc: "根据您的需求选择AI问诊、影像识别、皮肤检测或医学百科" },
  { step: "02", title: "提供信息", desc: "描述症状或上传图片/报告，AI将引导您提供完整的健康信息" },
  { step: "03", title: "获取建议", desc: "AI结合医学知识库，给出专业、结构化的医学分析与建议" },
  { step: "04", title: "就医参考", desc: "将AI分析结果作为就医参考，必要时请前往专业医疗机构确诊" },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero区 */}
      <section className="relative overflow-hidden py-20 md:py-28"
        style={{ background: "linear-gradient(135deg, oklch(0.97 0.012 210) 0%, oklch(0.99 0.004 220) 50%, oklch(0.97 0.010 195) 100%)" }}>
        {/* 背景装饰 */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-20"
            style={{ background: "radial-gradient(circle, oklch(0.52 0.18 210 / 0.3), transparent 70%)", transform: "translate(30%, -30%)" }} />
          <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-15"
            style={{ background: "radial-gradient(circle, oklch(0.48 0.20 220 / 0.3), transparent 70%)", transform: "translate(-30%, 30%)" }} />
        </div>

        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center">
            {/* 徽章 */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium mb-6"
              style={{ background: "oklch(0.92 0.040 210)", color: "oklch(0.38 0.18 210)", border: "1px solid oklch(0.80 0.060 210)" }}>
              <Activity className="w-4 h-4" />
              杏林智诊 · AI驱动的智能医疗健康服务平台
            </div>

            {/* 主标题 */}
            <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight" style={{ color: "oklch(0.15 0.025 240)" }}>
              杏林智诊
              <span className="block text-2xl md:text-3xl font-semibold mt-2" style={{
                background: "linear-gradient(135deg, oklch(0.45 0.20 210), oklch(0.52 0.18 210))",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
              }}>您的AI智能医疗健康助手</span>
            </h1>

            <p className="text-lg md:text-xl mb-10 leading-relaxed" style={{ color: "oklch(0.40 0.020 230)" }}>
              融合大语言模型与多模态视觉AI，提供专业的问诊对话、影像报告解读、皮肤病识别与医学知识查询服务。
            </p>

            {/* CTA按钮 */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/consult">
                <button className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-base font-semibold text-white transition-all shadow-lg"
                  style={{ background: "linear-gradient(135deg, oklch(0.52 0.18 210), oklch(0.48 0.20 220))", boxShadow: "0 4px 20px oklch(0.52 0.18 210 / 0.35)" }}>
                  <MessageCircle className="w-5 h-5" />
                  立即AI问诊
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="/encyclopedia">
                <button className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-base font-semibold transition-all border-2"
                  style={{ color: "oklch(0.52 0.18 210)", borderColor: "oklch(0.52 0.18 210)", background: "white" }}>
                  <BookOpen className="w-5 h-5" />
                  查阅医学百科
                </button>
              </Link>
            </div>

            {/* 免责声明 */}
            <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
              style={{ background: "oklch(0.97 0.025 75)", border: "1px solid oklch(0.85 0.060 75)", color: "oklch(0.42 0.14 75)" }}>
              <Shield className="w-4 h-4 flex-shrink-0" />
              <span><strong>AI医疗判断声明：</strong>本平台仅供参考，不替代专业医生诊断</span>
            </div>
          </div>
        </div>
      </section>

      {/* 统计数据 */}
      <section className="py-12 bg-white border-y border-gray-100">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map(({ value, label, icon: Icon }) => (
              <div key={label} className="text-center">
                <div className="w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center"
                  style={{ background: "oklch(0.92 0.040 210)" }}>
                  <Icon className="w-5 h-5" style={{ color: "oklch(0.52 0.18 210)" }} />
                </div>
                <div className="text-2xl font-black mb-1" style={{ color: "oklch(0.52 0.18 210)" }}>{value}</div>
                <div className="text-sm text-gray-500">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 四大功能 */}
      <section className="py-20" style={{ background: "oklch(0.97 0.005 220)" }}>
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3" style={{ color: "oklch(0.15 0.025 240)" }}>五大核心功能</h2>
            <p className="text-gray-500 text-lg">专业AI技术，覆盖您的全方位健康需求</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc, color, bg, href, tag }) => (
              <Link key={href} href={href} className="no-underline">
                <div className="med-card p-6 h-full cursor-pointer group">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: bg }}>
                      <Icon className="w-6 h-6" style={{ color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-bold text-lg" style={{ color: "oklch(0.15 0.025 240)" }}>{title}</h3>
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ background: bg, color }}>
                          {tag}
                        </span>
                      </div>
                      <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
                      <div className="flex items-center gap-1 mt-3 text-sm font-medium group-hover:gap-2 transition-all"
                        style={{ color }}>
                        立即使用 <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 使用流程 */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3" style={{ color: "oklch(0.15 0.025 240)" }}>如何使用</h2>
            <p className="text-gray-500 text-lg">简单四步，获取专业医学建议</p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map(({ step, title, desc }, i) => (
              <div key={step} className="relative text-center">
                {i < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5"
                    style={{ background: "linear-gradient(90deg, oklch(0.52 0.18 210 / 0.3), oklch(0.52 0.18 210 / 0.1))" }} />
                )}
                <div className="relative inline-flex w-16 h-16 rounded-2xl items-center justify-center mb-4 font-black text-xl text-white"
                  style={{ background: "linear-gradient(135deg, oklch(0.52 0.18 210), oklch(0.48 0.20 220))" }}>
                  {step}
                </div>
                <h3 className="font-bold mb-2" style={{ color: "oklch(0.15 0.025 240)" }}>{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 安全与合规 */}
      <section className="py-16" style={{ background: "oklch(0.97 0.005 220)" }}>
        <div className="container">
          <div className="max-w-3xl mx-auto">
            <div className="med-card p-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: "oklch(0.96 0.050 75)" }}>
                  <Shield className="w-6 h-6" style={{ color: "oklch(0.50 0.16 75)" }} />
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-3" style={{ color: "oklch(0.15 0.025 240)" }}>
                    医疗伦理与安全声明
                  </h3>
                  <div className="space-y-2 text-sm text-gray-600 leading-relaxed">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "oklch(0.45 0.16 155)" }} />
                      <span><strong>AI医疗判断声明：</strong>本平台仅供参考，不替代专业医生诊断。所有AI分析结果仅作为健康参考，不构成医疗诊断。</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "oklch(0.45 0.16 155)" }} />
                      <span>如有健康问题，请及时前往正规医疗机构就诊，遵从执业医师的专业意见。</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "oklch(0.45 0.16 155)" }} />
                      <span>本平台不收集、存储或分享您的个人医疗信息，保护用户隐私安全。</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "oklch(0.45 0.16 155)" }} />
                      <span>紧急情况请立即拨打急救电话 <strong>120</strong>，或前往最近的急诊科就医。</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 底部CTA */}
      <section className="py-16 bg-white">
        <div className="container text-center">
          <h2 className="text-2xl font-bold mb-3" style={{ color: "oklch(0.15 0.025 240)" }}>
            开始您的智能健康之旅
          </h2>
          <p className="text-gray-500 mb-8">选择适合您的服务，获取专业医学建议</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {FEATURES.map(({ icon: Icon, title, href, color, bg }) => (
              <Link key={href} href={href} className="no-underline">
                <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium border transition-all hover:shadow-md"
                  style={{ background: bg, color, borderColor: `${color}40` }}>
                  <Icon className="w-4 h-4" />{title}
                </button>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-gray-200 bg-white">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: "oklch(0.52 0.18 210)" }}>
                <Heart className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-gray-800">杏林智诊</span>
              <span className="text-gray-400 text-sm">AI智能医疗健康平台</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Users className="w-3.5 h-3.5" />
              <span>AI医疗判断声明：本平台仅供参考，不替代专业医生诊断</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
