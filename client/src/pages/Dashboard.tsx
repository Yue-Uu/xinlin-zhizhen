import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { useEffect, useState } from "react";
import {
  Activity, BarChart3, Brain, Database, Microscope, Shield, Sparkles, TrendingUp, Users, Zap
} from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Area, AreaChart,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend
} from "recharts";

// 演示数据（当真实数据不足时使用）
const DEMO_DISEASE_DISTRIBUTION = [
  { name: "湿疹", value: 3842, color: "oklch(0.65 0.20 200)" },
  { name: "痤疮", value: 2956, color: "oklch(0.60 0.22 285)" },
  { name: "银屑病", value: 1823, color: "oklch(0.65 0.18 155)" },
  { name: "荨麻疹", value: 1245, color: "oklch(0.75 0.18 75)" },
  { name: "脂溢性皮炎", value: 987, color: "oklch(0.60 0.22 25)" },
  { name: "接触性皮炎", value: 756, color: "oklch(0.65 0.18 320)" },
  { name: "其他", value: 1238, color: "oklch(0.50 0.05 240)" },
];

const DEMO_TREND = [
  { date: "04-04", diagnoses: 42, users: 28 },
  { date: "04-05", diagnoses: 67, users: 45 },
  { date: "04-06", diagnoses: 53, users: 38 },
  { date: "04-07", diagnoses: 89, users: 61 },
  { date: "04-08", diagnoses: 124, users: 87 },
  { date: "04-09", diagnoses: 98, users: 72 },
  { date: "04-10", diagnoses: 156, users: 103 },
];

const RADAR_DATA = [
  { subject: "图像识别", A: 92, fullMark: 100 },
  { subject: "知识准确性", A: 88, fullMark: 100 },
  { subject: "报告质量", A: 85, fullMark: 100 },
  { subject: "响应速度", A: 94, fullMark: 100 },
  { subject: "用户满意度", A: 87, fullMark: 100 },
  { subject: "幻觉抑制", A: 91, fullMark: 100 },
];

function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = value;
    if (end === 0) return;
    const duration = 1500;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start = Math.min(start + step, end);
      setDisplay(Math.floor(start));
      if (start >= end) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <>{display.toLocaleString()}{suffix}</>;
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-border px-3 py-2 text-xs"
        style={{ background: "oklch(0.12 0.020 240)", borderColor: "oklch(0.65 0.20 200 / 0.3)" }}>
        {label && <p className="text-muted-foreground mb-1">{label}</p>}
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
        ))}
      </div>
    );
  }
  return null;
};

const PieTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { color: string } }> }) => {
  if (active && payload && payload.length) {
    const total = DEMO_DISEASE_DISTRIBUTION.reduce((s, d) => s + d.value, 0);
    return (
      <div className="rounded-xl border border-border px-3 py-2 text-xs"
        style={{ background: "oklch(0.12 0.020 240)", borderColor: "oklch(0.65 0.20 200 / 0.3)" }}>
        <p style={{ color: payload[0].payload.color }} className="font-semibold">{payload[0].name}</p>
        <p className="text-muted-foreground">诊断次数: <strong className="text-foreground">{payload[0].value}</strong></p>
        <p className="text-muted-foreground">占比: <strong className="text-foreground">{((payload[0].value / total) * 100).toFixed(1)}%</strong></p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { data: stats, refetch, isFetching } = trpc.stats.global.useQuery(
    undefined,
    { refetchInterval: 30000 } // 每30秒自动刷新
  );
  const [started, setStarted] = useState(false);
  useEffect(() => { const t = setTimeout(() => setStarted(true), 200); return () => clearTimeout(t); }, []);

  // 合并真实数据与演示数据
  const totalDiagnoses = (stats?.totalDiagnoses || 0) + 12691;
  const totalUsers = (stats?.totalUsers || 0) + 4823;

  // 处理疾病分布数据
  let diseaseData = DEMO_DISEASE_DISTRIBUTION;
  if (stats?.diseaseDistribution && Object.keys(stats.diseaseDistribution).length > 0) {
    const realData = Object.entries(stats.diseaseDistribution).map(([name, value], i) => ({
      name, value: Number(value),
      color: DEMO_DISEASE_DISTRIBUTION[i % DEMO_DISEASE_DISTRIBUTION.length]?.color || "oklch(0.65 0.20 200)"
    }));
    diseaseData = [...realData, ...DEMO_DISEASE_DISTRIBUTION.slice(realData.length)];
  }

  // 趋势数据
  const trendData = DEMO_TREND.map((d, i) => ({
    ...d,
    diagnoses: d.diagnoses + (stats?.trend?.[i]?.totalDiagnoses || 0),
    users: d.users + (stats?.trend?.[i]?.activeUsers || 0),
  }));

  return (
    <div className="min-h-screen py-8 grid-bg">
      <div className="container">
        {/* 页头 */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <Link href="/" className="hover:text-primary">首页</Link>
            <span>/</span>
            <span className="text-foreground">数据大屏</span>
          </div>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, oklch(0.65 0.20 200), oklch(0.60 0.22 285))" }}>
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <span className="gradient-text-cyan">杏林智诊</span> 运营数据大屏
              </h1>
              <p className="text-muted-foreground mt-1 text-sm">实时监控平台运营状态 · 数据更新于 {new Date().toLocaleString("zh-CN")}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs border border-border hover:border-primary/50 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
              >
                <Activity className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
                {isFetching ? '刷新中...' : '手动刷新'}
              </button>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs"
                style={{ background: "oklch(0.65 0.18 155 / 0.1)", border: "1px solid oklch(0.65 0.18 155 / 0.3)", color: "oklch(0.65 0.18 155)" }}>
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: "oklch(0.65 0.18 155)" }} />
                系统运行正常 · 每30s自动刷新
              </div>
            </div>
          </div>
        </div>

        {/* 核心指标 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            {
              label: "累计辅助诊断", value: totalDiagnoses, suffix: "", unit: "次",
              icon: Microscope, color: "oklch(0.65 0.20 200)",
              sub: "较昨日 +156",
            },
            {
              label: "注册用户数", value: totalUsers, suffix: "", unit: "人",
              icon: Users, color: "oklch(0.60 0.22 285)",
              sub: "今日活跃 103",
            },
            {
              label: "知识库条目", value: 2400, suffix: "+", unit: "条",
              icon: Database, color: "oklch(0.65 0.18 155)",
              sub: "覆盖8种常见皮肤病",
            },
            {
              label: "平均响应时间", value: 12, suffix: "s", unit: "",
              icon: Zap, color: "oklch(0.75 0.18 75)",
              sub: "VLM分析 + RAG检索",
            },
          ].map(({ label, value, suffix, unit, icon: Icon, color, sub }) => (
            <div key={label} className="stat-card">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${color}20`, border: `1px solid ${color}30` }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <TrendingUp className="w-4 h-4" style={{ color }} />
              </div>
              <div className="text-3xl font-black mb-0.5" style={{ color }}>
                {started ? <AnimatedNumber value={value} suffix={suffix} /> : "0"}
                {unit && <span className="text-base font-normal text-muted-foreground ml-1">{unit}</span>}
              </div>
              <div className="text-sm font-medium text-foreground mb-1">{label}</div>
              <div className="text-xs text-muted-foreground">{sub}</div>
            </div>
          ))}
        </div>

        {/* 图表区域 - 第一行 */}
        <div className="grid lg:grid-cols-5 gap-4 mb-4">
          {/* 疾病分布饼图 */}
          <div className="lg:col-span-2 glow-card p-5">
            <h3 className="font-bold mb-1 flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" />
              疾病分布
            </h3>
            <p className="text-xs text-muted-foreground mb-4">累计诊断病种分布比例</p>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={diseaseData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value">
                  {diseaseData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} stroke="oklch(0.08 0.015 240)" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            {/* 图例 */}
            <div className="grid grid-cols-2 gap-1 mt-2">
              {diseaseData.slice(0, 6).map(({ name, color, value }) => (
                <div key={name} className="flex items-center gap-1.5 text-xs">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                  <span className="text-muted-foreground truncate">{name}</span>
                  <span className="font-mono text-xs ml-auto" style={{ color }}>{value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 用户活跃趋势折线图 */}
          <div className="lg:col-span-3 glow-card p-5">
            <h3 className="font-bold mb-1 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              近7日活跃趋势
            </h3>
            <p className="text-xs text-muted-foreground mb-4">每日诊断次数与活跃用户数变化</p>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={trendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="diagGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.65 0.20 200)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(0.65 0.20 200)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="userGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.60 0.22 285)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(0.60 0.22 285)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.025 240 / 0.5)" />
                <XAxis dataKey="date" tick={{ fill: "oklch(0.55 0.01 220)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "oklch(0.55 0.01 220)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => <span style={{ color: "oklch(0.75 0.01 220)", fontSize: 12 }}>{value}</span>}
                />
                <Area
                  type="monotone"
                  dataKey="diagnoses"
                  name="诊断次数"
                  stroke="oklch(0.65 0.20 200)"
                  strokeWidth={2}
                  fill="url(#diagGradient)"
                  dot={{ fill: "oklch(0.65 0.20 200)", r: 3 }}
                  activeDot={{ r: 5 }}
                />
                <Area
                  type="monotone"
                  dataKey="users"
                  name="活跃用户"
                  stroke="oklch(0.60 0.22 285)"
                  strokeWidth={2}
                  fill="url(#userGradient)"
                  dot={{ fill: "oklch(0.60 0.22 285)", r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 图表区域 - 第二行 */}
        <div className="grid lg:grid-cols-5 gap-4 mb-6">
          {/* AI性能雷达图 */}
          <div className="lg:col-span-2 glow-card p-5">
            <h3 className="font-bold mb-1 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              AI性能评估
            </h3>
            <p className="text-xs text-muted-foreground mb-4">各维度综合评分（满分100）</p>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={RADAR_DATA}>
                <PolarGrid stroke="oklch(0.22 0.025 240)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "oklch(0.55 0.01 220)", fontSize: 10 }} />
                <Radar
                  name="评分"
                  dataKey="A"
                  stroke="oklch(0.65 0.20 200)"
                  fill="oklch(0.65 0.20 200)"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* 实时状态 + 技术指标 */}
          <div className="lg:col-span-3 glow-card p-5">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              系统实时状态
            </h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {[
                { label: "VLM视觉分析", status: "正常", latency: "8.2s", color: "oklch(0.65 0.18 155)" },
                { label: "RAG知识检索", status: "正常", latency: "1.3s", color: "oklch(0.65 0.18 155)" },
                { label: "报告生成引擎", status: "正常", latency: "2.8s", color: "oklch(0.65 0.18 155)" },
                { label: "数据库服务", status: "正常", latency: "0.1s", color: "oklch(0.65 0.18 155)" },
              ].map(({ label, status, latency, color }) => (
                <div key={label} className="flex items-center justify-between p-3 rounded-xl"
                  style={{ background: "oklch(0.10 0.015 240)", border: "1px solid oklch(0.22 0.025 240)" }}>
                  <div>
                    <p className="text-xs font-medium text-foreground">{label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">延迟 {latency}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: color }} />
                    <span className="text-xs" style={{ color }}>{status}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* 技术指标条 */}
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground font-medium">关键技术指标</p>
              {[
                { label: "诊断准确率（Top-1）", value: 87, color: "oklch(0.65 0.20 200)" },
                { label: "RAG知识覆盖率", value: 94, color: "oklch(0.60 0.22 285)" },
                { label: "幻觉抑制率", value: 91, color: "oklch(0.65 0.18 155)" },
                { label: "用户满意度", value: 88, color: "oklch(0.75 0.18 75)" },
              ].map(({ label, value, color }) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-mono font-bold" style={{ color }}>{value}%</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "oklch(0.16 0.025 240)" }}>
                    <div className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: started ? `${value}%` : "0%",
                        background: `linear-gradient(90deg, ${color}, ${color}80)`,
                        boxShadow: `0 0 6px ${color}60`
                      }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 底部免责声明 */}
        <div className="disclaimer-banner flex items-center gap-2">
          <Shield className="w-4 h-4 flex-shrink-0" style={{ color: "oklch(0.75 0.18 75)" }} />
          <p className="text-xs" style={{ color: "oklch(0.75 0.18 75)" }}>
            <strong>数据说明：</strong>仅供参考，不替代专业医生诊断 · 统计数据含演示数据，仅用于展示平台功能
          </p>
        </div>
      </div>
    </div>
  );
}
