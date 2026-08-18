document.getElementById("vault-btn").onclick = enterVault;
document.getElementById("coin-btn").onclick = insertCoin;
document.getElementById("start-btn").onclick = startArcade;

document.getElementById("guess").onkeydown = function(event) {
    if(event.key === "Enter") {
        checkGuess();
    }
};

document.getElementById("guess").onfocus = startTimer;
document.getElementById("guess-btn").onclick = checkGuess;

const games = [
    {
        name: "Donkey Kong",
        answers: ["Donkey Kong", "DonkeyKong", "DK"],
        clue: "Climb platforms, dodge barrels, and rescue Pauline."
    },
    {
        name: "Mortal Kombat",
        answers: ["Mortal Kombat", "MortalKombat", "MK"],
        clue: "Battle your opponent with powerful attacks."
    },
    {
        name: "Pac-Man",
        answers: ["Pac-Man", "Pacman", "Pac Man"],
        clue: "Navigate the maze, eat pellets, and escape the ghosts."
    },
    {
        name: "Space Invaders",
        answers: ["Space Invaders", "SpaceInvaders"],
        clue: "Protect Earth by blasting waves of alien invaders."
    }
];

let currentGame;
let timer = null;
let score = 0;
let attemptsLeft;
let timeLeft;
let correctStreak = 0;

function enterVault(event) {
    event.preventDefault();
    playSound("vault-sound");
    document.getElementById("offers").scrollIntoView({ behavior: "smooth" });
}

function insertCoin() {
    playSound("coin-sound");
}

function startArcade() {
    playSound("arcade-sound");
    document.querySelector("div.controls").classList.remove("large");
    document.getElementById("quiz").hidden = false;
    document.getElementById("quiz").scrollIntoView({ behavior: "smooth" });
}

function normalizeAnswer(answer) {
    return answer.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function updateScore() {
    document.getElementById("score").textContent = "Score: " + score;
    document.getElementById("attempts").textContent = "Attempts Left: " + attemptsLeft;
    document.getElementById("timer").textContent = "Time Left: " + timeLeft + " seconds";
}

function checkForFlawlessWin() {
    if(correctStreak === 4) {
        document.getElementById("flawless").addEventListener(
            "ended",
            resetGame,
            { once: true }
        );

        playSound("flawless");
        document.getElementById("result").textContent = "Flawless! Four correct answers in a row!";
        return true;
    }

    return false;
}

function startTimer() {
    if(timer !== null) {
        return;
    }

    updateScore();

    timer = setInterval(function() {
        timeLeft -= 1;
        updateScore();

        if(timeLeft <= 0) {
            endGame("Time is up! The answer was " + currentGame.name + ".");
        }
    }, 1000);
}

function startRound() {
    const guessInput = document.getElementById("guess");
    const guessButton = document.getElementById("guess-btn");

    currentGame = games[Math.floor(Math.random() * games.length)];
    attemptsLeft = 3;
    timeLeft = 30;

    document.getElementById("clue").textContent = currentGame.clue;
    guessInput.value = "";
    guessInput.disabled = false;
    guessButton.disabled = false;
    document.getElementById("retry").innerHTML = "";
    document.getElementById("result").textContent = "";

    updateScore();
    document.getElementById("timer").textContent = "";
    clearInterval(timer);
    timer = null;
}

function checkGuess() {
    const guessInput = document.getElementById("guess");
    const guessButton = document.getElementById("guess-btn");
    const playerGuess = normalizeAnswer(guessInput.value.trim());

    if(playerGuess === "") {
        document.getElementById("result").textContent = "Please enter a game name.";
        return;
    }

    const isCorrect = currentGame.answers.some(function(answer) {
        return normalizeAnswer(answer) === playerGuess;
    });

    if(isCorrect) {
        clearInterval(timer);
        timer = null;
        score += 1;
        correctStreak += 1;
        updateScore();

        document.getElementById("result").textContent = "Correct! New clue coming up.";
        guessInput.disabled = true;
        guessButton.disabled = true;

        if(checkForFlawlessWin()) {
            return;
        }

        setTimeout(startRound, 1000);
        return;
    }

    correctStreak = 0;
    attemptsLeft -= 1;
    updateScore();

    if(attemptsLeft === 0) {
        endGame("Game over! The answer was " + currentGame.name + ".");
        return;
    }

    document.getElementById("result").textContent = "Incorrect! Try again.";
    guessInput.value = "";
    guessInput.focus();
}

function endGame(message) {
    const guessInput = document.getElementById("guess");
    const guessButton = document.getElementById("guess-btn");
    const tryAgainButton = document.createElement("button");

    clearInterval(timer);
    timer = null;
    document.getElementById("result").textContent = message;
    guessInput.disabled = true;
    guessButton.disabled = true;

    tryAgainButton.id = "retry-btn";
    tryAgainButton.textContent = "Try Again";
    tryAgainButton.onclick = resetGame;
    document.getElementById("retry").appendChild(tryAgainButton);
}

function resetGame() {
    score = 0;
    correctStreak = 0;
    startRound();
}

function playSound(soundId) {
    const sound = document.getElementById(soundId);
    sound.currentTime = 0;
    sound.play();
}

startRound();
