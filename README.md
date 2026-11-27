Mentorverse
A student mentorship platform built for the CSE-326 (HTML) project. Mentorverse helps students connect with experienced student mentors based on their learning interests and availability.
Features
- Student registration – students create a profile with their programme, year, learning interests, goals, and preferred availability.
- Mentor registration – mentors create a profile and list the areas in which they can guide students.
- Mentor matching – the platform compares a student's interests and availability with mentor skills and availability, then displays up to three suggested mentors.
- Mentorship requests – students can send a request to a selected mentor and view its status.
- Dashboard – students can track requests, view meetings, and mark meetings as completed.
- Feedback and ratings – students can submit a rating and comment after completing a meeting.
- Responsive layout – the interface includes styling for smaller screens.
Built With
- HTML
- CSS
- JavaScript
- Browser localStorage for demo data storage
Project Structure
Mentorverse/
├── index.html       # Homepage
├── student.html     # Student registration
├── mentor.html      # Mentor registration
├── match.html       # Mentor matching
├── dashboard.html  # Requests, meetings, and feedback
├── style.css        # Styles for the website
├── backend.js       # Data storage and matching functions
└── script.js        # Page interactions and navigation
Getting Started
Run Locally
1. Download or clone this repository.
2. Keep all project files in the same folder.
3. Open index.html in a web browser.
For a smoother local development experience, you can open the folder in Visual Studio Code and run it with the Live Server extension.
How It Works
1. Open the homepage and choose whether to register as a student or mentor.
2. A student completes the registration form and selects learning interests and availability.
3. The matching page compares the student's profile with the available mentor profiles.
4. The student selects a suggested mentor and sends a mentorship request.
5. The dashboard displays the request and meeting information.
6. After marking a meeting as completed, the student can submit feedback.
Data and Demo Limitations
This version uses the browser's localStorage instead of a connected server or database. This means:
- Data is saved in the browser on the device where the website is used.
- Data is not automatically shared between different users, devices, or browsers.
- Clearing browser storage can remove saved project data.
- Mentor request acceptance and meeting creation are simulated for demonstration purposes; they are not real notifications or confirmed appointments.
Deployment
The project can be deployed as a static website on platforms such as Vercel or GitHub Pages.

For Vercel:
1. Push the project files to a GitHub repository.
2. Import the repository into Vercel.
3. Use the project root as the deployment directory.
4. Deploy the site. The homepage is index.html.
Academic Project
Project: Mentorverse
Course: CSE-326 (HTML)
Purpose: Demonstrate a multi-page student mentorship website using HTML, CSS, and JavaScript.
