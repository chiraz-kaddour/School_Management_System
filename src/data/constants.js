// Only static configuration lives here (menus per role). All school data comes from the database.
export const SCHOOL_NAME = "Wahiba Help Academy";

export const ROLE_BACKGROUNDS = {
  Admin: "linear-gradient(135deg, #bae6fd 0%, #c7d2fe 52%, #ddd6fe 100%)",
  Teacher: "linear-gradient(135deg, #a7f3d0 0%, #99f6e4 52%, #bae6fd 100%)",
  Parent: "linear-gradient(135deg, #d9f99d 0%, #a7f3d0 52%, #99f6e4 100%)",
  Student: "linear-gradient(135deg, #fed7aa 0%, #fde68a 52%, #bae6fd 100%)",
};

// The role comes from the database at login; this decides which menu items that role sees.
export const NAV = {
  Admin: ["dashboard", "students", "parents", "teachers", "academics", "timetable", "attendance", "learning", "finance", "communication", "reports", "users"],
  Teacher: ["dashboard", "students", "timetable", "attendance", "learning", "my-salary", "announcements", "events"],
  Parent: ["overview", "my-timetable", "my-attendance", "results", "homework", "fees", "announcements", "events", "profile"],
  Student: ["overview", "my-timetable", "my-attendance", "results", "homework", "exams", "fees", "announcements", "events", "profile"],
};

export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
