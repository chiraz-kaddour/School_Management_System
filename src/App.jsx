import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useApp } from "./context/AppContext";
import AuthScreen from "./pages/AuthScreen";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Toast from "./components/Toast";
import CredentialsModal from "./components/CredentialsModal";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Students from "./pages/Students";
import Teachers from "./pages/Teachers";
import Academics from "./pages/Academics";
import Attendance from "./pages/Attendance";
import Timetable from "./pages/Timetable";
import Finance from "./pages/finance/Finance";
import Portal from "./pages/Portal";
import Communication from "./pages/Communication";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Parents from "./pages/Parents";
import ChangePassword from "./pages/ChangePassword";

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
  parents: Parents,
  "change-password": ChangePassword,
};

export default function App() {
  const { user, isAuthenticated, setIsAuthenticated, setCurrentRole, setActivePage, activePage, schoolConfig } = useApp();
  const pageContainerRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !pageContainerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        pageContainerRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", clearProps: "transform" }
      );
    }, pageContainerRef);
    return () => ctx.revert();
  }, [activePage, isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <>
        <Toast />
        <AuthScreen
          onLogin={(role) => {
            setCurrentRole(role);
            setActivePage(role === "Parent" || role === "Student" ? "portal" : "dashboard");
            setIsAuthenticated(true);
          }}
          schoolName={schoolConfig.name}
        />
      </>
    );
  }

  if (user?.must_change_password) {
    return (
      <>
        <Toast />
        <ChangePassword forced />
      </>
    );
  }

  const Page = PAGES[activePage] || Dashboard;

  return (
    <div className="min-h-screen p-3 md:p-5 flex flex-col lg:flex-row gap-4 max-w-[1600px] mx-auto">
      <Toast />
      <CredentialsModal />
      <Sidebar />
      <main className="flex-1 flex flex-col gap-4 min-w-0">
        <Header />
        <div className="glass-content rounded-[28px] p-6 md:p-9 flex-1">
          <div ref={pageContainerRef} key={activePage}>
            <Page />
          </div>
        </div>
      </main>
    </div>
  );
}
