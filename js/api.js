const DEMO_DATA_KEY = "attendanceDemoData";
const DEMO_TOKEN_KEY = "attendanceDemoToken";
const DEMO_USER_KEY = "attendanceDemoUser";

const demoStudents = [
  { student_id: "STU-2024-001", name: "Manju Kumar", email: "manju@gmail.com", department: "Computer Science", year: 3, section: "A" },
  { student_id: "STU-2024-002", name: "Aarav Sharma", email: "aarav.sharma@college.edu", department: "Computer Science", year: 3, section: "A" },
  { student_id: "STU-2024-003", name: "Diya Patel", email: "diya.patel@college.edu", department: "Computer Science", year: 3, section: "A" },
  { student_id: "STU-2024-004", name: "Rohan Mehta", email: "rohan.mehta@college.edu", department: "Computer Science", year: 3, section: "A" },
];

const demoFaculty = [
  { id: 1, name: "Priya Nair", username: "priya", department: "Computer Science", year: 3, section: "A" },
  { id: 2, name: "Arjun Rao", username: "arjun", department: "Information Technology", year: 2, section: "B" },
  { id: 3, name: "Neha Shah", username: "neha", department: "Computer Science", year: 1, section: "A" },
];

function localDate(date) {
  const value = new Date(date);
  value.setMinutes(value.getMinutes() - value.getTimezoneOffset());
  return value.toISOString().slice(0, 10);
}

function makeSeedRecords() {
  const records = [];
  const patterns = [
    ["PRESENT", "PRESENT", "PRESENT", "ABSENT", "PRESENT", "PRESENT", "HALF_DAY", "PRESENT", "PRESENT", "PRESENT", "PRESENT", "PRESENT"],
    ["PRESENT", "PRESENT", "ABSENT", "PRESENT", "PRESENT", "PRESENT", "PRESENT", "PRESENT", "ABSENT", "PRESENT", "PRESENT", "PRESENT"],
    ["PRESENT", "PRESENT", "PRESENT", "PRESENT", "PRESENT", "ABSENT", "PRESENT", "PRESENT", "PRESENT", "HALF_DAY", "PRESENT", "PRESENT"],
    ["ABSENT", "PRESENT", "PRESENT", "PRESENT", "PRESENT", "PRESENT", "PRESENT", "ABSENT", "PRESENT", "PRESENT", "PRESENT", "PRESENT"],
  ];
  demoStudents.forEach((student, studentIndex) => {
    let daysBack = 1;
    for (let index = 0; index < 12; daysBack += 1) {
      const date = new Date();
      date.setDate(date.getDate() - daysBack);
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      const status = patterns[studentIndex][index];
      records.push({
        student_id: student.student_id,
        attendance_date: localDate(date),
        check_in: status === "ABSENT" ? "-" : index % 4 === 0 ? "09:08 AM" : "08:5" + (index % 10) + " AM",
        check_out: status === "ABSENT" ? "-" : index % 5 === 0 ? "03:42 PM" : "04:1" + (index % 10) + " PM",
        status,
      });
      index += 1;
    }
  });
  return records;
}

function initialDemoData() {
  const today = localDate(new Date());
  const yesterday = localDate(new Date(Date.now() - 86400000));
  return {
    students: demoStudents,
    faculty: demoFaculty,
    records: makeSeedRecords(),
    leaves: [
      { id: 1, student_id: "STU-2024-001", student_name: "Manju Kumar", leave_type: "SL", start_date: today, end_date: today, reason: "Medical appointment", description: "Doctor's appointment; will share the supporting note with faculty.", status: "PENDING", remarks: "" },
      { id: 2, student_id: "STU-2024-001", student_name: "Manju Kumar", leave_type: "SL", start_date: yesterday, end_date: yesterday, reason: "Seasonal flu", description: "Resting at home as advised by the doctor.", status: "APPROVED", remarks: "Take care and recover soon." },
      { id: 3, student_id: "STU-2024-002", student_name: "Aarav Sharma", leave_type: "SL", start_date: today, end_date: today, reason: "Fever", description: "Unable to attend classes today.", status: "PENDING", remarks: "" },
    ],
    holidays: [
      { holiday_date: localDate(new Date(new Date().getFullYear(), 11, 25)), description: "Winter Break" },
      { holiday_date: localDate(new Date(new Date().getFullYear() + 1, 0, 1)), description: "New Year's Day" },
    ],
    notifications: [
      { id: 1, title: "Welcome to your student portal", message: "Your attendance and sick leave details are ready to view.", is_read: false },
      { id: 2, title: "Attendance reminder", message: "Remember to check in when you arrive on campus.", is_read: false },
      { id: 3, title: "Sick leave update", message: "Your previous sick leave request was approved.", is_read: true },
    ],
    nextLeaveId: 4,
    nextStudentId: 5,
    nextFacultyId: 4,
  };
}

function readDemoData() {
  try {
    const saved = localStorage.getItem(DEMO_DATA_KEY);
    if (saved) return JSON.parse(saved);
  } catch (error) {
    console.error("Could not read saved demo data.", error);
  }
  const data = initialDemoData();
  writeDemoData(data);
  return data;
}

function writeDemoData(data) {
  localStorage.setItem(DEMO_DATA_KEY, JSON.stringify(data));
}

function getToken() {
  return localStorage.getItem(DEMO_TOKEN_KEY);
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_USER_KEY) || "null");
  } catch (error) {
    console.error("Could not read the saved demo user.", error);
    return null;
  }
}

function saveSession(token, user) {
  localStorage.setItem(DEMO_TOKEN_KEY, token);
  localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
}

function logout() {
  localStorage.removeItem(DEMO_TOKEN_KEY);
  localStorage.removeItem(DEMO_USER_KEY);
  window.location.href = "index.html";
}

function demoError(message) {
  const error = new Error(message);
  error.errors = null;
  throw error;
}

function studentForUser(user) {
  return user && user.role === "STUDENT"
    ? user
    : demoStudents[0];
}

function recordsForStudent(data, studentId) {
  return data.records
    .filter((record) => record.student_id === studentId)
    .sort((a, b) => b.attendance_date.localeCompare(a.attendance_date));
}

function attendanceSummary(data, studentId) {
  const records = recordsForStudent(data, studentId);
  const present = records.filter((record) => record.status === "PRESENT").length;
  const halfDay = records.filter((record) => record.status === "HALF_DAY").length;
  const absent = records.filter((record) => record.status === "ABSENT").length;
  const eligible = present + halfDay + absent;
  const sickLeave = data.leaves
    .filter((leave) => leave.student_id === studentId && leave.status === "APPROVED")
    .reduce((days, leave) => days + Math.max(1,
      Math.round((Date.parse(leave.end_date + "T00:00:00Z") - Date.parse(leave.start_date + "T00:00:00Z")) / 86400000) + 1), 0);
  return {
    present,
    absent,
    half_day: halfDay,
    sick_leave: sickLeave,
    attendance_percentage: eligible ? Math.round(((present + halfDay * 0.5) / eligible) * 100) : 0,
    monthly: [76, 82, 79, 91, 87, 94],
  };
}

function handleDemoApi(path, method, body) {
  const data = readDemoData();
  const user = getUser();
  const today = localDate(new Date());
  const student = studentForUser(user);
  let match;

  if (path === "/attendance/today" && method === "GET") {
    const attendance = data.records.find((record) => record.student_id === student.student_id && record.attendance_date === today) || null;
    const onLeave = data.leaves.some((leave) => leave.student_id === student.student_id && leave.start_date <= today && leave.end_date >= today && leave.status === "APPROVED");
    const holiday = data.holidays.find((item) => item.holiday_date === today);
    return { attendance, on_leave: onLeave, holiday: holiday ? holiday.description : null, can_check_in: !attendance && !onLeave && !holiday, can_check_out: Boolean(attendance && attendance.check_in !== "-" && attendance.check_out === "-") };
  }
  if (path === "/analytics/my" && method === "GET") return attendanceSummary(data, student.student_id);
  if (path === "/attendance/my" && method === "GET") return { records: recordsForStudent(data, student.student_id) };
  if (path === "/attendance/check-in" && method === "POST") {
    if (data.records.some((record) => record.student_id === student.student_id && record.attendance_date === today)) demoError("You have already checked in today.");
    data.records.push({ student_id: student.student_id, attendance_date: today, check_in: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), check_out: "-", status: "INCOMPLETE" });
    writeDemoData(data);
    return { success: true };
  }
  if (path === "/attendance/check-out" && method === "POST") {
    const record = data.records.find((item) => item.student_id === student.student_id && item.attendance_date === today);
    if (!record || record.check_out !== "-") demoError("There is no active check-in to check out from.");
    record.check_out = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    record.status = "PRESENT";
    writeDemoData(data);
    return { success: true };
  }
  if (path === "/notifications" && method === "GET") return { notifications: data.notifications };
  if (path === "/notifications/unread-count" && method === "GET") return { unread: data.notifications.filter((item) => !item.is_read).length };
  if ((match = path.match(/^\/notifications\/(\d+)\/read$/)) && method === "PUT") {
    const notification = data.notifications.find((item) => item.id === Number(match[1]));
    if (notification) notification.is_read = true;
    writeDemoData(data);
    return { success: true };
  }
  if (path === "/notifications/read-all" && method === "PUT") {
    data.notifications.forEach((item) => { item.is_read = true; });
    writeDemoData(data);
    return { success: true };
  }
  if (path === "/leaves/my" && method === "GET") return { leaves: data.leaves.filter((leave) => leave.student_id === student.student_id) };
  if (path === "/leaves" && method === "POST") {
    if (body.leave_type !== "SL") demoError("Only sick leave requests are available.");
    const created = { id: data.nextLeaveId++, student_id: student.student_id, student_name: student.name, leave_type: "SL", start_date: body.start_date, end_date: body.end_date, reason: body.reason.split("\n")[0].replace(/^Reason: /, ""), description: body.reason, status: "PENDING", remarks: "" };
    data.leaves.unshift(created);
    writeDemoData(data);
    return { leave: created };
  }
  if ((match = path.match(/^\/leaves\/(\d+)\/cancel$/)) && method === "PUT") {
    const leave = data.leaves.find((item) => item.id === Number(match[1]) && item.student_id === student.student_id);
    if (leave && leave.status === "PENDING") leave.status = "CANCELLED";
    writeDemoData(data);
    return { success: true };
  }
  if ((match = path.match(/^\/leaves\/(\d+)\/review$/)) && method === "PUT") {
    const leave = data.leaves.find((item) => item.id === Number(match[1]));
    if (!leave || leave.status !== "PENDING") demoError("This request is no longer pending.");
    leave.status = body.decision;
    leave.remarks = body.remarks || "";
    writeDemoData(data);
    return { success: true };
  }
  if (path === "/analytics/dashboard" && method === "GET") {
    const todayRecords = data.records.filter((record) => record.attendance_date === today);
    const count = (status) => todayRecords.filter((record) => record.status === status).length;
    return {
      total_students: data.students.length,
      total_faculty: data.faculty.length,
      today: {
        present: count("PRESENT"),
        half_day: count("HALF_DAY"),
        incomplete: count("INCOMPLETE"),
        absent: count("ABSENT"),
        on_leave: data.leaves.filter((leave) => leave.start_date <= today && leave.end_date >= today && leave.status === "APPROVED").length,
        not_marked: Math.max(0, data.students.length - todayRecords.length),
      },
      pending_leave_requests: data.leaves.filter((leave) => leave.status === "PENDING").length,
      monthly: [76, 82, 79, 91, 87, 94],
    };
  }
  if (path.startsWith("/class-attendance") && method === "GET") {
    const date = new URLSearchParams(path.split("?")[1] || "").get("date") || today;
    return { students: data.students.map((item) => {
      const record = data.records.find((row) => row.student_id === item.student_id && row.attendance_date === date);
      return { ...item, check_in: record ? record.check_in : "-", check_out: record ? record.check_out : "-", status: record ? record.status : "NOT_MARKED" };
    }) };
  }
  if ((match = path.match(/^\/class-attendance\/student\/([^/]+)$/)) && method === "PUT") {
    const studentId = decodeURIComponent(match[1]);
    let record = data.records.find((item) => item.student_id === studentId && item.attendance_date === body.date);
    if (!record) {
      record = { student_id: studentId, attendance_date: body.date, check_in: "-", check_out: "-", status: body.status };
      data.records.push(record);
    } else record.status = body.status;
    writeDemoData(data);
    return { success: true };
  }
  if (path === "/students" && method === "GET") return { students: data.students };
  if (path === "/students" && method === "POST") {
    if (data.students.some((item) => item.student_id === body.student_id)) demoError("That student ID already exists.");
    data.students.push(body);
    writeDemoData(data);
    return { student: body };
  }
  if ((match = path.match(/^\/students\/([^/]+)$/))) {
    const id = decodeURIComponent(match[1]);
    const index = data.students.findIndex((item) => item.student_id === id);
    if (method === "PUT" && index >= 0) data.students[index] = { ...data.students[index], ...body };
    else if (method === "DELETE" && index >= 0) data.students.splice(index, 1);
    writeDemoData(data);
    return { success: true };
  }
  if (path.startsWith("/leaves?") && method === "GET") {
    const status = new URLSearchParams(path.split("?")[1] || "").get("status");
    return { leaves: data.leaves.filter((leave) => leave.leave_type === "SL" && (!status || leave.status === status)) };
  }
  if (path === "/holidays" && method === "GET") return { holidays: data.holidays };
  if (path === "/holidays" && method === "POST") {
    data.holidays.push({ holiday_date: body.date, description: body.description });
    writeDemoData(data);
    return { success: true };
  }
  if ((match = path.match(/^\/holidays\/([^/]+)$/)) && method === "DELETE") {
    data.holidays = data.holidays.filter((item) => item.holiday_date !== decodeURIComponent(match[1]));
    writeDemoData(data);
    return { success: true };
  }
  if (path === "/faculty" && method === "GET") return { faculty: data.faculty };
  if (path === "/faculty" && method === "POST") {
    const faculty = { ...body, id: data.nextFacultyId++ };
    data.faculty.push(faculty);
    writeDemoData(data);
    return { faculty };
  }
  if ((match = path.match(/^\/faculty\/(\d+)$/))) {
    const id = Number(match[1]);
    const index = data.faculty.findIndex((item) => item.id === id);
    if (method === "PUT" && index >= 0) data.faculty[index] = { ...data.faculty[index], ...body };
    else if (method === "DELETE" && index >= 0) data.faculty.splice(index, 1);
    writeDemoData(data);
    return { success: true };
  }
  demoError("This demo action is not available.");
}

async function api(path, method = "GET", body = null) {
  return { success: true, data: handleDemoApi(path, method, body || {}) };
}
