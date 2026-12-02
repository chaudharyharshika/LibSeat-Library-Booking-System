# LibSeat — Library Seat & Resource Booking System

A simple front-end academic project for the CA1 Project No. 9 brief.

## Features
- Student demo sign-in using a name and student ID
- Separate demo administrator sign-in (username: `libseatadmin`, password: `admin123`)
- Admin navigation and dashboard are available only after administrator sign-in; admin access ends when the page is refreshed or signed out
- Visual map of 30 library seats
- Available, booked, selected and maintenance seat states
- Date and time-slot selection with duplicate-booking checks
- Seat booking history and cancellation
- Automatic expiry of seat and resource bookings after their slot ends
- Resource availability and booking for laptops, headphones and lockers
- Booking confirmation messages and a simple notification history
- Admin dashboard with seat maintenance controls and reservation summaries
- Browser LocalStorage saves the demo data on the same browser/device
- Responsive layout for desktop and mobile

## Run locally
1. Extract the project ZIP.
2. Open the extracted `LibSeat` folder in VS Code.
3. Open `index.html` using Live Server, or open it directly in a modern browser.
4. Enter any demo student name and student ID to sign in.
5. Try booking a seat or resource, then view **My bookings**.
6. To test Admin, sign out, choose **Administrator**, and use `libseatadmin` / `admin123`.

No build tools, frameworks, server, or external libraries are required.

## Important limitations
This is a front-end academic demonstration, not a production library system.
- The sign-in form only stores a demo name and student ID. It does not verify identity or use passwords.
- The Admin page uses a simple demonstration username/password check. The credentials are stored in front-end JavaScript, so this is not secure production authentication.
- Data is stored in the browser's LocalStorage. Different browsers/devices do not share bookings.
- Automatic expiry is checked when the app loads and every 30 seconds while it is open. A seat becomes available again after its booking expires.
- Resource quantities are sample values for demonstration.

A production system would need a shared backend/database, real authentication and server-side booking validation.


## Team Members & Contributions

### 1. Keshav Kaushal
- Registration Number: 12621401

### 2. Harshika Chaudhary
- Registration Number: 12620380

### 3. Mayank Raj Sharma
- Registration Number: 12620893

### Contribution Arrangement
All three team members contributed equally to the project.

### Shared Contributions
- Website design, development and implementation
- Frontend development using HTML, CSS and JavaScript
- Testing and debugging
- GitHub repository management and deployment
- Project documentation and presentation
- Project demonstration and viva preparation


## Deployment
This is a static website and can be hosted on GitHub Pages:
1. Upload all project files (`index.html`, `style.css`, `app.js`, `settings.json`, and `README.md`) to the root of a GitHub repository.
2. Open repository **Settings → Pages**.
3. Choose deployment from the `main` branch and `/ (root)`.
4. Save and wait for GitHub Pages to publish the site.
5. Open the published link and test sign-in, seat booking, resource booking and history.

## Assessment checklist
- Student sign-in demonstration
- Visual seat map and availability
- Resource availability and booking
- Time-slot booking
- Booking history and cancellation
- Automatic booking expiry/seat release
- Booking notifications
- Admin dashboard
- Both team members participate in the video and can explain their contributions


Admin seat controls distinguish three states: Available, Booked, and Unavailable (maintenance). Seats with active bookings are disabled in the admin control grid and cannot be marked for maintenance until the booking is cancelled or expires.
