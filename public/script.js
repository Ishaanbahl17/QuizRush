
const socket = io();

const homeScreen = document.getElementById("homeScreen");
const lobbyScreen = document.getElementById("lobbyScreen");
const quizScreen = document.getElementById("quizScreen");
const resultsScreen = document.getElementById("resultsScreen");

const createRoomBtn = document.getElementById("createRoomBtn");
const joinRoomBtn = document.getElementById("joinRoomBtn");
const roomCodeInput = document.getElementById("roomCode");

const displayRoomCode = document.getElementById("displayRoomCode");
const playerList = document.getElementById("playerList");
const playerCount = document.getElementById("playerCount");

const copyCodeBtn = document.getElementById("copyCodeBtn");
const leaveRoomBtn = document.getElementById("leaveRoomBtn");
const startGameBtn = document.getElementById("startGameBtn");

const statusMessage = document.getElementById("statusMessage");
const hostMessage = document.getElementById("hostMessage");

let currentRoomCode = null;
let currentPlayerName = null;
let isHost = false;
let timerInterval = null;

function showMessage(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.style.color = isError ? "#ff7777" : "#a78bfa";
}

function showScreen(screen) {
    [homeScreen, lobbyScreen, quizScreen, resultsScreen]
        .forEach(item => item.classList.add("hidden"));

    screen.classList.remove("hidden");
}

createRoomBtn.addEventListener("click", () => {

    const name = prompt("Enter your player name:");

    if (!name || !name.trim()) return;

    currentPlayerName = name.trim().slice(0, 20);

    socket.emit("create-room", currentPlayerName);

    showMessage("Creating room...");
});

joinRoomBtn.addEventListener("click", () => {

    const roomCode = roomCodeInput.value.trim().toUpperCase();

    if (roomCode.length !== 6) {
        showMessage("Enter a valid six-character room code.", true);
        return;
    }

    const name = prompt("Enter your player name:");

    if (!name || !name.trim()) return;

    currentPlayerName = name.trim().slice(0, 20);

    socket.emit("join-room", {
        roomCode,
        playerName: currentPlayerName
    });

    showMessage("Joining room...");
});

socket.on("room-created", data => {
    currentRoomCode = data.roomCode;
    showScreen(lobbyScreen);
    displayRoomCode.textContent = data.roomCode;
    showMessage("");
});

socket.on("room-joined", data => {
    currentRoomCode = data.roomCode;
    showScreen(lobbyScreen);
    displayRoomCode.textContent = data.roomCode;
    showMessage("");
});

socket.on("room-update", data => {

    currentRoomCode = data.roomCode;
    isHost = socket.id === data.hostId;

    playerList.innerHTML = "";
    playerCount.textContent = `${data.players.length} Players`;

    data.players.forEach((player, index) => {

        const item = document.createElement("div");
        item.className = "player-item";

        const avatar = document.createElement("span");
        avatar.className = "player-avatar";
        avatar.textContent = ["🎮", "🚀", "⚡", "🎯", "👾"][index % 5];

        const name = document.createElement("span");
        name.className = "player-name";
        name.textContent = player.name;

        item.append(avatar, name);

        if (player.id === data.hostId) {
            const badge = document.createElement("span");
            badge.className = "host-badge";
            badge.textContent = "HOST";
            item.appendChild(badge);
        }

        playerList.appendChild(item);
    });

    startGameBtn.classList.toggle("hidden", !isHost);

    hostMessage.textContent = isHost
        ? "You are the host. Start when ready!"
        : "Waiting for the host to start...";
});

copyCodeBtn.addEventListener("click", async () => {

    if (!currentRoomCode) return;

    try {
        await navigator.clipboard.writeText(currentRoomCode);
        copyCodeBtn.textContent = "Copied!";
    } catch {
        showMessage("Copy failed. Copy the code manually.", true);
    }
});

startGameBtn.addEventListener("click", () => {
    socket.emit("start-game", currentRoomCode);
});

socket.on("game-started", () => {
    showScreen(quizScreen);
});

socket.on("new-question", data => {

    clearInterval(timerInterval);

    document.getElementById("questionProgress").textContent =
        `QUESTION ${data.questionNumber} / ${data.totalQuestions}`;

    document.getElementById("questionText").textContent = data.question;

    document.getElementById("answerFeedback").textContent = "";
    document.getElementById("answerStatus").textContent = "Choose your answer";

    const optionsContainer = document.getElementById("answerOptions");
    optionsContainer.innerHTML = "";

    data.options.forEach((option, index) => {

        const button = document.createElement("button");
        button.className = "answer-option";
        button.textContent = option;

        button.addEventListener("click", () => {

            if (button.disabled) return;

            button.classList.add("selected-answer");

            optionsContainer.querySelectorAll("button")
                .forEach(btn => btn.disabled = true);

            socket.emit("submit-answer", {
                roomCode: currentRoomCode,
                answer: index
            });

            document.getElementById("answerStatus").textContent =
                "Answer submitted!";
        });

        optionsContainer.appendChild(button);
    });

    startTimer(data.duration);
});


function startTimer(duration) {

    clearInterval(timerInterval);

    let remaining = duration;

    const timerDisplay = document.getElementById("timerDisplay");
    const timerBar = document.getElementById("timerBar");
    const answerStatus = document.getElementById("answerStatus");

    timerDisplay.textContent = `${remaining}s`;
    timerBar.style.width = "100%";

    timerInterval = setInterval(() => {

        remaining--;

        timerDisplay.textContent = `${remaining}s`;
        timerBar.style.width =
            `${Math.max(0, remaining / duration * 100)}%`;

        if (remaining <= 0) {

            clearInterval(timerInterval);

            document.querySelectorAll(".answer-option")
                .forEach(button => button.disabled = true);

            answerStatus.textContent = "Time is up!";

        }

    }, 1000);
}




socket.on("answer-received", data => {

    const feedback = document.getElementById("answerFeedback");
    const status = document.getElementById("answerStatus");

    if (data.correct) {

        feedback.textContent = "Correct Answer! +100 points 🎉";
        feedback.style.color = "#36c98f";

        status.textContent = "Well done!";

    } else {

        feedback.textContent = "Incorrect Answer! Better luck next time.";
        feedback.style.color = "#ff7777";

        status.textContent = "Wrong answer!";

    }

});



socket.on("question-ended", data => {

    clearInterval(timerInterval);

    const options = document.querySelectorAll(".answer-option");

    options.forEach((button, index) => {

        button.disabled = true;

        if (index === data.correctAnswer) {
            button.classList.add("correct-answer");
        }

        else if (button.classList.contains("selected-answer")) {
            button.classList.add("wrong-answer");
        }
    });
});

socket.on("leaderboard-update", data => {

    const container = document.getElementById("finalLeaderboard");

    container.innerHTML = "";

    data.forEach((player, index) => {

        const item = document.createElement("div");
        item.className = "player-item";

        const name = document.createElement("span");
        name.className = "player-name";
        name.textContent = `${index + 1}. ${player.name}`;

        const score = document.createElement("strong");
        score.textContent = `${player.score} pts`;

        item.append(name, score);
        container.appendChild(item);
    });
});

socket.on("game-finished", () => {

    clearInterval(timerInterval);
    showScreen(resultsScreen);
});

socket.on("room-error", message => {
    showMessage(message, true);
});

leaveRoomBtn.addEventListener("click", () => {
    window.location.reload();
});

document.getElementById("backHomeBtn").addEventListener("click", () => {
    window.location.reload();
});
