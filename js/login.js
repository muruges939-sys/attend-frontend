const message = document.getElementById("message");

function showMessage(text, isError = true) {
  message.textContent = text;
  message.className = "message " + (isError ? "error" : "ok");
}

function showTab(name) {
  const student = name === "student";
  document.getElementById("student-box").classList.toggle("hidden", !student);
  document.getElementById("staff-box").classList.toggle("hidden", student);
  document.getElementById("tab-student").classList.toggle("active", student);
  document.getElementById("tab-staff").classList.toggle("active", !student);
  document.getElementById("tab-student").setAttribute("aria-selected", String(student));
  document.getElementById("tab-staff").setAttribute("aria-selected", String(!student));
  showMessage("");
}

function goToDashboard(user) {
  window.location.href = user.role === "STUDENT" ? "student.html" : "staff.html";
}

document.getElementById("tab-student").addEventListener("click", () => showTab("student"));
document.getElementById("tab-staff").addEventListener("click", () => showTab("staff"));

document.getElementById("student-login").addEventListener("click", () => {
  const button = document.getElementById("student-login");
  const email = document.getElementById("email").value.trim();
  if (!email) return showMessage("Please enter your email.");
  if (email.toLowerCase() !== "manju@gmail.com") {
    showMessage("Use the demo student email: manju@gmail.com");
    return;
  }
  const user = {
    role: "STUDENT", name: "Manju Kumar", email: "manju@gmail.com",
    student_id: "STU-2024-001", department: "Computer Science", year: 3, section: "A",
  };
  saveSession("demo-student-session", user);
  goToDashboard(user);
});

document.getElementById("staff-login").addEventListener("click", () => {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  if (!username || !password) return showMessage("Enter username and password.");
  let user;
  if (username === "admin" && password === "Admin@123") {
    user = { role: "ADMIN", name: "System Administrator", department: "Administration" };
  } else if (username === "priya" && password === "priya@123") {
    user = { role: "FACULTY", name: "Priya Nair", username: "priya", department: "Computer Science", year: 3, section: "A" };
  } else {
    showMessage("Those demo credentials aren't recognized.");
    return;
  }
  saveSession("demo-" + user.role.toLowerCase() + "-session", user);
  goToDashboard(user);
});