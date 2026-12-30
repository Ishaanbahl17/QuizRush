
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static("public"));

const rooms = new Map();

const questions = [
    {
        question: "Which planet is known as the Red Planet?",
        options: ["Venus", "Mars", "Jupiter", "Mercury"],
        answer: 1
    },
    {
        question: "What is the capital of Japan?",
        options: ["Seoul", "Beijing", "Tokyo", "Bangkok"],
        answer: 2
    },
    {
        question: "Which language is primarily used for web page structure?",
        options: ["Python", "HTML", "C++", "Java"],
        answer: 1
    },
    {
        question: "How many sides does a hexagon have?",
        options: ["Five", "Six", "Seven", "Eight"],
        answer: 1
    },
    {
        question: "Which is the largest ocean?",
        options: ["Atlantic", "Indian", "Arctic", "Pacific"],
        answer: 3
    }
];

function generateRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code;

    do {
        code = "";
        for (let i = 0; i < 6; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
    } while (rooms.has(code));

    return code;
}

function updateRoom(roomCode) {
    const room = rooms.get(roomCode);
    if (!room) return;

    io.to(roomCode).emit("room-update", {
        roomCode,
        players: room.players,
        hostId: room.hostId
    });
}

function sendLeaderboard(roomCode) {
    const room = rooms.get(roomCode);
    if (!room) return;

    const leaderboard = [...room.players]
        .sort((a, b) => b.score - a.score)
        .map(player => ({
            name: player.name,
            score: player.score
        }));

    io.to(roomCode).emit("leaderboard-update", leaderboard);
}


function startQuestion(roomCode) {
    const room = rooms.get(roomCode);
    if (!room) return;

    room.gameState = "playing";

    if (room.questionTimer) {
        clearTimeout(room.questionTimer);
    }

    if (room.currentQuestion >= questions.length) {
        room.gameState = "finished";
        sendLeaderboard(roomCode);
        io.to(roomCode).emit("game-finished");
        return;
    }

    room.players.forEach(player => {
        player.answered = false;
    });

    const questionIndex = room.currentQuestion;
    const question = questions[questionIndex];

    io.to(roomCode).emit("new-question", {
        questionNumber: questionIndex + 1,
        totalQuestions: questions.length,
        question: question.question,
        options: question.options,
        duration: 15
    });

    room.questionTimer = setTimeout(() => {
        finishQuestion(roomCode);
    }, 15000);
}


function finishQuestion(roomCode) {
    const room = rooms.get(roomCode);
    if (!room || room.gameState !== "playing") return;

    if (room.questionTimer) {
        clearTimeout(room.questionTimer);
        room.questionTimer = null;
    }

    room.gameState = "between";

    const question = questions[room.currentQuestion];

    io.to(roomCode).emit("question-ended", {
        correctAnswer: question.answer
    });

    sendLeaderboard(roomCode);

    room.currentQuestion++;

    setTimeout(() => {
        if (rooms.has(roomCode)) {
            startQuestion(roomCode);
        }
    }, 3000);
}

io.on("connection", (socket) => {

    console.log("Player connected:", socket.id);

    socket.on("create-room", (playerName) => {

        const name = String(playerName || "").trim().slice(0, 20);
        if (!name) return;

        const roomCode = generateRoomCode();

        const room = {
            hostId: socket.id,
            players: [{
                id: socket.id,
                name,
                score: 0,
                answered: false
            }],
            currentQuestion: 0,
            gameState: "waiting",
            questionTimer: null
        };

        rooms.set(roomCode, room);
        socket.join(roomCode);

        socket.emit("room-created", {
            roomCode
        });

        updateRoom(roomCode);
    });

    socket.on("join-room", ({ roomCode, playerName } = {}) => {

        const code = String(roomCode || "").trim().toUpperCase();
        const name = String(playerName || "").trim().slice(0, 20);

        const room = rooms.get(code);

        if (!name) {
            socket.emit("room-error", "Please enter your name.");
            return;
        }

        if (!room || room.gameState !== "waiting") {
            socket.emit("room-error", "Room unavailable or game already started.");
            return;
        }

        if (room.players.length >= 50) {
            socket.emit("room-error", "Room is full.");
            return;
        }

        if (room.players.some(p => p.name.toLowerCase() === name.toLowerCase())) {
            socket.emit("room-error", "Name already taken.");
            return;
        }

        room.players.push({
            id: socket.id,
            name,
            score: 0,
            answered: false
        });

        socket.join(code);

        socket.emit("room-joined", { roomCode: code });

        updateRoom(code);
    });

    socket.on("start-game", (roomCode) => {

        const room = rooms.get(roomCode);
        if (!room || room.hostId !== socket.id) return;
        if (room.gameState !== "waiting") return;

        room.gameState = "playing";
        room.currentQuestion = 0;

        room.players.forEach(player => {
            player.score = 0;
        });

        io.to(roomCode).emit("game-started");

        startQuestion(roomCode);
    });

    socket.on("submit-answer", ({ roomCode, answer } = {}) => {

        const room = rooms.get(roomCode);
        if (!room || room.gameState !== "playing") return;

        const player = room.players.find(p => p.id === socket.id);
        if (!player || player.answered) return;

        const question = questions[room.currentQuestion];
        if (!question || !Number.isInteger(answer) ||
            answer < 0 || answer >= question.options.length) return;

        player.answered = true;

        if (answer === question.answer) {
            player.score += 100;
        }

        socket.emit("answer-received", {
            correct: answer === question.answer
        });

        if (room.players.every(p => p.answered)) {
            finishQuestion(roomCode);
        }
    });

    socket.on("disconnect", () => {

        for (const [code, room] of rooms.entries()) {

            const wasHost = room.hostId === socket.id;

            room.players = room.players.filter(p => p.id !== socket.id);

            if (wasHost || room.players.length === 0) {
                clearTimeout(room.questionTimer);
                rooms.delete(code);
                io.to(code).emit("room-error", "Room closed.");
            } else {
                updateRoom(code);
            }
        }
    });

});


server.listen(PORT, '0.0.0.0', () => {
    console.log(`QuizRush server running on port ${PORT}`);
});

