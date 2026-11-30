// Only students may open this page
const user = getUser();
if (!getToken() || !user || user.role !== "STUDENT") {
  logout();
}

const $ = (id) => document.getElementById(id);
let approvedLeaveToday = false;

function setMessage(text, isError = true) {
  $("action-msg").textContent = text;
  $("action-msg").className = "message " + (isError ? "error" : "ok");
}

function setLeaveMsg(text, isError = true) {
  $("leave-msg").textContent = text;
  $("leave-msg").className = "message " + (isError ? "error" : "ok");
}

function cell(text) {
  const td = document.createElement("td");
  td.textContent = text ?? "-";
  return td;
}

function emptyRow(colspan, text) {
  const tr = document.createElement("tr");
  const td = cell(text);
  td.colSpan = colspan;
  td.className = "empty-cell";
  tr.append(td);
  return tr;
}

function emptyListItem(text) {
  const li = document.createElement("li");
  li.className = "empty-cell";
  li.textContent = text;
  return li;
}

function statusCell(status) {
  const td = document.createElement("td");
  if (!status) {
    td.textContent = "-";
    return td;
  }
  const tag = document.createElement("span");
  tag.className = "tag " + status;
  tag.textContent = status.replace(/_/g, " ");
  td.append(tag);
  return td;
}

async function loadToday() {
  const d = (await api("/attendance/today")).data;
  const attendance = d.attendance;
  approvedLeaveToday = Boolean(d.on_leave);

  let text = "Not checked in yet.";
  if (d.holiday) text = "Holiday: " + d.holiday;
  else if (approvedLeaveToday) text = "You are on approved sick leave today. Attendance actions are unavailable.";
  else if (attendance && attendance.check_out) {
    text = `Checked in ${attendance.check_in}, checked out ${attendance.check_out}. Status: ${attendance.status}`;
  } else if (attendance) {
    text = `Checked in at ${attendance.check_in}. Please check out before leaving.`;
  }
  $("today-status").textContent = text;
  $("btn-in").disabled = approvedLeaveToday || !d.can_check_in;
  $("btn-out").disabled = approvedLeaveToday || !d.can_check_out;
}

async function loadStats() {
  const stats = (await api("/analytics/my")).data;
  const items = [
    ["Attendance", stats.attendance_percentage + "%"],
    ["Present days", stats.present],
    ["Absent days", stats.absent],
    ["Approved sick leave days", stats.sick_leave],
  ];
  $("stats").replaceChildren(...items.map(([label, value]) => {
    const div = document.createElement("div");
    div.className = "stat";
    const number = document.createElement("b");
    number.textContent = value;
    const caption = document.createElement("span");
    caption.textContent = label;
    div.append(number, caption);
    return div;
  }));
  renderDemoCharts("attendance-chart", "monthly-chart", [
    { label: "Present", value: stats.present },
    { label: "Absent", value: stats.absent },
    { label: "Half day", value: stats.half_day },
  ], stats.monthly);
}

async function loadHistory() {
  const records = (await api("/attendance/my")).data.records;
  const rows = records.map((record) => {
    const tr = document.createElement("tr");
    tr.append(cell(record.attendance_date), cell(record.check_in), cell(record.check_out),
      statusCell(record.status));
    return tr;
  });
  $("history-records").replaceChildren(...(rows.length ? rows : [emptyRow(4, "No attendance history yet.")]));
  $("recent-history").replaceChildren(...(rows.length
    ? rows.slice(0, 5).map((row) => row.cloneNode(true))
    : [emptyRow(4, "Your recent attendance records will appear here.")]));
}

async function loadNotifications() {
  const notifications = (await api("/notifications")).data.notifications;
  const list = $("notif-list");
  list.replaceChildren(...(notifications.length ? notifications.map((notification) => {
    const li = document.createElement("li");
    if (!notification.is_read) li.className = "unread";
    const title = document.createElement("strong");
    title.textContent = notification.title;
    const message = document.createElement("small");
    message.textContent = notification.message;
    li.append(title, message);
    if (!notification.is_read) {
      li.addEventListener("click", async () => {
        try {
          await api(`/notifications/${notification.id}/read`, "PUT");
          await loadNotifications();
        } catch (error) {
          setMessage(error.message);
        }
      });
    }
    return li;
  }) : [emptyListItem("You're all caught up. No notifications yet.")]));

  const unread = (await api("/notifications/unread-count")).data.unread;
  $("unread").textContent = unread;
  $("unread").classList.toggle("hidden", unread === 0);
}

async function loadLeaves() {
  const leaves = (await api("/leaves/my")).data.leaves
    .filter((leave) => leave.leave_type === "SL");
  const rows = leaves.map((leave) => {
    const tr = document.createElement("tr");
    const action = document.createElement("td");
    if (leave.status === "PENDING") {
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "small";
      cancel.textContent = "Cancel";
      cancel.addEventListener("click", async () => {
        try {
          await api(`/leaves/${leave.id}/cancel`, "PUT");
          setLeaveMsg("Sick leave request cancelled.", false);
          await loadLeaves();
        } catch (error) {
          setLeaveMsg(error.message);
        }
      });
      action.append(cancel);
    }
    tr.append(cell(leave.start_date), cell(leave.reason), statusCell(leave.status),
      cell(leave.remarks), action);
    return tr;
  });
  $("leave-list").replaceChildren(...(rows.length ? rows : [emptyRow(5, "No sick leave requests yet.")]));
}

$("leave-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  setLeaveMsg("");
  const date = $("leave-start").value;
  const reason = $("leave-reason").value.trim();
  const description = $("leave-description").value.trim();
  if (!date || !reason || !description) {
    setLeaveMsg("Enter a leave date, reason, and description.");
    return;
  }

  const submit = $("leave-submit");
  submit.disabled = true;
  submit.textContent = "Submitting…";
  try {
    await api("/leaves", "POST", {
      leave_type: $("leave-type").value,
      start_date: date,
      end_date: date,
      reason: `Reason: ${reason}\n\nDescription: ${description}`,
    });
    setLeaveMsg("Sick leave request submitted.", false);
    $("leave-reason").value = "";
    $("leave-description").value = "";
    await loadLeaves();
  } catch (error) {
    const details = error.errors ? " " + Object.values(error.errors).join(" ") : "";
    setLeaveMsg(error.message + details);
  } finally {
    submit.disabled = false;
    submit.innerHTML = '<i data-lucide="send"></i>Submit request';
    if (window.lucide) window.lucide.createIcons();
  }
});

async function refreshAll() {
  try {
    await Promise.all([loadToday(), loadStats(), loadHistory(), loadNotifications(), loadLeaves()]);
  } catch (error) {
    setMessage(error.message);
  }
}

async function doAction(path, successText) {
  setMessage("");
  if (approvedLeaveToday) {
    setMessage("Attendance check-in and check-out are unavailable on an approved sick leave date.");
    return;
  }
  try {
    await api(path, "POST");
    setMessage(successText, false);
    await refreshAll();
  } catch (error) {
    setMessage(error.message);
  }
}

$("btn-in").addEventListener("click", () => doAction("/attendance/check-in", "Checked in successfully."));
$("btn-out").addEventListener("click", () => doAction("/attendance/check-out", "Checked out successfully."));
$("logout").addEventListener("click", logout);
$("mark-all").addEventListener("click", async () => {
  try {
    await api("/notifications/read-all", "PUT");
    await loadNotifications();
  } catch (error) {
    setMessage(error.message);
  }
});

$("welcome").textContent = "Welcome, " + user.name;
$("top-user-name").textContent = user.name;
$("avatar").textContent = (user.name || "S").trim().charAt(0).toUpperCase();
$("profile-name").textContent = user.name || "—";
$("profile-id").textContent = user.student_id || "—";
$("profile-department").textContent = user.department || "—";
$("profile-class").textContent = [user.year ? "Year " + user.year : "", user.section ? "Section " + user.section : ""]
  .filter(Boolean).join(" · ") || "—";
initDashboardNavigation();
refreshAll();
