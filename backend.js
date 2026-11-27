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

function makeDateText(day) {
  var months = ["January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"];

  return months[day.getMonth()] + " " + day.getDate() + ", " + day.getFullYear();
}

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

function findStudent(rollNumber) {
  var students = getList("students");

  for (var i = 0; i < students.length; i++) {
    if (students[i].rollNumber.toLowerCase() === rollNumber.toLowerCase()) {
      return students[i];
    }
  }
  return null;
}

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

function findBestMentors(student) {
  var mentors = getList("mentors");
  var matches = [];

  for (var i = 0; i < mentors.length; i++) {
    matches.push(getMatch(student, mentors[i]));
  }

  for (var a = 0; a < matches.length; a++) {
    for (var b = 0; b < matches.length - 1 - a; b++) {
      if (matches[b].score < matches[b + 1].score) {
        var temp = matches[b];
        matches[b] = matches[b + 1];
        matches[b + 1] = temp;
      }
    }
  }

  var best = [];
  for (var k = 0; k < matches.length && k < 3; k++) {
    best.push(matches[k]);
  }
  return best;
}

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
    sentOn: makeDateText(new Date()),
    time: Date.now(),
    status: "Pending"
  });

  saveList("requests", requests);
  return true;
}

function addMeeting(student, mentorName) {
  var meetings = getList("meetings");

  var tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);

  meetings.push({
    id: meetings.length + 1,
    studentRoll: student.rollNumber,
    mentorName: mentorName,
    date: makeDateText(tomorrow),
    time: "6:00 PM",
    topic: "Learning Goals Discussion",
    status: "Upcoming"
  });

  saveList("meetings", meetings);
}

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

  if (changed === true) {
    saveList("requests", requests);
  }
  return changed;
}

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

function markMeetingDone(meetingId) {
  var meetings = getList("meetings");

  for (var i = 0; i < meetings.length; i++) {
    if (meetings[i].id === meetingId) {
      meetings[i].status = "Completed";
    }
  }
  saveList("meetings", meetings);
}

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

  var average = Math.round((total / count) * 10) / 10;
  var word = "reviews";
  if (count === 1) {
    word = "review";
  }

  return "★ " + average + " (" + count + " " + word + ")";
}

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

function safe(text) {
  var result = String(text);
  result = result.split("&").join("&amp;");
  result = result.split("<").join("&lt;");
  result = result.split(">").join("&gt;");
  return result;
}
