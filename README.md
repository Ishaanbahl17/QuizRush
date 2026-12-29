# QuizRush ⚡

### Real-Time Multiplayer Office Quiz Game

**QuizRush** is a browser-based multiplayer quiz application that allows multiple players to compete against each other in real time. Players can create or join game rooms using a unique room code, answer timed questions, earn points, and compete on a leaderboard.

🌐 **Live Demo:** https://quizrush-f85h.onrender.com/

📂 **GitHub Repository:** https://github.com/Ishaanbahl17/QuizRush

---

## 🚀 Features

- **Create a Room:** Host a new quiz session and receive a unique room code.
- **Join a Room:** Other players can join using the room code.
- **Real-Time Multiplayer:** Multiple players participate in the same quiz session.
- **Timed Questions:** Each question has a 15-second countdown.
- **Instant Answer Feedback:** Players receive feedback on their submitted answers.
- **Scoring System:** Players earn 100 points for every correct answer.
- **Live Game Updates:** Questions, answer status and game events are synchronised using Socket.IO.
- **Leaderboard:** Players can view their rankings and final scores.
- **Responsive Interface:** Play using desktop or mobile browsers.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive interface |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Web server and static file serving |
| Socket.IO | Real-time, bidirectional communication |
| Git & GitHub | Version control and source code management |
| Render | Cloud deployment and hosting |

## ⚙️ How It Works

1. A player creates a room and becomes the host.
2. The server generates a unique room code.
3. Other players enter the code to join the room.
4. The host starts the quiz once players have joined.
5. All connected players receive the same questions.
6. Players submit answers before the countdown expires.
7. The server validates answers and updates scores.
8. At the end of the quiz, the final leaderboard displays player rankings.

## 💻 Run Locally

### Prerequisites

- Node.js and npm installed
- Git installed

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Ishaanbahl17/QuizRush.git
```

**2. Navigate to the project directory**

```bash
cd QuizRush
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the application**

```bash
npm start
```

**5. Open in your browser**

```text
http://localhost:3000
```

To test multiplayer locally, open the application in multiple browser windows or devices connected to the same network/server.

## 📁 Project Structure

```text
QuizRush/
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── server.js
├── package.json
├── package-lock.json
└── .gitignore
```

## 🧪 Testing

The deployed application was tested across multiple devices:

- Two laptop browsers
- One mobile phone browser
- Three players participating in the same quiz session
- Room creation and joining
- Question progression and countdown
- Answer submission and scoring
- Final leaderboard

## ☁️ Deployment

QuizRush is deployed using Render and connected to its GitHub repository.

**Live Application:** https://quizrush-f85h.onrender.com/

*Note: The application uses Render's free hosting tier, which may spin down after inactivity. The first request after inactivity can take additional time to load.*

## 🔮 Future Improvements

- Customisable quiz categories and question sets
- Persistent player statistics and game history
- Tournament and multi-room competition modes
- Enhanced host controls
- More advanced scoring mechanisms

---

**Built by Ishaan Bahl**

A real-time multiplayer application built with JavaScript, Node.js, Express and Socket.IO.
