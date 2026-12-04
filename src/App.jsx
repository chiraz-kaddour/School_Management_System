import { useApp } from "./context/AppContext";
import AuthScreen from "./pages/AuthScreen";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Toast from "./components/Toast";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Students from "./pages/Students";
import Teachers from "./pages/Teachers";
import Academics from "./pages/Academics";
import Attendance from "./pages/Attendance";
import Timetable from "./pages/Timetable";
import Finance from "./pages/Finance";
import Portal from "./pages/Portal";
import Communication from "./pages/Communication";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

const PAGES = {
  dashboard: Dashboard,
  users: Users,
  students: Students,
  teachers: Teachers,
  academics: Academics,
  attendance: Attendance,
  timetable: Timetable,
  finance: Finance,
  portal: Portal,
  communication: Communication,
  reports: Reports,
  settings: Settings,
};

export default function App() {
  const { isAuthenticated, setIsAuthenticated, setCurrentRole, setActivePage, activePage, schoolConfig } = useApp();

  if (!isAuthenticated) {
    return (
      <AuthScreen
        onLogin={(role) => {
          setCurrentRole(role);
          setActivePage(role === "Parent" || role === "Student" ? "portal" : "dashboard");
          setIsAuthenticated(true);
        }}
        schoolName={schoolConfig.name}
      />
    );
  }

  const Page = PAGES[activePage] || Dashboard;

  return (
    <div className="min-h-screen p-4 md:p-6 flex flex-col lg:flex-row gap-6 max-w-[1600px] mx-auto">
      <Toast />
      <Sidebar />
      <main className="flex-1 flex flex-col gap-5 min-w-0">
        <Header />
        <Page />
      </main>
    </div>
  );
}
