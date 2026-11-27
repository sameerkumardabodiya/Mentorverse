/* backend.js
   This file saves and finds our data.
   We use localStorage (a small storage inside the browser) as our database. */


/* ---------- 1. Save and read lists ---------- */

function getList(name) {
  var text = localStorage.getItem(name);
  if (text === null) {
    return [];
  }
  return JSON.parse(text);
}

function saveList(name, list) {
  localStorage.setItem(name, JSON.stringify(list));
}


/* ---------- 2. Starter mentors (so the site is never empty) ---------- */

function addStarterMentors() {
  var mentors = getList("mentors");
  if (mentors.length > 0) {
    return;
  }

  mentors.push({
    name: "Aarav Sharma",
    programme: "BTech Computer Science Engineering",
    year: "Fourth Year",
    availability: "Weekends",
    skills: ["Web Development", "Programming"]
  });

  mentors.push({
    name: "Riya Verma",
    programme: "BTech Computer Science Engineering",
    year: "Third Year",
    availability: "Evenings",
    skills: ["Programming", "Data Structures and Algorithms"]
  });

  mentors.push({
    name: "Neha Kapoor",
    programme: "BTech Computer Science Engineering",
    year: "Third Year",
    availability: "Flexible",
    skills: ["Career and Placement Guidance", "Programming"]
  });

  saveList("mentors", mentors);
}

addStarterMentors();


/* ---------- 3. Sign up ---------- */

// Adds a person to a list. If the roll number already exists, it replaces that person.
function addPerson(listName, person) {
  var list = getList(listName);
  var found = false;

  for (var i = 0; i < list.length; i++) {
    if (list[i].rollNumber === person.rollNumber) {
      list[i] = person;
      found = true;
    }
  }

  if (found === false) {
    list.push(person);
  }
  saveList(listName, list);
}

function saveStudent(student) {
  addPerson("students", student);
  localStorage.setItem("currentStudent", JSON.stringify(student));
}

function saveMentor(mentor) {
  addPerson("mentors", mentor);
}

// Looks for a student with this roll number. Returns null if not found.
function findStudent(rollNumber) {
  var students = getList("students");

  for (var i = 0; i < students.length; i++) {
    if (students[i].rollNumber.toLowerCase() === rollNumber.toLowerCase()) {
      return students[i];
    }
  }
  return null;
}

// "Already registered" login: finds the student and remembers them
function loginStudent(rollNumber) {
  var student = findStudent(rollNumber);

  if (student !== null) {
    localStorage.setItem("currentStudent", JSON.stringify(student));
  }
  return student;
}

function logout() {
  localStorage.removeItem("currentStudent");
}

function getCurrentStudent() {
  var text = localStorage.getItem("currentStudent");
  if (text === null) {
    return null;
  }
  return JSON.parse(text);
}


/* ---------- 4. Matching ---------- */
/* Score out of 100:
   up to 70 points for shared interests
   30 points for the same availability (15 if one person is flexible) */

function getMatch(student, mentor) {
  var shared = [];

  for (var i = 0; i < student.interests.length; i++) {
    if (mentor.skills.indexOf(student.interests[i]) !== -1) {
      shared.push(student.interests[i]);
    }
  }

  var score = 0;
  var reason = "";

  if (shared.length > 0) {
    score = Math.round((shared.length / student.interests.length) * 70);
    reason = "Can guide you in " + shared.join(", ") + ". ";
  } else {
    reason = "Teaches " + mentor.skills.join(", ") + ". ";
  }

  if (mentor.availability === student.availability) {
    score = score + 30;
    reason = reason + "Available on " + mentor.availability.toLowerCase() + ", same as you.";
  } else if (mentor.availability === "Flexible" || student.availability === "Flexible") {
    score = score + 15;
    reason = reason + "Flexible timing, so meetings are easy to fit in.";
  } else {
    reason = reason + "Prefers " + mentor.availability.toLowerCase() + ", so timing may need adjusting.";
  }

  return { mentor: mentor, score: score, shared: shared, reason: reason };
}

// Gives the 3 best mentors, best first
function findBestMentors(student) {
  var mentors = getList("mentors");
  var matches = [];

  for (var i = 0; i < mentors.length; i++) {
    matches.push(getMatch(student, mentors[i]));
  }

  matches.sort(function (a, b) {
    return b.score - a.score;
  });

  return matches.slice(0, 3);
}


/* ---------- 5. Requests and meetings ---------- */

// Returns only the items that belong to this student
function getMine(listName, student) {
  var list = getList(listName);
  var mine = [];

  for (var i = 0; i < list.length; i++) {
    if (list[i].studentRoll === student.rollNumber) {
      mine.push(list[i]);
    }
  }
  return mine;
}

// Saves a new request. Returns false if the student already asked this mentor.
function sendRequest(student, mentorName, area) {
  var requests = getList("requests");

  for (var i = 0; i < requests.length; i++) {
    if (requests[i].studentRoll === student.rollNumber && requests[i].mentorName === mentorName) {
      return false;
    }
  }

  requests.push({
    studentRoll: student.rollNumber,
    mentorName: mentorName,
    area: area,
    sentOn: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    time: Date.now(),
    status: "Pending"
  });

  saveList("requests", requests);
  return true;
}

// Makes a meeting for tomorrow at 6:00 PM
function addMeeting(student, mentorName) {
  var meetings = getList("meetings");
  var day = new Date();
  day.setDate(day.getDate() + 1);

  meetings.push({
    id: meetings.length + 1,
    studentRoll: student.rollNumber,
    mentorName: mentorName,
    date: day.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    time: "6:00 PM",
    topic: "Learning Goals Discussion",
    status: "Upcoming"
  });

  saveList("meetings", meetings);
}

// Mentors are not real people yet, so they reply by themselves after 5 seconds.
// Returns true if any request changed to Accepted.
function checkReplies(student) {
  var requests = getList("requests");
  var changed = false;

  for (var i = 0; i < requests.length; i++) {
    var r = requests[i];

    if (r.studentRoll === student.rollNumber && r.status === "Pending" && Date.now() - r.time >= 5000) {
      r.status = "Accepted";
      addMeeting(student, r.mentorName);
      changed = true;
    }
  }

  if (changed) {
    saveList("requests", requests);
  }
  return changed;
}


// Removes a pending request (we find it using the time it was sent)
function cancelRequest(requestTime) {
  var requests = getList("requests");
  var kept = [];

  for (var i = 0; i < requests.length; i++) {
    if (requests[i].time !== requestTime) {
      kept.push(requests[i]);
    }
  }
  saveList("requests", kept);
}

// Changes a meeting from Upcoming to Completed
function markMeetingDone(meetingId) {
  var meetings = getList("meetings");

  for (var i = 0; i < meetings.length; i++) {
    if (meetings[i].id === meetingId) {
      meetings[i].status = "Completed";
    }
  }
  saveList("meetings", meetings);
}


/* ---------- 6. Feedback ---------- */

function saveFeedback(student, mentorName, rating, comment) {
  var feedback = getList("feedback");

  feedback.push({
    studentRoll: student.rollNumber,
    mentorName: mentorName,
    rating: rating,
    comment: comment
  });

  saveList("feedback", feedback);
}

// Returns text like "★ 4.5 (2 reviews)"
function getRating(mentorName) {
  var feedback = getList("feedback");
  var total = 0;
  var count = 0;

  for (var i = 0; i < feedback.length; i++) {
    if (feedback[i].mentorName === mentorName) {
      total = total + feedback[i].rating;
      count = count + 1;
    }
  }

  if (count === 0) {
    return "No reviews yet";
  }
  return "★ " + (Math.round((total / count) * 10) / 10) + " (" + count + " review" + (count === 1 ? "" : "s") + ")";
}


/* ---------- 7. Numbers for the home page ---------- */

function getCounts() {
  var meetings = getList("meetings");
  var done = 0;

  for (var i = 0; i < meetings.length; i++) {
    if (meetings[i].status === "Completed") {
      done = done + 1;
    }
  }

  return {
    mentors: getList("mentors").length,
    students: getList("students").length,
    sessions: done
  };
}


/* ---------- 8. Safety helper ---------- */

// Makes typed text safe before we put it inside HTML
function safe(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
