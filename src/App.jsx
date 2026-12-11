import { useApp } from "./context/AppContext";
import AuthScreen from "./pages/AuthScreen";
import ChangePassword from "./pages/ChangePassword";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Toast from "./components/Toast";
import CredentialsModal from "./components/CredentialsModal";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Students from "./pages/Students";
import Parents from "./pages/Parents";
import Teachers from "./pages/Teachers";
import Academics from "./pages/Academics";
import Attendance from "./pages/Attendance";
import Timetable from "./pages/Timetable";
import Learning from "./pages/Learning";
import Communication from "./pages/Communication";
import Reports from "./pages/Reports";
import Portal from "./pages/Portal";
import Finance from "./pages/finance/Finance";
import MyFees from "./pages/finance/MyFees";
import MySalary from "./pages/finance/MySalary";

const PAGES = {
  dashboard: Dashboard, users: Users, students: Students, parents: Parents, teachers: Teachers,
  academics: Academics, attendance: Attendance, timetable: Timetable, learning: Learning,
  communication: Communication, reports: Reports,
  finance: Finance, fees: MyFees, "my-salary": MySalary,
};

export default function App() {
  const { user, booting, page } = useApp();

  if (booting) return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Loading…</div>;
  if (!user) return <><Toast /><AuthScreen /></>;
  if (user.must_change_password) return <><Toast /><ChangePassword forced /></>;

  const Page = PAGES[page] || Portal;
  return (
    <div className="school-shell">
      <Toast />
      <CredentialsModal />
      <Sidebar />
      <main className="school-main">
        <Header />
        <Page key={page} />
      </main>
    </div>
  );
}
