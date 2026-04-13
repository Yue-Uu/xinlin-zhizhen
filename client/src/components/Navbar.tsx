import {
  Activity, BookOpen, ClipboardList, Heart, Menu,
  MessageCircle, Microscope, Scan, X
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";

const NAV_ITEMS = [
  { path: "/", label: "首页", icon: Activity },
  { path: "/consult", label: "AI问诊", icon: MessageCircle },
  { path: "/imaging", label: "影像识别", icon: Scan },
  { path: "/skin", label: "皮肤检测", icon: Microscope },
  { path: "/encyclopedia", label: "医学百科", icon: BookOpen },
  { path: "/history", label: "健康档案", icon: ClipboardList },
];

export default function Navbar() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 no-underline">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, oklch(0.52 0.18 210), oklch(0.48 0.20 220))" }}
            >
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-lg leading-tight" style={{ color: "oklch(0.18 0.025 240)" }}>
                杏林智诊
              </div>
              <div className="text-xs leading-tight" style={{ color: "oklch(0.52 0.18 210)" }}>
                AI智能医疗健康平台
              </div>
            </div>
          </Link>

          {/* 桌面导航 */}
          <div className="hidden md:flex items-center gap-0.5">
            {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
              const isActive = path === "/" ? location === "/" : location.startsWith(path);
              return (
                <Link
                  key={path}
                  href={path}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all no-underline ${
                    isActive
                      ? "text-white"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  }`}
                  style={isActive ? { background: "oklch(0.52 0.18 210)" } : {}}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </div>

          {/* 右侧标语 + 移动端菜单按钮 */}
          <div className="flex items-center gap-3">
            <span
              className="hidden lg:block text-xs px-3 py-1.5 rounded-full font-medium"
              style={{
                background: "oklch(0.95 0.04 210)",
                color: "oklch(0.40 0.18 210)",
              }}
            >
              免费使用 · 无需注册
            </span>

            {/* 移动端菜单按钮 */}
            <button
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* 移动端菜单 */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-100 py-3 space-y-1">
            {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
              const isActive = path === "/" ? location === "/" : location.startsWith(path);
              return (
                <Link
                  key={path}
                  href={path}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium no-underline ${
                    isActive ? "text-white" : "text-gray-700 hover:bg-gray-100"
                  }`}
                  style={isActive ? { background: "oklch(0.52 0.18 210)" } : {}}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}
