# Student Voting System

A highly responsive, modern Single Page Application (SPA) designed to facilitate secure student elections and provide a comprehensive graphical dashboard for administrators. Built entirely with Vanilla HTML, CSS, and JavaScript, leveraging `LocalStorage` for a seamless serverless demonstration.

![Voting System](https://img.shields.io/badge/Status-Complete-success)
![Vanilla JS](https://img.shields.io/badge/Tech-Vanilla_JS-f7df1e)
![CSS3](https://img.shields.io/badge/Tech-CSS3-1572b6)

## ✨ Key Features

### 🗳️ Voter Interface
- **Department Detection**: Students log in using their Index Number (e.g., \`CS26001\`). The system automatically detects their department code (CS = Computer Science, ENG = Engineering, etc.).
- **Smart Scoping**: Students are only shown elections relevant to their department or global (ALL) school elections.
- **Dynamic Ballots**: Prevent double-voting and enforce strict selection rules (one candidate per category).
- **Glassmorphism Design**: A premium UI experience with smooth micro-animations and intuitive candidate selection.

### 🛡️ Master Admin Dashboard
- **Multi-Election Management**: Establish new student elections targeting specific departments or the entire school, define required voting categories, and archive them when finished.
- **Candidate Onboarding**: Add candidates to specific categories. Supports direct **Local Image Uploads (Base64)** to display real candidate pictures (auto-generates a dynamic avatar if skipped).
- **Graphical Analytics**: Watch election results update live. Features custom CSS bar charts computing percentages and turnout accurately against the eligible demographic.

## 🚀 Getting Started

Since this application utilizes the browser's `LocalStorage` as a mock database, there is no complex backend setup required.

1. **Clone the repository:**
   \`\`\`bash
   git clone <your-repo-url>
   \`\`\`

2. **Serve the project:**
   You must serve the files via a local web server (to avoid CORS/File-protocol issues with local module imports or asset fetching).
   
   If you have Python installed:
   \`\`\`bash
   python -m http.server 8000
   \`\`\`
   Or if you have Node.js installed:
   \`\`\`bash
   npx serve .
   \`\`\`

3. **Open your browser:**
   Navigate to \`http://localhost:8000\`

## 📚 Demo Credentials

The initial state of the application is populated with mock data for demonstration.

**Voter Login (Students)**
- Computer Science: \`CS26001\`
- Engineering: \`ENG26001\`
- Business: \`BUS26001\`

**Election Control (Admin)**
- Username: \`admin\`
- Password: \`password123\`

## 🏗️ Architecture

- \`index.html\`: The SPA entry point and shell framework.
- \`css/styles.css\`: Global design tokens, glassmorphism utilities, and layout styling.
- \`js/app.js\`: Core router handling view injection and session state.
- \`js/store.js\`: The data layer. Wraps `LocalStorage` logic supporting arrays for multi-elections, base64 image strings, and student/department mapping.
- \`js/views/login.js\`: Handles authentication interfaces.
- \`js/views/voting.js\`: Handles election selection and candidate balloting.
- \`js/views/admin.js\`: Handles analytics and data manipulation (chart generation, dynamic DOM updates).
