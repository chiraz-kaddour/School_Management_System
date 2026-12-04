import { CoreProvider, useCore } from "./CoreContext";
import { StudentsProvider, useStudents } from "./StudentsContext";
import { AcademicsProvider, useAcademics } from "./AcademicsContext";
import { FinanceProvider, useFinance } from "./FinanceContext";
import { PortalProvider, usePortal } from "./PortalContext";

export { useCore, useStudents, useAcademics, useFinance, usePortal };

export function AppProvider({ children }) {
  return (
    <CoreProvider>
      <StudentsProvider>
        <AcademicsProvider>
          <FinanceProvider>
            <PortalProvider>{children}</PortalProvider>
          </FinanceProvider>
        </AcademicsProvider>
      </StudentsProvider>
    </CoreProvider>
  );
}

export function useApp() {
  const core = useCore();
  const students = useStudents();
  const academics = useAcademics();
  const finance = useFinance();
  const portal = usePortal();

  const handleBackupData = () => {
    const payload = {
      schoolConfig: core.schoolConfig,
      students: students.students,
      teachers: academics.teachers,
      staff: academics.staff,
      subjects: academics.subjects,
      classesList: academics.classesList,
      timetable: academics.timetable,
      invoices: finance.invoices,
      expenses: finance.expenses,
      users: core.users,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wahiba-academy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    core.logAction("Created full school data backup", "Settings");
    core.notifyToast("School backup downloaded");
  };

  const handleRestoreBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = JSON.parse(String(evt.target?.result || "{}"));
        if (data.students) students.setStudents(data.students);
        if (data.teachers) academics.setTeachers(data.teachers);
        if (data.invoices) finance.setInvoices(data.invoices);
        if (data.schoolConfig) core.setSchoolConfig(data.schoolConfig);
        core.logAction(`Restored backup from ${file.name}`, "Settings");
        core.notifyToast("Backup restored successfully");
      } catch {
        core.notifyToast("Invalid backup JSON file");
      }
    };
    reader.readAsText(file);
  };

  return {
    ...core,
    ...students,
    ...academics,
    ...finance,
    ...portal,
    handleBackupData,
    handleRestoreBackup,
  };
}
