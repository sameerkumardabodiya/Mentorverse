var student = getCurrentStudent();
var matches = [];

function getChecked(name) {
  var boxes = document.getElementsByName(name);
  var list = [];

  for (var i = 0; i < boxes.length; i++) {
    if (boxes[i].checked) {
      list.push(boxes[i].parentElement.textContent.trim());
    }
  }
  return list;
}

function getSelectedText(select) {
  return select.options[select.selectedIndex].text;
}

function showMessage(element, text, type) {
  element.textContent = text;
  element.className = "form-message " + type;
}

function logoutNow() {
  logout();
  window.location.href = "index.html";
}

function goTo(page, wait) {
  setTimeout(function () {
    window.location.href = page;
  }, wait);
}


var navBar = document.querySelector("nav");

if (student !== null && navBar) {
  var userFirstName = student.name.split(" ")[0];
  navBar.innerHTML += '<span class="user-chip">Hi, ' + safe(userFirstName) + ' <a href="#" onclick="logoutNow(); return false;">Log out</a></span>';
}


var counter = document.getElementById("live-counter");

if (counter) {
  var counts = getCounts();
  counter.textContent = "So far: " + counts.mentors + " mentors, " + counts.students + " students and " + counts.sessions + " completed sessions.";
}

var loginForm = document.getElementById("login-form");

if (loginForm) {
  loginForm.onsubmit = function (event) {
    event.preventDefault();
    var message = document.getElementById("login-message");
    var found = loginStudent(document.getElementById("login-roll").value.trim());

    if (found === null) {
      showMessage(message, "No student found with this roll number. Please sign up first.", "error");
      return;
    }

    showMessage(message, "Welcome back, " + found.name + "!", "success");
    goTo("dashboard.html", 1000);
  };
}


var studentForm = document.querySelector("#student-signup form");

if (studentForm) {
  studentForm.onsubmit = function (event) {
    event.preventDefault();
    var message = document.getElementById("form-message");
    var interests = getChecked("interests");

    if (interests.length === 0) {
      showMessage(message, "Please choose at least one interest.", "error");
      return;
    }

    var newStudent = {
      name: studentForm.elements["student-name"].value,
      email: studentForm.elements["student-email"].value,
      rollNumber: studentForm.elements["roll-number"].value,
      programme: getSelectedText(studentForm.elements["program"]),
      year: getSelectedText(studentForm.elements["year"]),
      interests: interests,
      goal: getSelectedText(studentForm.elements["goal"]),
      availability: getSelectedText(studentForm.elements["availability"]),
      message: studentForm.elements["message"].value
    };

    var hello = "Welcome, ";
    if (findStudent(newStudent.rollNumber) !== null) {
      hello = "Welcome back, ";
    }

    saveStudent(newStudent);
    showMessage(message, hello + newStudent.name + "! Taking you to mentor matching...", "success");
    goTo("match.html", 1500);
  };
}


var mentorForm = document.querySelector("#mentor-signup form");

if (mentorForm) {
  mentorForm.onsubmit = function (event) {
    event.preventDefault();
    var message = document.getElementById("form-message");
    var skills = getChecked("skills");

    if (skills.length === 0) {
      showMessage(message, "Please choose at least one skill.", "error");
      return;
    }

    var mentor = {
      name: mentorForm.elements["mentor-name"].value,
      email: mentorForm.elements["mentor-email"].value,
      rollNumber: mentorForm.elements["mentor-roll-number"].value,
      programme: getSelectedText(mentorForm.elements["mentor-program"]),
      year: getSelectedText(mentorForm.elements["mentor-year"]),
      skills: skills,
      experience: mentorForm.elements["experience"].value,
      availability: getSelectedText(mentorForm.elements["mentor-availability"])
    };

    saveMentor(mentor);
    showMessage(message, "Thank you, " + mentor.name + "! Your mentor profile is saved. Students can now find you.", "success");
    goTo("index.html", 2000);
  };
}


var findMentorButton = document.getElementById("find-mentor-button");

if (findMentorButton) {
  if (student === null) {
    document.getElementById("login-notice").hidden = false;
    document.getElementById("match-content").hidden = true;
  }

  findMentorButton.onclick = function () {
    document.getElementById("loading-state").hidden = false;
    document.getElementById("match-results").hidden = true;

    findMentorButton.disabled = true;
    findMentorButton.textContent = "Finding Your Best Mentors...";

    setTimeout(function () {
      showMatches();

      document.getElementById("loading-state").hidden = true;
      document.getElementById("match-results").hidden = false;

      findMentorButton.disabled = false;
      findMentorButton.textContent = "Find the Best Mentor for Me";

      document.getElementById("match-results").scrollIntoView({ behavior: "smooth" });
    }, 1800);
  };
}

function showMatches() {
  matches = findBestMentors(student);
  var html = "";

  for (var i = 0; i < matches.length; i++) {
    var m = matches[i];
    var firstName = m.mentor.name.split(" ")[0];

    var cardClass = "match-card";
    var badge = m.score + "% Match";
    if (i === 0) {
      cardClass = "match-card best-match";
      badge = "Best Match for You · " + m.score + "% Match";
    }

    html += '<article class="' + cardClass + '">';
    html += '<p class="match-badge">' + badge + "</p>";
    html += "<h3>" + safe(m.mentor.name) + "</h3>";
    html += "<p><strong>Programme:</strong> " + safe(m.mentor.programme) + "</p>";
    html += "<p><strong>Year:</strong> " + safe(m.mentor.year) + "</p>";
    html += "<p><strong>Availability:</strong> " + safe(m.mentor.availability) + "</p>";
    html += "<p><strong>Rating:</strong> " + getRating(m.mentor.name) + "</p>";
    html += "<h4>Why this mentor matches you</h4>";
    html += "<p>" + safe(m.reason) + "</p>";
    html += '<button class="choose-mentor-button" type="button" onclick="chooseMentor(' + i + ')">Choose ' + safe(firstName) + "</button>";
    html += "</article>";
  }

  document.getElementById("match-grid").innerHTML = html;
}

function chooseMentor(index) {
  var chosen = matches[index];
  var message = document.getElementById("selection-message");

  var area = chosen.mentor.skills.join(", ");
  if (chosen.shared.length > 0) {
    area = chosen.shared.join(", ");
  }

  var worked = sendRequest(student, chosen.mentor.name, area);

  if (worked === false) {
    message.textContent = "You already sent a request to " + chosen.mentor.name + ".";
    return;
  }

  message.textContent = "Your mentorship request has been sent to " + chosen.mentor.name + ".";

  var button = document.getElementsByClassName("choose-mentor-button")[index];
  button.textContent = "Request Sent";
  button.disabled = true;

  goTo("dashboard.html", 1500);
}


var requestGrid = document.getElementById("request-grid");

if (requestGrid) {
  if (student === null) {
    document.getElementById("login-notice").hidden = false;
    document.getElementById("dashboard-content").hidden = true;
  } else {
    checkReplies(student);
    showDashboard();

    setInterval(function () {
      if (checkReplies(student)) {
        showDashboard();
      }
    }, 2000);

    document.getElementById("submit-feedback").onclick = function () {
      var mentorName = document.getElementById("feedback-mentor").value;
      var ratingBox = document.querySelector('input[name="rating"]:checked');
      var comment = document.getElementById("feedback-comment").value;
      var message = document.getElementById("feedback-message");

      if (mentorName === "") {
        showMessage(message, "Please choose a mentor.", "error");
        return;
      }
      if (ratingBox === null) {
        showMessage(message, "Please choose a rating.", "error");
        return;
      }

      saveFeedback(student, mentorName, Number(ratingBox.value), comment);
      showMessage(message, "Thank you! Your feedback was submitted.", "success");
      document.getElementById("feedback-comment").value = "";
      ratingBox.checked = false;
    };
  }
}

function showDashboard() {
  showRequests();
  showMeetings();
  showFeedbackMentors();
}

function cancelNow(time) {
  cancelRequest(time);
  showDashboard();
}

function doneNow(id) {
  markMeetingDone(id);
  showDashboard();
}

function showRequests() {
  var requests = getMine("requests", student);
  var html = "";

  if (requests.length === 0) {
    html = '<p>You have not sent any requests yet. <a href="match.html">Find a mentor</a>.</p>';
  }

  for (var i = requests.length - 1; i >= 0; i--) {
    var r = requests[i];
    var firstName = r.mentorName.split(" ")[0];

    var text = "Your request is waiting for " + firstName + "'s response.";
    if (r.status === "Accepted") {
      text = firstName + " has accepted your mentorship request.";
    }

    html += '<article class="request-card">';
    html += '<p class="status-badge ' + r.status.toLowerCase() + '">' + r.status + "</p>";
    html += "<h3>" + safe(r.mentorName) + "</h3>";
    html += "<p><strong>Mentoring Area:</strong> " + safe(r.area) + "</p>";
    html += "<p><strong>Request Sent:</strong> " + r.sentOn + "</p>";
    html += "<p>" + safe(text) + "</p>";
    if (r.status === "Pending") {
      html += '<button type="button" class="small-button cancel-button" onclick="cancelNow(' + r.time + ')">Cancel Request</button>';
    }
    html += "</article>";
  }

  requestGrid.innerHTML = html;
}

function showMeetings() {
  var meetings = getMine("meetings", student);
  var html = "";

  if (meetings.length === 0) {
    html = '<tr><td colspan="6">No meetings yet. A meeting appears when a mentor accepts your request.</td></tr>';
  }

  for (var i = 0; i < meetings.length; i++) {
    var m = meetings[i];

    html += "<tr>";
    html += "<td>" + safe(m.mentorName) + "</td>";
    html += "<td>" + m.date + "</td>";
    html += "<td>" + m.time + "</td>";
    html += "<td>" + m.topic + "</td>";
    html += '<td><span class="status-badge ' + m.status.toLowerCase() + '">' + m.status + "</span></td>";

    if (m.status === "Upcoming") {
      html += '<td><button type="button" class="small-button done-button" onclick="doneNow(' + m.id + ')">Mark Completed</button></td>';
    } else {
      html += "<td>-</td>";
    }
    html += "</tr>";
  }

  document.getElementById("meeting-body").innerHTML = html;
}

function showFeedbackMentors() {
  var select = document.getElementById("feedback-mentor");
  var chosen = select.value;
  var meetings = getMine("meetings", student);
  var names = [];
  var html = '<option value="">Complete a meeting to unlock feedback</option>';

  for (var i = 0; i < meetings.length; i++) {
    if (meetings[i].status === "Completed" && names.indexOf(meetings[i].mentorName) === -1) {
      names.push(meetings[i].mentorName);
    }
  }

  if (names.length > 0) {
    html = '<option value="">Choose a mentor</option>';
  }

  for (var k = 0; k < names.length; k++) {
    html += '<option value="' + safe(names[k]) + '">' + safe(names[k]) + "</option>";
  }

  select.innerHTML = html;
  select.value = chosen;
}
