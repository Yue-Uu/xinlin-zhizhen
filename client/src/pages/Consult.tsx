import { useState, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  AlertTriangle, Brain, CheckCircle, Clock, Loader2,
  MessageCircle, RefreshCw, Send, Shield, Sparkles, User
} from "lucide-react";
import { Streamdown } from "streamdown";
import { Link } from "wouter";

type Message = { role: "user" | "assistant"; content: string; timestamp: number };

const QUICK_SYMPTOMS = [
  "我最近头痛，持续了两天",
  "我发烧38.5度，伴有咳嗽",
  "我腹痛，饭后加重",
  "我最近失眠，入睡困难",
  "我皮肤出现红疹，有瘙痒感",
  "我血压偏高，有头晕感",
  "我喉咙痛，吞咽困难",
  "我关节疼痛，尤其是膝盖",
];

const WELCOME: Message = {
  role: "assistant",
  content: `您好！我是**杏林智诊AI问诊助手** 🩺

我会通过专业的医学问诊流程，**逐步了解您的健康状况**，为您提供参考性的医学建议。

**我会询问您以下方面的信息：**
- 主要症状及其具体表现
- 症状出现的时间和持续时长
- 症状的变化规律（加重/减轻的因素）
- 伴随症状
- 既往病史与用药情况

**请告诉我您目前的主要不适或健康问题**，我会一步步引导您描述清楚。

> ⚠️ **AI医疗判断声明：本平台仅供参考，不替代专业医生诊断。** 如有紧急情况请立即拨打120。`,
  timestamp: Date.now(),
};

export default function Consult() {
  const [consultationId, setConsultationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const createConsultation = trpc.consultation.create.useMutation();
  const sendMessage = trpc.consultation.sendMessage.useMutation();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text?: string) => {
    const messageText = (text || input).trim();
    if (!messageText || isLoading) return;

    let cId = consultationId;
    if (!cId) {
      try {
        const { id } = await createConsultation.mutateAsync({});
        cId = id;
        setConsultationId(id);
      } catch {
        toast.error("创建会话失败，请重试");
        return;
      }
    }

    const userMsg: Message = { role: "user", content: messageText, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    setMessages(prev => [...prev, { role: "assistant", content: "...", timestamp: Date.now() }]);

    try {
      const result = await sendMessage.mutateAsync({
        consultationId: cId,
        message: messageText,
      });
      setMessages(prev => [
        ...prev.slice(0, -1),
        { role: "assistant", content: result.reply, timestamp: Date.now() },
      ]);
    } catch {
      setMessages(prev => [
        ...prev.slice(0, -1),
        { role: "assistant", content: "抱歉，AI服务暂时出现问题，请稍后重试。如有紧急情况，请立即拨打120急救电话。", timestamp: Date.now() },
      ]);
      toast.error("发送失败，请重试");
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleReset = () => {
    setMessages([{ ...WELCOME, timestamp: Date.now() }]);
    setConsultationId(null);
    setInput("");
  };

  const userMsgCount = messages.filter(m => m.role === "user").length;

  return (
    <div className="min-h-screen" style={{ background: "oklch(0.97 0.005 220)" }}>
      <div className="container py-6 max-w-5xl">
        {/* 页头 */}
        <div className="mb-5">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
            <Link href="/" className="hover:underline" style={{ color: "oklch(0.52 0.18 210)" }}>首页</Link>
            <span>/</span>
            <span className="text-gray-800">AI智能问诊</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2.5" style={{ color: "oklch(0.15 0.025 240)" }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, oklch(0.52 0.18 210), oklch(0.48 0.20 220))" }}>
                  <MessageCircle className="w-5 h-5 text-white" />
                </div>
                AI智能问诊
              </h1>
              <p className="text-gray-500 mt-1 text-sm">AI引导式问诊，逐步了解您的健康状况，给出专业医学建议</p>
            </div>
            <button onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-gray-600 border border-gray-200 hover:bg-gray-50 transition-colors">
              <RefreshCw className="w-4 h-4" />新建问诊
            </button>
          </div>
        </div>

        {/* 免责声明 */}
        <div className="disclaimer-banner mb-5 flex items-start gap-2.5">
          <Shield className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "oklch(0.50 0.16 75)" }} />
          <p className="text-sm" style={{ color: "oklch(0.40 0.12 75)" }}>
            <strong>AI医疗判断声明：</strong>本平台仅供参考，不替代专业医生诊断。AI问诊结果仅作健康参考，请勿据此自行用药或延误就医。如有紧急情况请立即拨打 <strong>120</strong>。
          </p>
        </div>



        <div className="grid lg:grid-cols-4 gap-5">
          {/* 左侧：快捷症状 + 问诊进度 */}
          <div className="lg:col-span-1 space-y-4">
            <div className="med-card p-4">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5" style={{ color: "oklch(0.15 0.025 240)" }}>
                <Sparkles className="w-4 h-4" style={{ color: "oklch(0.52 0.18 210)" }} />
                快捷描述症状
              </h3>
              <div className="space-y-1.5">
                {QUICK_SYMPTOMS.map(s => (
                  <button key={s} onClick={() => handleSend(s)}
                    disabled={isLoading}
                    className="w-full text-left text-xs px-3 py-2 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-all text-gray-600 hover:text-blue-700 disabled:opacity-40">
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {userMsgCount > 0 && (
              <div className="med-card p-4">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5" style={{ color: "oklch(0.15 0.025 240)" }}>
                  <Clock className="w-4 h-4" style={{ color: "oklch(0.52 0.18 210)" }} />
                  问诊进度
                </h3>
                <div className="space-y-2">
                  {[
                    { label: "主诉收集", done: userMsgCount >= 1 },
                    { label: "症状详询", done: userMsgCount >= 2 },
                    { label: "病史了解", done: userMsgCount >= 3 },
                    { label: "综合评估", done: userMsgCount >= 5 },
                  ].map(({ label, done }) => (
                    <div key={label} className="flex items-center gap-2 text-xs">
                      <CheckCircle className="w-4 h-4 flex-shrink-0"
                        style={{ color: done ? "oklch(0.45 0.16 155)" : "oklch(0.80 0.010 220)" }} />
                      <span className={done ? "text-gray-700 font-medium" : "text-gray-400"}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="med-card p-4" style={{ background: "oklch(0.97 0.025 75)", borderColor: "oklch(0.85 0.060 75)" }}>
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "oklch(0.50 0.16 75)" }} />
                <div className="text-xs" style={{ color: "oklch(0.40 0.12 75)" }}>
                  <p className="font-semibold mb-1">紧急就医情况</p>
                  <p>胸痛、呼吸困难、突发意识丧失、严重外伤等，请立即拨打 <strong>120</strong></p>
                </div>
              </div>
            </div>
          </div>

          {/* 右侧：对话区 */}
          <div className="lg:col-span-3">
            <div className="med-card flex flex-col" style={{ height: "calc(100vh - 320px)", minHeight: "520px" }}>
              {/* 消息列表 */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{
                        background: msg.role === "user"
                          ? "linear-gradient(135deg, oklch(0.52 0.18 210), oklch(0.48 0.20 220))"
                          : "oklch(0.92 0.040 210)"
                      }}>
                      {msg.role === "user"
                        ? <User className="w-4 h-4 text-white" />
                        : <Brain className="w-4 h-4" style={{ color: "oklch(0.52 0.18 210)" }} />}
                    </div>
                    <div className={`max-w-[80%] ${msg.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"} px-4 py-3`}>
                      {msg.content === "..." ? (
                        <div className="flex items-center gap-2">
                          {[0, 1, 2].map(j => (
                            <div key={j} className="w-2 h-2 rounded-full animate-bounce"
                              style={{ background: "oklch(0.52 0.18 210)", animationDelay: `${j * 150}ms` }} />
                          ))}
                          <span className="text-xs text-gray-400 ml-1">AI正在分析...</span>
                        </div>
                      ) : msg.role === "assistant" ? (
                        <div className="text-sm leading-relaxed text-gray-800 prose prose-sm max-w-none
                          [&_strong]:text-gray-900 [&_p]:text-gray-700 [&_li]:text-gray-700
                          [&_blockquote]:border-l-blue-300 [&_blockquote]:text-gray-500 [&_h3]:text-gray-800">
                          <Streamdown>{msg.content}</Streamdown>
                        </div>
                      ) : (
                        <p className="text-sm leading-relaxed text-white">{msg.content}</p>
                      )}
                      {msg.content !== "..." && (
                        <p className={`text-xs mt-1.5 ${msg.role === "user" ? "text-blue-100" : "text-gray-400"}`}>
                          {new Date(msg.timestamp).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* 输入区 */}
              <div className="border-t border-gray-100 p-4">
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <textarea
                      ref={inputRef}
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="描述您的症状或健康问题... (Enter发送，Shift+Enter换行)"
                      rows={2}
                      disabled={isLoading}
                      className="w-full resize-none text-sm rounded-xl border border-gray-200 px-4 py-3 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all disabled:opacity-50"
                      style={{ background: "oklch(0.98 0.003 220)" }}
                    />
                    <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      AI医疗判断声明：本平台仅供参考，不替代专业医生诊断
                    </p>
                  </div>
                  <button
                    onClick={() => handleSend()}
                    disabled={!input.trim() || isLoading}
                    className="flex items-center justify-center w-11 h-11 rounded-xl text-white transition-all disabled:opacity-40 flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, oklch(0.52 0.18 210), oklch(0.48 0.20 220))" }}>
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
