import { useMemo } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  CircleAlert,
  CircleCheck,
  Clock3,
  GraduationCap,
  ReceiptText,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { formatDZD } from "../utils/format";

const percent = (value) => `${Number.isFinite(value) ? value.toFixed(1) : "0.0"}%`;

function MetricCard({ icon: Icon, label, value, note, tone = "blue" }) {
  const tones = {
    blue: "bg-sky-50 text-sky-700",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    violet: "bg-indigo-50 text-indigo-700",
  };

  return (
    <div className="glass-card rounded-[24px] p-5 md:p-6 flex min-h-40 flex-col justify-between gap-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-ink-secondary">{label}</span>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <div>
        <div className="text-3xl font-bold tracking-tight text-ink-primary md:text-4xl">{value}</div>
        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{note}</p>
      </div>
    </div>
  );
}

function SectionHeading({ icon: Icon, title, description, action, onAction }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-brand-primary shadow-sm">
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-ink-primary">{title}</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">{description}</p>
        </div>
      </div>
      {action && (
        <button onClick={onAction} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-ink-primary transition hover:bg-slate-100">
          {action}<ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export default function Reports() {
  const {
    schoolConfig,
    students,
    teachers,
    classesList,
    invoices,
    expenses,
    totalCollected,
    totalExpected,
    totalExpenses,
    rollCall,
    attendancePolicy,
    setActivePage,
  } = useApp();

  const enrollmentByLevel = useMemo(() => {
    const levels = new Map();
    classesList.forEach((schoolClass) => {
      const label = schoolClass.level?.split(" (")[0] || "Other";
      const current = levels.get(label) || { label, students: 0, classes: 0 };
      current.students += Number(schoolClass.studentsCount) || 0;
      current.classes += 1;
      levels.set(label, current);
    });
    return [...levels.values()];
  }, [classesList]);

  const enrollmentTotal = enrollmentByLevel.reduce((sum, level) => sum + level.students, 0);
  const cemEnrollment = classesList
    .filter((schoolClass) => schoolClass.level?.includes("CEM"))
    .reduce((sum, schoolClass) => sum + (Number(schoolClass.studentsCount) || 0), 0);
  const lyceeEnrollment = classesList
    .filter((schoolClass) => schoolClass.level?.includes("Lycée"))
    .reduce((sum, schoolClass) => sum + (Number(schoolClass.studentsCount) || 0), 0);

  const attendanceProfiles = students
    .map((student) => ({
      ...student,
      attendanceValue: Number.parseFloat(String(student.attendance || "").replace("%", "")),
    }))
    .filter((student) => Number.isFinite(student.attendanceValue));
  const averageAttendance = attendanceProfiles.length
    ? attendanceProfiles.reduce((sum, student) => sum + student.attendanceValue, 0) / attendanceProfiles.length
    : 0;
  const attendanceThreshold = Number(attendancePolicy.autoFlagThreshold) || 85;
  const studentsBelowThreshold = attendanceProfiles
    .filter((student) => student.attendanceValue < attendanceThreshold)
    .sort((a, b) => a.attendanceValue - b.attendanceValue);

  const collectionRate = totalExpected > 0 ? (totalCollected / totalExpected) * 100 : 0;
  const remainingBalance = Math.max(0, totalExpected - totalCollected);
  const outstandingInvoices = invoices.filter((invoice) => Number(invoice.paidAmount) < Number(invoice.amount));
  const overdueInvoices = outstandingInvoices.filter((invoice) => invoice.status?.toLowerCase() === "overdue");
  const unpaidBalance = (invoice) => Math.max(0, Number(invoice.amount) - Number(invoice.paidAmount));

  const rollCallEntries = Object.values(rollCall || {});
  const presentCount = rollCallEntries.filter((entry) => entry.status === "Present").length;
  const absentCount = rollCallEntries.filter((entry) => entry.status === "Absent").length;
  const teacherHours = teachers.reduce((sum, teacher) => sum + (Number(teacher.hoursPerWeek) || 0), 0);
  const teachersAbsent = teachers.filter((teacher) => teacher.attendance?.toLowerCase() === "absent");
  const busiestTeachers = [...teachers]
    .sort((a, b) => (Number(b.hoursPerWeek) || 0) - (Number(a.hoursPerWeek) || 0))
    .slice(0, 4);
  const maxTeacherHours = Math.max(1, ...busiestTeachers.map((teacher) => Number(teacher.hoursPerWeek) || 0));
  const schoolYear = students.find((student) => student.academicYear)?.academicYear || "2026–2027";

  const attentionItems = [
    ...studentsBelowThreshold.map((student) => ({
      key: `attendance-${student.id}`,
      type: "Présence à suivre",
      title: student.name,
      detail: `${student.class} · ${percent(student.attendanceValue)} de présence (seuil ${attendanceThreshold}%)`,
      action: "attendance",
      tone: "amber",
    })),
    ...outstandingInvoices.map((invoice) => ({
      key: `invoice-${invoice.id}`,
      type: invoice.status?.toLowerCase() === "overdue" ? "Paiement en retard" : "Solde à recouvrer",
      title: invoice.student,
      detail: `${invoice.class} · ${formatDZD(unpaidBalance(invoice))} restant${invoice.status?.toLowerCase() === "overdue" ? " · En retard" : ""}`,
      action: "finance",
      tone: invoice.status?.toLowerCase() === "overdue" ? "red" : "blue",
    })),
    ...teachersAbsent.map((teacher) => ({
      key: `teacher-${teacher.id}`,
      type: "Absence du personnel",
      title: teacher.name,
      detail: `${teacher.subject} · ${teacher.hoursPerWeek} h par semaine`,
      action: "teachers",
      tone: "violet",
    })),
  ];

  return (
    <div className="space-y-6 md:space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/60 px-3 py-1 text-xs font-semibold text-ink-secondary shadow-sm">
            <CalendarCheck2 className="h-3.5 w-3.5 text-brand-primary" />
            Année scolaire {schoolYear}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-primary md:text-3xl">Rapport de direction</h1>
          <p className="mt-1 text-sm text-ink-secondary">Les indicateurs clés et les points qui demandent une action.</p>
        </div>
        <div className="rounded-2xl border border-white/60 bg-white/55 px-4 py-3 text-sm text-ink-secondary shadow-sm">
          <span className="font-semibold text-ink-primary">{schoolConfig.name}</span>
          <span className="mx-2 text-slate-300">·</span>
          Données mises à jour depuis les modules de l’école
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Indicateurs clés">
        <MetricCard icon={GraduationCap} label="Élèves inscrits" value={enrollmentTotal.toLocaleString("fr-FR")} note={`${classesList.length} classes · CEM ${cemEnrollment} · Lycée ${lyceeEnrollment}`} tone="blue" />
        <MetricCard icon={CalendarCheck2} label="Présence moyenne" value={percent(averageAttendance)} note={`Calculée à partir de ${attendanceProfiles.length} fiches élèves renseignées`} tone="green" />
        <MetricCard icon={TrendingUp} label="Frais encaissés" value={percent(collectionRate)} note={`${formatDZD(totalCollected)} reçus sur ${formatDZD(totalExpected)}`} tone="violet" />
        <MetricCard icon={Wallet} label="Solde restant" value={formatDZD(remainingBalance)} note={`${outstandingInvoices.length} factures avec un montant à recouvrer`} tone="amber" />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="glass-card rounded-[24px] p-5 md:p-7">
          <SectionHeading icon={Users} title="Effectifs par niveau" description={`${enrollmentTotal.toLocaleString("fr-FR")} élèves répartis par niveau et nombre de classes`} action="Voir les élèves" onAction={() => setActivePage("students")} />
          <div className="mt-6 grid grid-cols-2 gap-3">
            {[
              { label: "CEM", count: cemEnrollment, color: "bg-sky-500", share: enrollmentTotal ? (cemEnrollment / enrollmentTotal) * 100 : 0 },
              { label: "Lycée", count: lyceeEnrollment, color: "bg-indigo-500", share: enrollmentTotal ? (lyceeEnrollment / enrollmentTotal) * 100 : 0 },
            ].map((cycle) => (
              <div key={cycle.label} className="rounded-2xl border border-slate-200/80 bg-white/65 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink-secondary">{cycle.label}</span>
                  <span className="text-xs font-bold text-ink-primary">{percent(cycle.share)}</span>
                </div>
                <div className="mt-2 text-2xl font-bold text-ink-primary">{cycle.count.toLocaleString("fr-FR")}</div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${cycle.color}`} style={{ width: `${Math.min(100, cycle.share)}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-4">
            {enrollmentByLevel.map((level) => (
              <div key={level.label}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold text-ink-primary">{level.label}</span>
                  <span className="text-ink-secondary">{level.students} élèves <span className="text-slate-300">·</span> {level.classes} classes</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500" style={{ width: `${enrollmentTotal ? (level.students / enrollmentTotal) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 border-t border-slate-200/70 pt-4 text-xs leading-relaxed text-ink-secondary">Effectifs calculés à partir des nombres d’élèves déclarés dans chaque classe.</p>
        </div>

        <div className="glass-card rounded-[24px] p-5 md:p-7">
          <SectionHeading icon={ReceiptText} title="Suivi des frais scolaires" description="Montants encaissés et soldes restant sur les factures enregistrées" action="Ouvrir les finances" onAction={() => setActivePage("finance")} />
          <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white/70 p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-ink-secondary">Taux de recouvrement</p>
                <p className="mt-1 text-4xl font-bold tracking-tight text-ink-primary">{percent(collectionRate)}</p>
              </div>
              <p className="text-right text-sm text-ink-secondary">{formatDZD(totalCollected)}<br /><span className="text-xs">encaissés sur {formatDZD(totalExpected)}</span></p>
            </div>
            <div className="mt-4 h-4 overflow-hidden rounded-full bg-amber-100">
              <div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 transition-all" style={{ width: `${Math.min(100, collectionRate)}%` }} />
            </div>
            <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs font-medium text-ink-secondary">
              <span>Encaissé : {formatDZD(totalCollected)}</span>
              <span>Restant : {formatDZD(remainingBalance)}</span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-emerald-50/80 p-4">
              <p className="text-xs font-semibold text-emerald-800">Factures réglées</p>
              <p className="mt-1 text-2xl font-bold text-emerald-900">{invoices.filter((invoice) => Number(invoice.paidAmount) >= Number(invoice.amount)).length}</p>
              <p className="mt-0.5 text-xs text-emerald-800">sur {invoices.length} factures</p>
            </div>
            <div className="rounded-2xl bg-amber-50/90 p-4">
              <p className="text-xs font-semibold text-amber-800">En retard</p>
              <p className="mt-1 text-2xl font-bold text-amber-900">{overdueInvoices.length}</p>
              <p className="mt-0.5 text-xs text-amber-800">{formatDZD(overdueInvoices.reduce((sum, invoice) => sum + unpaidBalance(invoice), 0))} à relancer</p>
            </div>
          </div>
          <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white/60 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-ink-primary">Dépenses enregistrées</p>
                <p className="mt-0.5 text-xs text-ink-secondary">{expenses.length} opérations dans le module finances</p>
              </div>
              <span className="text-lg font-bold text-ink-primary">{formatDZD(totalExpenses)}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <div className="glass-card rounded-[24px] p-5 md:p-7 xl:col-span-3">
          <SectionHeading icon={CircleAlert} title="À traiter en priorité" description="Élèves, paiements ou personnel qui nécessitent un suivi" />
          <div className="mt-5 space-y-3">
            {attentionItems.length ? attentionItems.map((item) => (
              <button key={item.key} onClick={() => setActivePage(item.action)} className="flex w-full items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/65 p-4 text-left transition hover:-translate-y-0.5 hover:bg-white hover:shadow-sm">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.tone === "red" ? "bg-red-500" : item.tone === "amber" ? "bg-amber-500" : item.tone === "violet" ? "bg-indigo-500" : "bg-sky-500"}`} />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">{item.type}</span>
                  <span className="mt-0.5 block truncate text-sm font-bold text-ink-primary">{item.title}</span>
                  <span className="mt-0.5 block text-xs text-ink-secondary">{item.detail}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
              </button>
            )) : (
              <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-5 text-emerald-900">
                <CircleCheck className="h-5 w-5 shrink-0" />
                <div><p className="font-semibold">Aucun point prioritaire détecté</p><p className="mt-0.5 text-xs">Les indicateurs suivis sont dans les limites configurées.</p></div>
              </div>
            )}
          </div>
        </div>

        <div className="glass-card rounded-[24px] p-5 md:p-7 xl:col-span-2">
          <SectionHeading icon={BookOpen} title="Charge enseignante" description={`${teacherHours} h par semaine réparties entre ${teachers.length} enseignants`} action="Voir l’équipe" onAction={() => setActivePage("teachers")} />
          <div className="mt-6 space-y-5">
            {busiestTeachers.map((teacher) => {
              const hours = Number(teacher.hoursPerWeek) || 0;
              return (
                <div key={teacher.id}>
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <div className="min-w-0"><p className="truncate text-sm font-semibold text-ink-primary">{teacher.name}</p><p className="truncate text-xs text-ink-secondary">{teacher.subject}</p></div>
                    <span className="shrink-0 text-sm font-bold text-ink-primary">{hours} h</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-sky-500" style={{ width: `${(hours / maxTeacherHours) * 100}%` }} /></div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-200/70 pt-5">
            <div><p className="text-xs text-ink-secondary">Moyenne par enseignant</p><p className="mt-1 text-xl font-bold text-ink-primary">{teachers.length ? (teacherHours / teachers.length).toFixed(1) : "0.0"} h</p></div>
            <div><p className="text-xs text-ink-secondary">Absences signalées</p><p className="mt-1 text-xl font-bold text-ink-primary">{teachersAbsent.length}</p></div>
          </div>
        </div>
      </section>

      <section className="glass-card rounded-[24px] p-5 md:p-7">
        <SectionHeading icon={Clock3} title="Pointage en cours" description={`Résumé des ${rollCallEntries.length} fiches présentes dans le pointage actuel`} action="Ouvrir les présences" onAction={() => setActivePage("attendance")} />
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-4"><p className="text-xs font-semibold text-ink-secondary">Pointés présents</p><p className="mt-1 text-2xl font-bold text-emerald-700">{presentCount}</p></div>
          <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-4"><p className="text-xs font-semibold text-ink-secondary">Absences saisies</p><p className="mt-1 text-2xl font-bold text-red-600">{absentCount}</p></div>
          <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-4"><p className="text-xs font-semibold text-ink-secondary">Taux de présence du pointage</p><p className="mt-1 text-2xl font-bold text-ink-primary">{rollCallEntries.length ? percent((presentCount / rollCallEntries.length) * 100) : "—"}</p></div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-ink-secondary">Ce taux porte uniquement sur les fiches actuellement saisies. Il ne représente pas encore une moyenne historique de toute l’école.</p>
      </section>
    </div>
  );
}
