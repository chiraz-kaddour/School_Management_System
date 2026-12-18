import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import Badge from "../components/Badge";
import { formatDZD } from "../utils/format";
import { UserPlus, SquareCheck, SquarePen, CreditCard, X, ArrowRight, AlertTriangle, KeyRound, FileText, Megaphone } from "lucide-react";

export default function Dashboard() {
  const {
    setActivePage,
    schoolConfig,
    auditLog,
    students,
    setStudentView,
    teachers,
    staff,
    classesList,
    setAttendanceView,
    notifications,
    absentCountToday,
    totalCollected,
    totalExpected,
    totalExpenses,
    currentRole,
    allowedModules,
    users,
    t,
  } = useApp();

  const activeUserName = users.find((u) => u.role === currentRole)?.name || schoolConfig.director;
  const dashRef = useRef(null);
  const [activeStatModal, setActiveStatModal] = useState(null);
  const [hoveredAttendance, setHoveredAttendance] = useState(null);
  const [hoveredFinanceIdx, setHoveredFinanceIdx] = useState(null);
  const [dashStats, setDashStats] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api.get("dashboard").then((data) => {
      if (!cancelled && data) setDashStats(data);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Staggered card entrance
      gsap.fromTo(
        ".dash-animate-card",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.055, ease: "power3.out", clearProps: "transform" }
      );

      // 3. Donut ring clockwise arc sweep
      gsap.utils.toArray(".donut-arc").forEach((circle, i) => {
        const len = parseFloat(circle.dataset.circumference || "0");
        gsap.fromTo(
          circle,
          { strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 1.0, delay: 0.15 + i * 0.12, ease: "power3.out" }
        );
      });

      // 4. Staggered attendance bar rise
      gsap.fromTo(
        ".attendance-bar",
        { scaleY: 0, transformOrigin: "bottom center" },
        { scaleY: 1, duration: 0.75, stagger: 0.06, delay: 0.2, ease: "power2.out" }
      );

      // 5. Finance line graph draw-in
      gsap.utils.toArray(".finance-line-path").forEach((path, i) => {
        const length = path.getTotalLength ? path.getTotalLength() : 700;
        gsap.fromTo(
          path,
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration: 1.2, delay: 0.25 + i * 0.15, ease: "power2.out" }
        );
      });
    }, dashRef);

    return () => ctx.revert();
  }, []);

  // Re-run KPI count-up when async data (students, classes, teachers) arrives
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".kpi-count").forEach((el) => {
        const target = parseFloat(el.dataset.target || "0");
        const suffix = el.dataset.suffix || "";
        const decimals = parseInt(el.dataset.decimals || "0", 10);
        const proxy = { val: 0 };
        gsap.to(proxy, {
          val: target,
          duration: 0.7,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = proxy.val.toFixed(decimals) + suffix;
          },
        });
      });
    }, dashRef);
    return () => ctx.revert();
  }, [students.length, classesList.length, teachers.length]);

  const modalRef = useRef(null);

  useEffect(() => {
    if (!activeStatModal || !modalRef.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".modal-donut-arc").forEach((circle, i) => {
        const len = parseFloat(circle.dataset.circumference || "0");
        gsap.fromTo(
          circle,
          { strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 1.0, delay: 0.1 + i * 0.12, ease: "power3.out" }
        );
      });
      gsap.utils.toArray(".modal-kpi-count").forEach((el) => {
        const target = parseFloat(el.dataset.target || "0");
        const proxy = { val: 0 };
        gsap.to(proxy, {
          val: target,
          duration: 1.0,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = Math.round(proxy.val).toString();
          },
        });
      });
      gsap.utils.toArray(".modal-finance-line-path").forEach((path, i) => {
        const length = path.getTotalLength ? path.getTotalLength() : 700;
        gsap.fromTo(
          path,
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration: 1.2, delay: 0.1 + i * 0.15, ease: "power2.out" }
        );
      });
    }, modalRef);
    return () => ctx.revert();
  }, [activeStatModal]);

  const replayDonutAnimation = (containerEl) => {
    const scope = containerEl || dashRef.current;
    if (!scope) return;
    scope.querySelectorAll(".donut-arc").forEach((circle, i) => {
      const len = parseFloat(circle.dataset.circumference || "0");
      gsap.fromTo(
        circle,
        { strokeDashoffset: len },
        { strokeDashoffset: 0, duration: 1.0, delay: i * 0.12, ease: "power3.out" }
      );
    });
    scope.querySelectorAll(".kpi-count").forEach((el) => {
      const target = parseFloat(el.dataset.target || "0");
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const suffix = el.dataset.suffix || "";
      const proxy = { val: 0 };
      gsap.to(proxy, {
        val: target,
        duration: 1.0,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = proxy.val.toFixed(decimals) + suffix;
        },
      });
    });
  };

  const replayFinanceGraphAnimation = (containerEl) => {
    const scope = containerEl || dashRef.current;
    if (!scope) return;
    scope.querySelectorAll(".finance-line-path").forEach((path, i) => {
      const length = path.getTotalLength ? path.getTotalLength() : 700;
      gsap.fromTo(
        path,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: 1.2, delay: i * 0.15, ease: "power2.out" }
      );
    });
  };

  const canSeeAttendance = allowedModules.includes("attendance");
  const canSeeFinance = allowedModules.includes("finance");
  const canSeeStudents = allowedModules.includes("students") || ["Director", "Admin", "Accountant", "IT Admin"].includes(currentRole);
  const canSeeAudit = ["Director", "Admin", "Accountant", "IT Admin"].includes(currentRole);
  const canSeeReports = allowedModules.includes("reports");

  const quickActions = [
    allowedModules.includes("students") && [t.registerStudent, UserPlus, () => { setActivePage("students"); setStudentView("form"); }],
    canSeeAttendance && [t.recordAbsences, SquareCheck, () => { setActivePage("attendance"); setAttendanceView("record"); }],
    allowedModules.includes("communication") && [t.publishNotice, SquarePen, () => setActivePage("communication")],
    canSeeFinance && [t.recordPayment, CreditCard, () => setActivePage("finance")],
  ].filter(Boolean);

  const totalStudentsCount = students.length;
  const boysCount = Math.round(totalStudentsCount * 0.55);
  const girlsCount = totalStudentsCount - boysCount;
  const cemStudentsCount = Math.round(totalStudentsCount * 0.58);
  const lyceeStudentsCount = totalStudentsCount - cemStudentsCount;
  const cemClassesCount = classesList.filter((c) => c.track === "CEM" || String(c.level || c.name || "").includes("AM")).length;
  const lyceeClassesCount = classesList.length - cemClassesCount;

  const kpiCards = [
    canSeeStudents && [
      t.totalStudents,
      totalStudentsCount,
      "",
      0,
      "",
      "bg-emerald-50 text-emerald-700",
      [
        { label: "CEM Students", val: cemStudentsCount },
        { label: "Lycée Students", val: lyceeStudentsCount },
      ],
    ],
    [
      t.teachersStaff,
      teachers.length + staff.length,
      "",
      0,
      "",
      "bg-blue-50 text-brand-primary",
      [
        { label: "Teachers", val: teachers.length },
        { label: "Staff", val: staff.length },
      ],
    ],
    [
      "Classes actives",
      classesList.length,
      "",
      0,
      "",
      "bg-slate-100 text-slate-600",
      [
        { label: "Classes actives CEM", val: cemClassesCount },
        { label: "Classes actives Lycée", val: lyceeClassesCount },
      ],
    ],
    canSeeAttendance && [
      t.absenceRate,
      4.6,
      "%",
      1,
      "",
      "bg-red-50 text-red-700",
      [
        { label: "Number of Absences", val: absentCountToday },
        { label: "Attendance Rate", val: "95.4%" },
      ],
    ],
  ].filter(Boolean);

  return (
    <div ref={dashRef} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 style={{ fontFamily: "'Inter', sans-serif" }} className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary">
            {t.goodMorning}{" "}
            <span className="bg-[#FFF033] px-2.5 py-0.5 rounded-lg inline-block">{activeUserName}</span>
          </h1>
          <p className="text-sm text-slate-700 mt-1">{schoolConfig.name} · {t.overviewSub}</p>
        </div>
        <div className="flex gap-2.5">
          {canSeeReports && (
            <button onClick={() => setActivePage("reports")} className="bg-white border border-slate-200 text-ink-primary px-5 py-2.5 rounded-full text-xs font-semibold shadow-sm hover:bg-slate-50">
              {t.viewReports}
            </button>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {quickActions.length > 0 && (
        <div className="dash-animate-card glass-card rounded-[24px] p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map(([label, Icon, action]) => (
            <button key={label} onClick={action} className="action-tile-grad text-white rounded-2xl py-5 px-4 flex flex-col items-center justify-center gap-2.5 hover:scale-[1.02] transition shadow-sm">
              <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                <Icon className="w-[18px] h-[18px]" strokeWidth={2} />
              </span>
              <span className="text-sm font-semibold">{label}</span>
            </button>
          ))}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map(([lbl, target, suffix, decimals, badge, cls, details]) => (
          <div
            key={lbl}
            onClick={() =>
              setActiveStatModal({
                title: lbl,
                subtitle: badge,
                value: `${target}${suffix}`,
                details,
              })
            }
            className="dash-animate-card glass-card rounded-[24px] p-5 flex flex-col justify-between gap-3 hover:-translate-y-0.5 transition-transform duration-200 cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-semibold text-ink-primary">{lbl}</span>
              {badge && <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${cls}`}>{badge}</span>}
            </div>
            <div
              className="kpi-count text-3xl font-bold text-ink-primary"
              data-target={target}
              data-suffix={suffix}
              data-decimals={decimals}
            >
              {target}{suffix}
            </div>
          </div>
        ))}
      </div>

      {/* Main Dashboard Grid: Left/Center Charts (8 cols) + Right Activity Column (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left / Center Area (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* Top Row: Students Donut + Weekly Attendance Grouped Bars */}
          {(canSeeStudents || canSeeAttendance) && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Students Donut Widget */}
            {canSeeStudents && (
            <div
              onClick={() =>
                setActiveStatModal({
                  type: "students-donut",
                  title: t.students,
                  subtitle: "CEM & Lycée Gender Distribution",
                  value: `${students.length} Total`,
                  page: "students",
                  pageLabel: "Open Students",
                  details: [
                    { label: `${t.boys} (55%)`, val: `${boysCount} students` },
                    { label: `${t.girls} (45%)`, val: `${girlsCount} students` },
                  ],
                })
              }
              className={`${canSeeAttendance ? "md:col-span-5" : "md:col-span-12"} dash-animate-card glass-card rounded-[24px] p-6 flex flex-col justify-between space-y-4 cursor-pointer hover:-translate-y-0.5 transition-transform duration-200`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-base text-ink-primary">{t.students}</h3>
                <span className="bg-slate-100 text-ink-secondary px-2.5 py-1 rounded-full text-[11px] font-semibold">CEM & Lycée</span>
              </div>
              <div className="flex items-center justify-center py-2">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                    <circle cx="60" cy="60" r="46" fill="none" stroke="#e2e8f0" strokeWidth="14" />
                    <circle
                      className="donut-arc"
                      data-circumference={2 * Math.PI * 46}
                      cx="60"
                      cy="60"
                      r="46"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="14"
                      strokeDasharray={`${2 * Math.PI * 46 * 0.55} ${2 * Math.PI * 46}`}
                      strokeLinecap="round"
                    />
                    <circle
                      className="donut-arc"
                      data-circumference={2 * Math.PI * 30}
                      cx="60"
                      cy="60"
                      r="30"
                      fill="none"
                      stroke="#818cf8"
                      strokeWidth="10"
                      strokeDasharray={`${2 * Math.PI * 30 * 0.45} ${2 * Math.PI * 30}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="kpi-count text-lg font-bold text-ink-primary" data-target={students.length} data-decimals="0">{students.length}</span>
                    <span className="text-[10px] font-medium text-ink-secondary">Total</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-sky-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-ink-primary">{boysCount}</div>
                    <div className="text-[11px] text-ink-secondary">{t.boys} (55%)</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-indigo-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-ink-primary">{girlsCount}</div>
                    <div className="text-[11px] text-ink-secondary">{t.girls} (45%)</div>
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* Attendance Grouped Bar Chart */}
            {canSeeAttendance && (
            <div
              onClick={() =>
                setActiveStatModal({
                  type: "attendance-bars",
                  title: t.attendanceTitle,
                  subtitle: "Weekly Present vs Absent",
                  value: "95.4% Avg",
                  page: "attendance",
                  pageLabel: "Open Attendance",
                  details: [
                    { label: "Dim", val: "96% Présent · 4% Absent" },
                    { label: "Lun", val: "95% Présent · 5% Absent" },
                    { label: "Mar", val: "97% Présent · 3% Absent" },
                    { label: "Mer", val: "93% Présent · 7% Absent" },
                    { label: "Jeu", val: "96% Présent · 4% Absent" },
                  ],
                })
              }
              className={`${canSeeStudents ? "md:col-span-7" : "md:col-span-12"} dash-animate-card glass-card rounded-[24px] p-6 space-y-4 cursor-pointer hover:-translate-y-0.5 transition-transform duration-200`}
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-semibold text-base text-ink-primary">{t.attendanceTitle}</h3>
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <span className="flex items-center gap-1.5 text-ink-secondary"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" />{t.present}</span>
                  <span className="flex items-center gap-1.5 text-ink-secondary"><span className="w-2.5 h-2.5 rounded-full bg-indigo-300" />{t.absent}</span>
                </div>
              </div>
              <div className="grid grid-cols-5 gap-3 items-end pt-3">
                {(dashStats?.attendance_days?.length
                  ? dashStats.attendance_days.map((row) => {
                      const d = row.attendance_date ? new Date(row.attendance_date).toLocaleDateString("fr-FR", { weekday: "short" }) : "—";
                      const p = Number(row.present || 0) + Number(row.late || 0);
                      const a = Number(row.absent || 0) + Number(row.excused || 0);
                      const tot = p + a;
                      return [d, tot ? Math.round((p / tot) * 100) : 0, tot ? Math.round((a / tot) * 100) : 0];
                    })
                  : [
                      ["Dim", 0, 0],
                      ["Lun", 0, 0],
                      ["Mar", 0, 0],
                      ["Mer", 0, 0],
                      ["Jeu", 0, 0],
                    ]
                ).map(([d, present, absent]) => (
                  <div
                    key={d}
                    onMouseEnter={() => setHoveredAttendance({ d, present, absent })}
                    onMouseLeave={() => setHoveredAttendance(null)}
                    className="relative flex flex-col items-center gap-1.5"
                  >
                    {hoveredAttendance?.d === d && (
                      <div className="absolute -top-14 left-1/2 -translate-x-1/2 z-20 bg-white rounded-2xl px-3 py-2 shadow-lg border border-slate-100 whitespace-nowrap pointer-events-none">
                        <div className="text-xs font-bold text-ink-primary">{present}% {t.present} · {absent}% {t.absent}</div>
                        <div className="text-[10px] text-ink-secondary">{d}</div>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 text-[10px] font-bold">
                      <span className="text-sky-600">{present}%</span>
                      <span className="text-indigo-500">{absent}%</span>
                    </div>
                    <div className="w-full h-36 flex items-end justify-center gap-1.5">
                      <div className="w-4 bg-slate-100 rounded-t-lg h-full flex items-end overflow-hidden group/bar" title={`Present: ${present}%`}>
                        <div style={{ height: `${present}%` }} className="attendance-bar w-full bg-sky-400 group-hover/bar:bg-sky-500 transition-colors rounded-t-lg" />
                      </div>
                      <div className="w-4 bg-slate-100 rounded-t-lg h-full flex items-end overflow-hidden group/bar" title={`Absent: ${absent}%`}>
                        <div style={{ height: `${absent * 6}%` }} className="attendance-bar w-full bg-indigo-300 group-hover/bar:bg-indigo-400 transition-colors rounded-t-lg" />
                      </div>
                    </div>
                    <span className="text-xs font-medium text-ink-secondary">{d}</span>
                  </div>
                ))}
              </div>
            </div>
            )}
          </div>
          )}

          {/* Bottom Row: Finance Line Graph */}
          {canSeeFinance && (
          <div
            onClick={() =>
              setActiveStatModal({
                type: "finance-line",
                title: t.financeTitle,
                subtitle: "Tuition & Expenses Overview",
                value: formatDZD(totalCollected),
                page: "finance",
                pageLabel: "Open Finance",
                details: [
                  { label: t.collected, val: formatDZD(totalCollected) },
                  { label: t.expenses, val: formatDZD(totalExpenses) },
                  { label: "Expected", val: formatDZD(totalExpected) },
                ],
              })
            }
            className="dash-animate-card glass-card rounded-[24px] p-6 space-y-4 cursor-pointer hover:-translate-y-0.5 transition-transform duration-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-base text-ink-primary">{t.financeTitle}</h3>
                <p className="text-xs text-ink-secondary mt-0.5">
                  {t.collected}: <span className="font-semibold text-ink-primary">{formatDZD(totalCollected)}</span> · {t.expenses}: <span className="font-semibold text-ink-primary">{formatDZD(totalExpenses)}</span>
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-sky-600"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" />{t.income}</span>
                <span className="flex items-center gap-1.5 text-indigo-600"><span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />{t.expense}</span>
                <button onClick={() => setActivePage("finance")} className="text-brand-primary hover:underline">{t.details}</button>
              </div>
            </div>
            <div
              onMouseLeave={() => setHoveredFinanceIdx(null)}
              className="relative w-full overflow-x-auto"
            >
              {hoveredFinanceIdx !== null && (() => {
                const pts = [
                  ["Sep", "110k DZD", "65k DZD"],
                  ["Oct", "225k DZD", "95k DZD"],
                  ["Nov", "165k DZD", "55k DZD"],
                  ["Dec", "195k DZD", "115k DZD"],
                  ["Jan", "230k DZD", "80k DZD"],
                  ["Feb", "145k DZD", "45k DZD"],
                  ["Mar", "265k DZD", "105k DZD"],
                  ["Apr", "290k DZD", "65k DZD"],
                  ["May", "205k DZD", "115k DZD"],
                  ["Jun", "275k DZD", "85k DZD"],
                ];
                const [m, inc, exp] = pts[hoveredFinanceIdx];
                return (
                  <div
                    style={{ left: `${Math.min(Math.max(hoveredFinanceIdx * 10 + 6, 8), 76)}%` }}
                    className="absolute top-1 z-20 bg-white rounded-2xl px-3.5 py-2 shadow-lg border border-slate-100 whitespace-nowrap pointer-events-none"
                  >
                    <div className="text-xs font-bold text-ink-primary">{inc} <span className="text-sky-500 font-semibold">· {exp}</span></div>
                    <div className="text-[10px] text-ink-secondary">{m} 2026</div>
                  </div>
                );
              })()}
              <svg viewBox="0 0 600 170" className="w-full h-44 min-w-[460px]">
                {/* Horizontal grid lines + Y-axis DZD labels */}
                {[
                  [30, "300k"],
                  [70, "200k"],
                  [110, "100k"],
                  [145, "0"],
                ].map(([y, label]) => (
                  <g key={y}>
                    <text x="26" y={y + 3} fontSize="10" fill="#94a3b8" textAnchor="end">{label}</text>
                    <line x1="34" y1={y} x2="585" y2={y} stroke="#f1f5f9" strokeWidth="1.5" />
                  </g>
                ))}
                {/* Income smooth curve */}
                <path
                  className="finance-line-path"
                  d={totalCollected > 0
                    ? "M 45 110 C 95 60, 145 95, 195 75 C 245 55, 295 105, 345 45 C 395 25, 445 85, 495 50 C 535 35, 565 45, 580 40"
                    : "M 45 145 L 580 145"}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Expense smooth curve */}
                <path
                  className="finance-line-path"
                  d={totalExpenses > 0
                    ? "M 45 125 C 95 115, 145 130, 195 105 C 245 120, 295 135, 345 110 C 395 125, 445 105, 495 120 C 535 115, 565 125, 580 118"
                    : "M 45 145 L 580 145"}
                  fill="none"
                  stroke="#a5b4fc"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Month labels + hover hit zones */}
                {["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((m, idx) => (
                  <g key={m}>
                    {hoveredFinanceIdx === idx && (
                      <line x1={45 + idx * 59} y1="20" x2={45 + idx * 59} y2="145" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
                    )}
                    <text x={45 + idx * 59} y="164" fontSize="11" fill={hoveredFinanceIdx === idx ? "#0f172a" : "#64748b"} fontWeight={hoveredFinanceIdx === idx ? "700" : "400"} textAnchor="middle">{m}</text>
                    <rect
                      x={18 + idx * 59}
                      y="15"
                      width="54"
                      height="145"
                      fill="transparent"
                      onMouseEnter={() => setHoveredFinanceIdx(idx)}
                    />
                  </g>
                ))}
              </svg>
            </div>
          </div>
          )}
        </div>

        {/* Right Column (4 cols): Announcements & Recent System Actions */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <div className="glass-card rounded-[24px] p-5 space-y-3">
            <div className="flex items-start justify-between gap-2 pb-1">
              <div>
                <h3 className="font-semibold text-sm text-ink-primary">{t.announcements}</h3>
                <p className="text-[11px] text-ink-secondary mt-0.5">{notifications.length} actives</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setActivePage("communication"); }}
                title={t.viewAll}
                className="w-8 h-8 rounded-full bg-white/75 hover:bg-white flex items-center justify-center text-ink-primary shrink-0 shadow-sm transition"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              {notifications.slice(0, 4).map((n, idx) => {
                const badgeStyles = [
                  "bg-sky-500/15 text-sky-600",
                  "bg-amber-500/15 text-amber-600",
                  "bg-white/80 text-ink-primary shadow-sm",
                ];
                return (
                  <div
                    key={n.id}
                    className="flex items-center justify-between gap-3 px-2.5 py-1.5 -mx-2.5 rounded-2xl hover:bg-white/45 transition-colors duration-200"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${badgeStyles[idx % badgeStyles.length]}`}>
                        <Megaphone className="w-4 h-4" />
                      </span>
                      <div className="text-xs leading-snug text-ink-secondary truncate">
                        <span className="font-semibold text-ink-primary">{n.title}</span>{" "}
                        · {n.audience}
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-ink-muted shrink-0">{n.time}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {canSeeAudit && (
          <div className="mt-auto glass-card rounded-[24px] p-5 space-y-3">
            <div className="flex items-start justify-between gap-2 pb-1">
              <div>
                <h3 className="font-semibold text-sm text-ink-primary">{t.recentActions}</h3>
                <p className="text-[11px] text-ink-secondary mt-0.5">{t.audit}</p>
              </div>
              <button
                onClick={() => {
                  setActivePage("settings");
                  setTimeout(() => {
                    document.getElementById("settings-audit")?.scrollIntoView({ behavior: "smooth" });
                  }, 100);
                }}
                title={t.audit}
                className="w-8 h-8 rounded-full bg-white/75 hover:bg-white flex items-center justify-center text-ink-primary shrink-0 shadow-sm transition"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              {auditLog.slice(0, 4).map((log, idx) => {
                const iconStyles = [
                  { bg: "bg-rose-500/15 text-rose-500", Icon: AlertTriangle },
                  { bg: "bg-amber-500/15 text-amber-600", Icon: KeyRound },
                  { bg: "bg-white/80 text-ink-primary shadow-sm", Icon: FileText },
                ];
                const { bg, Icon } = iconStyles[idx % iconStyles.length];
                return (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-3 px-2.5 py-1.5 -mx-2.5 rounded-2xl hover:bg-white/45 transition-colors duration-200"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${bg}`}>
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="text-xs leading-snug text-ink-secondary truncate">
                        <span className="font-semibold text-ink-primary">{log.actor}</span>{" "}
                        {log.action}
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-ink-muted shrink-0">{log.time}</span>
                  </div>
                );
              })}
            </div>
          </div>
          )}
        </div>
      </div>

      {activeStatModal && createPortal(
        <div
          className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveStatModal(null)}
        >
          <div
            ref={modalRef}
            className="w-full max-w-lg bg-white/90 backdrop-blur-xl border border-white/80 rounded-[28px] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-ink-primary">{activeStatModal.title}</h3>
                {activeStatModal.subtitle && (
                  <p className="text-xs text-slate-500 mt-0.5">{activeStatModal.subtitle}</p>
                )}
              </div>
              <button
                onClick={() => setActiveStatModal(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeStatModal.type === "students-donut" ? (
              <div className="flex flex-col items-center justify-center py-4 bg-gradient-to-br from-sky-500/10 via-indigo-500/10 to-purple-500/10 rounded-2xl border border-sky-200/50">
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                    <circle cx="60" cy="60" r="46" fill="none" stroke="#e2e8f0" strokeWidth="14" />
                    <circle
                      className="modal-donut-arc"
                      data-circumference={2 * Math.PI * 46}
                      cx="60"
                      cy="60"
                      r="46"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="14"
                      strokeDasharray={`${2 * Math.PI * 46 * 0.55} ${2 * Math.PI * 46}`}
                      strokeLinecap="round"
                    />
                    <circle
                      className="modal-donut-arc"
                      data-circumference={2 * Math.PI * 30}
                      cx="60"
                      cy="60"
                      r="30"
                      fill="none"
                      stroke="#818cf8"
                      strokeWidth="10"
                      strokeDasharray={`${2 * Math.PI * 30 * 0.45} ${2 * Math.PI * 30}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="modal-kpi-count text-xl font-bold text-ink-primary" data-target={students.length}>0</span>
                    <span className="text-[10px] font-medium text-ink-secondary">Total</span>
                  </div>
                </div>
              </div>
            ) : activeStatModal.type === "attendance-bars" ? (
              <div className="bg-gradient-to-br from-sky-500/10 via-indigo-500/10 to-purple-500/10 rounded-2xl p-4 border border-sky-200/50">
                <div className="grid grid-cols-5 gap-3 items-end">
                  {[
                    ["Dim", 96, 4],
                    ["Lun", 95, 5],
                    ["Mar", 97, 3],
                    ["Mer", 93, 7],
                    ["Jeu", 96, 4],
                  ].map(([d, present, absent]) => (
                    <div key={d} className="flex flex-col items-center gap-1.5">
                      <div className="flex items-center gap-1 text-[10px] font-bold">
                        <span className="text-sky-600">{present}%</span>
                        <span className="text-indigo-500">{absent}%</span>
                      </div>
                      <div className="w-full h-32 flex items-end justify-center gap-1.5">
                        <div className="w-4 bg-slate-200/70 rounded-t-lg h-full flex items-end overflow-hidden">
                          <div style={{ height: `${present}%` }} className="w-full bg-sky-400 rounded-t-lg" />
                        </div>
                        <div className="w-4 bg-slate-200/70 rounded-t-lg h-full flex items-end overflow-hidden">
                          <div style={{ height: `${absent * 6}%` }} className="w-full bg-indigo-300 rounded-t-lg" />
                        </div>
                      </div>
                      <span className="text-xs font-medium text-ink-secondary">{d}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeStatModal.type === "finance-line" ? (
              <div className="bg-gradient-to-br from-sky-500/10 via-indigo-500/10 to-purple-500/10 rounded-2xl p-4 border border-sky-200/50">
                <svg viewBox="0 0 600 170" className="w-full h-40">
                  {[
                    [30, "300k"],
                    [70, "200k"],
                    [110, "100k"],
                    [145, "0"],
                  ].map(([y, label]) => (
                    <g key={y}>
                      <text x="26" y={y + 3} fontSize="10" fill="#94a3b8" textAnchor="end">{label}</text>
                      <line x1="34" y1={y} x2="585" y2={y} stroke="#e2e8f0" strokeWidth="1.5" />
                    </g>
                  ))}
                  <path
                    className="modal-finance-line-path"
                    d="M 45 110 C 95 60, 145 95, 195 75 C 245 55, 295 105, 345 45 C 395 25, 445 85, 495 50 C 535 35, 565 45, 580 40"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    className="modal-finance-line-path"
                    d="M 45 125 C 95 115, 145 130, 195 105 C 245 120, 295 135, 345 110 C 395 125, 445 105, 495 120 C 535 115, 565 125, 580 118"
                    fill="none"
                    stroke="#a5b4fc"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((m, idx) => (
                    <text key={m} x={45 + idx * 59} y="164" fontSize="11" fill="#64748b" textAnchor="middle">{m}</text>
                  ))}
                </svg>
              </div>
            ) : (
              <div className="bg-gradient-to-br from-sky-500/10 via-indigo-500/10 to-purple-500/10 rounded-2xl p-6 text-center border border-sky-200/50">
                <div className="text-4xl font-extrabold tracking-tight text-ink-primary">{activeStatModal.value}</div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeStatModal.details.filter((d) => d.val !== "" && d.val !== undefined).map((d) => (
                <div
                  key={d.label}
                  className="flex flex-col justify-between px-4 py-3 rounded-2xl bg-slate-50/90 border border-slate-200/70 text-xs"
                >
                  <span className="font-medium text-slate-500">{d.label}</span>
                  <span className="font-bold text-sm text-ink-primary mt-0.5">{d.val}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                onClick={() => setActiveStatModal(null)}
                className={`py-2.5 rounded-full text-xs font-semibold transition ${activeStatModal.page ? "flex-1 bg-slate-100 hover:bg-slate-200 text-ink-primary" : "w-full bg-ink-primary hover:opacity-90 text-white"}`}
              >
                Close
              </button>
              {activeStatModal.page && (
                <button
                  onClick={() => {
                    const target = activeStatModal.page;
                    setActiveStatModal(null);
                    setActivePage(target);
                  }}
                  className="flex-1 py-2.5 rounded-full bg-ink-primary hover:opacity-90 text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition"
                >
                  {activeStatModal.pageLabel || "View Details"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
