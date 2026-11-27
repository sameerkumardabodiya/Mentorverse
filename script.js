/* script.js
   Connects our HTML pages to backend.js.
   backend.js must be loaded before this file. */


/* ---------- Small helpers ---------- */

// Returns the text of every ticked checkbox with this name
function getChecked(form, name) {
  var boxes = form.querySelectorAll('input[name="' + name + '"]:checked');
  var list = [];

  for (var i = 0; i < boxes.length; i++) {
    list.push(boxes[i].parentElement.textContent.trim());
  }
  return list;
}

// Returns the text shown in a dropdown (example: "Weekends")
function getSelectedText(select) {
  return select.options[select.selectedIndex].text;
}

function showMessage(element, text, type) {
  element.textContent = text;
  element.className = "form-message " + type;
}


/* ---------- "Hi, Name | Log out" in the menu (every page) ---------- */

var loggedInStudent = getCurrentStudent();
var navBar = document.querySelector("nav");

if (loggedInStudent !== null && navBar) {
  var chip = document.createElement("span");
  chip.className = "user-chip";
  chip.textContent = "Hi, " + loggedInStudent.name.split(" ")[0] + " ";

  var logoutLink = document.createElement("a");
  logoutLink.href = "#";
  logoutLink.textContent = "Log out";
  logoutLink.addEventListener("click", function (event) {
    event.preventDefault();
    logout();
    window.location.href = "./introai.html";
  });

  chip.appendChild(logoutLink);
  navBar.appendChild(chip);
}


/* ---------- Home page (introai.html) ---------- */

var counter = document.getElementById("live-counter");

if (counter) {
  var counts = getCounts();
  counter.textContent = "So far: " + counts.mentors + " mentors, " + counts.students + " students and " + counts.sessions + " completed sessions.";
}

var loginForm = document.getElementById("login-form");

if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var message = document.getElementById("login-message");
    var found = loginStudent(document.getElementById("login-roll").value.trim());

    if (found === null) {
      showMessage(message, "No student found with this roll number. Please sign up first.", "error");
      return;
    }

    showMessage(message, "Welcome back, " + found.name + "!", "success");
    setTimeout(function () {
      window.location.href = "./dashboard.html";
    }, 1000);
  });
}


/* ---------- Student sign up (student.html) ---------- */

var studentForm = document.querySelector("#student-signup form");

if (studentForm) {
  studentForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var message = document.getElementById("form-message");
    var interests = getChecked(studentForm, "interests");

    if (interests.length === 0) {
      showMessage(message, "Please choose at least one interest.", "error");
      return;
    }

    var student = {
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

    var alreadyRegistered = findStudent(student.rollNumber) !== null;
    saveStudent(student);

    var hello = "Welcome, ";
    if (alreadyRegistered) {
      hello = "Welcome back, ";
    }
    showMessage(message, hello + student.name + "! Taking you to mentor matching...", "success");

    setTimeout(function () {
      window.location.href = "./match.html";
    }, 1500);
  });
}


/* ---------- Mentor sign up (mentor.html) ---------- */

var mentorForm = document.querySelector("#mentor-signup form");

if (mentorForm) {
  mentorForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var message = document.getElementById("form-message");
    var skills = getChecked(mentorForm, "skills");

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

    setTimeout(function () {
      window.location.href = "./introai.html";
    }, 2000);
  });
}


/* ---------- Find a mentor (match.html) ---------- */

var findMentorButton = document.getElementById("find-mentor-button");

if (findMentorButton) {
  var loadingState = document.getElementById("loading-state");
  var matchResults = document.getElementById("match-results");
  var matchGrid = document.getElementById("match-grid");
  var selectionMessage = document.getElementById("selection-message");
  var student = getCurrentStudent();

  if (student === null) {
    // Nobody signed up yet
    document.getElementById("login-notice").hidden = false;
    document.getElementById("match-content").hidden = true;
  }

  findMentorButton.addEventListener("click", function () {
    loadingState.hidden = false;
    matchResults.hidden = true;

    findMentorButton.disabled = true;
    findMentorButton.textContent = "Finding Your Best Mentors...";

    setTimeout(function () {
      showMatches(student);

      loadingState.hidden = true;
      matchResults.hidden = false;

      findMentorButton.disabled = false;
      findMentorButton.textContent = "Find the Best Mentor for Me";

      matchResults.scrollIntoView({
        behavior: "smooth"
      });
    }, 1800);
  });
}

function showMatches(student) {
  var matches = findBestMentors(student);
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
    html += '<button class="choose-mentor-button" type="button" data-index="' + i + '">Choose ' + safe(firstName) + "</button>";
    html += "</article>";
  }

  matchGrid.innerHTML = html;

  // Make every "Choose" button work
  var buttons = matchGrid.querySelectorAll(".choose-mentor-button");

  for (var j = 0; j < buttons.length; j++) {
    buttons[j].addEventListener("click", function (event) {
      var button = event.target;
      var chosen = matches[button.dataset.index];
      var area = chosen.shared.length > 0 ? chosen.shared.join(", ") : chosen.mentor.skills.join(", ");

      var worked = sendRequest(student, chosen.mentor.name, area);

      if (worked === false) {
        selectionMessage.textContent = "You already sent a request to " + chosen.mentor.name + ".";
        return;
      }

      selectionMessage.textContent = "Your mentorship request has been sent to " + chosen.mentor.name + ".";

      button.textContent = "Request Sent";
      button.disabled = true;

      setTimeout(function () {
        window.location.href = "./dashboard.html";
      }, 1500);
    });
  }
}


/* ---------- Dashboard (dashboard.html) ---------- */

var requestGrid = document.getElementById("request-grid");

if (requestGrid) {
  var dashStudent = getCurrentStudent();

  if (dashStudent === null) {
    document.getElementById("login-notice").hidden = false;
    document.getElementById("dashboard-content").hidden = true;
  } else {
    checkReplies(dashStudent);
    showDashboard(dashStudent);

    // Look for mentor replies every 2 seconds
    setInterval(function () {
      if (checkReplies(dashStudent)) {
        showDashboard(dashStudent);
      }
    }, 2000);

    document.getElementById("submit-feedback").addEventListener("click", function () {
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

      saveFeedback(dashStudent, mentorName, Number(ratingBox.value), comment);
      showMessage(message, "Thank you! Your feedback was submitted.", "success");
      document.getElementById("feedback-comment").value = "";
      ratingBox.checked = false;
    });
  }
}

function showDashboard(student) {
  showRequests(student);
  showMeetings(student);
  showFeedbackMentors(student);
}

function showRequests(student) {
  var requests = getMine("requests", student);
  var html = "";

  if (requests.length === 0) {
    html = '<p>You have not sent any requests yet. <a href="match.html">Find a mentor</a>.</p>';
  }

  for (var i = requests.length - 1; i >= 0; i--) {
    var r = requests[i];
    var text = "Your request is waiting for " + r.mentorName.split(" ")[0] + "'s response.";
    if (r.status === "Accepted") {
      text = r.mentorName.split(" ")[0] + " has accepted your mentorship request.";
    }

    html += '<article class="request-card">';
    html += '<p class="status-badge ' + r.status.toLowerCase() + '">' + r.status + "</p>";
    html += "<h3>" + safe(r.mentorName) + "</h3>";
    html += "<p><strong>Mentoring Area:</strong> " + safe(r.area) + "</p>";
    html += "<p><strong>Request Sent:</strong> " + r.sentOn + "</p>";
    html += "<p>" + safe(text) + "</p>";
    if (r.status === "Pending") {
      html += '<button type="button" class="small-button cancel-button" data-time="' + r.time + '">Cancel Request</button>';
    }
    html += "</article>";
  }

  requestGrid.innerHTML = html;

  var cancelButtons = requestGrid.querySelectorAll(".cancel-button");

  for (var j = 0; j < cancelButtons.length; j++) {
    cancelButtons[j].addEventListener("click", function (event) {
      cancelRequest(Number(event.target.dataset.time));
      showDashboard(student);
    });
  }
}

function showMeetings(student) {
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
      html += '<td><button type="button" class="small-button done-button" data-id="' + m.id + '">Mark Completed</button></td>';
    } else {
      html += "<td>-</td>";
    }
    html += "</tr>";
  }

  var body = document.getElementById("meeting-body");
  body.innerHTML = html;

  var doneButtons = body.querySelectorAll(".done-button");

  for (var j = 0; j < doneButtons.length; j++) {
    doneButtons[j].addEventListener("click", function (event) {
      markMeetingDone(Number(event.target.dataset.id));
      showDashboard(student);
    });
  }
}

// The feedback list shows only mentors you finished a meeting with
function showFeedbackMentors(student) {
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
