let map;
let currentQuestion = 0;
let correctScore = 0;
let wrongScore = 0;
let rectangles = [];
let timer = 0;
let timerInterval = null;

const questionText = document.querySelector("#question");
const messageText = document.querySelector("#message");
const correctScoreText = document.querySelector("#correct-score");
const wrongScoreText = document.querySelector("#wrong-score");
const finalResult = document.querySelector("#final-result");
const restartButton = document.querySelector("#restart");
const timerText = document.querySelector("#timer");
const bestScoreText = document.querySelector("#best-score");
const questionCountText = document.querySelector("#question-count");
const accuracyText = document.querySelector("#accuracy");

const locations = [
    {
        name: "Cypress Hall",
        center: { lat: 34.2396, lng: -118.5282 },
        bounds: {
            north: 34.2401,
            south: 34.2391,
            east: -118.5276,
            west: -118.5288
        }
    },
    {
        name: "Sierra Hall",
        center: { lat: 34.2383, lng: -118.5301 },
        bounds: {
            north: 34.2388,
            south: 34.2378,
            east: -118.5295,
            west: -118.5307
        }
    },
    {
        name: "Eucalyptus Hall",
        center: { lat: 34.2374, lng: -118.5275 },
        bounds: {
            north: 34.2379,
            south: 34.2369,
            east: -118.5269,
            west: -118.5281
        }
    },
    {
        name: "Jacaranda Hall",
        center: { lat: 34.2411, lng: -118.5280 },
        bounds: {
            north: 34.2416,
            south: 34.2406,
            east: -118.5274,
            west: -118.5286
        }
    },
    {
        name: "Bayramian Hall",
        center: { lat: 34.2407, lng: -118.5308 },
        bounds: {
            north: 34.2412,
            south: 34.2402,
            east: -118.5302,
            west: -118.5314
        }
    }
];

function initMap() {
    const csunCenter = { lat: 34.2397, lng: -118.5293 };

    map = new google.maps.Map(document.querySelector("#map"), {
        center: csunCenter,
        zoom: 16,
        disableDoubleClickZoom: true,
        draggable: false,
        scrollwheel: false,
        zoomControl: false,
        streetViewControl: false,
        mapTypeControl: true,
        fullscreenControl: false
    });

    map.addListener("dblclick", checkGuess);

    showQuestion();
}

function showQuestion() {
    if (currentQuestion < locations.length) {
        questionText.textContent =
            "Where is " + locations[currentQuestion].name + "?";
        messageText.textContent = "Double click your guess on the map.";
    } else {
        endGame();
    }

    if (currentQuestion === 0) {
    startTimer();
    }
}

function checkGuess(event) {
    if (currentQuestion >= locations.length) {
        return;
    }

    const selectedLocation = locations[currentQuestion];
    const guess = event.latLng;

    const isCorrect =
        guess.lat() <= selectedLocation.bounds.north &&
        guess.lat() >= selectedLocation.bounds.south &&
        guess.lng() <= selectedLocation.bounds.east &&
        guess.lng() >= selectedLocation.bounds.west;

    if (isCorrect) {
        correctScore++;
        messageText.textContent = "Correct!";
        drawRectangle(selectedLocation.bounds, "green");
    } else {
        wrongScore++;
        messageText.textContent =
            "Wrong location. The correct area is shown in red.";
        drawRectangle(selectedLocation.bounds, "red");
    }

    correctScoreText.textContent = correctScore;
    wrongScoreText.textContent = wrongScore;

    currentQuestion++;

    setTimeout(showQuestion, 1200);

    questionCountText.textContent = currentQuestion + 1;

    const totalAnswered = correctScore + wrongScore;

    const accuracy =
    Math.round((correctScore / totalAnswered) * 100);

    accuracyText.textContent = accuracy || 0;
}

function drawRectangle(bounds, color) {

    const rectangle = new google.maps.Rectangle({
        bounds: bounds,
        strokeColor: color,
        strokeOpacity: 1,
        strokeWeight: 3,
        fillColor: color,
        fillOpacity: 0.12,
        map: map
    });

    rectangles.push(rectangle);

    let pulse = 0;

    const pulseAnimation = setInterval(function () {

        pulse += 1;

        rectangle.setOptions({
            fillOpacity: 0.12 + (Math.sin(pulse * 0.4) * 0.08)
        });

        if (pulse >= 12) {
            clearInterval(pulseAnimation);

            rectangle.setOptions({
                fillOpacity: 0.22
            });
        }

    }, 60);
}

function endGame() {

    stopTimer();

    questionText.textContent = "Quiz Complete";

    const scoreValue = correctScore * 100 - timer;

    if (scoreValue > bestScore) {
        bestScore = scoreValue;
        localStorage.setItem("bestScore", bestScore);
        bestScoreText.textContent = bestScore;
    }

    let message = "";

    if (correctScore === 5) {
        message = "Perfect score!";
    } else if (correctScore >= 3) {
        message = "Nice job!";
    } else {
        message = "Try again!";
    }

    finalResult.textContent =
        message + " " +
        correctScore + " Correct, " +
        wrongScore + " Incorrect";
}

function restartQuiz() {
    currentQuestion = 0;
    correctScore = 0;
    wrongScore = 0;

    stopTimer();

    timer = 0;
    timerText.textContent = "00";

    correctScoreText.textContent = "0";
    wrongScoreText.textContent = "0";

    finalResult.textContent = "";

    questionCountText.textContent = "1";

    accuracyText.textContent = "100";

    rectangles.forEach(function(rectangle) {
        rectangle.setMap(null);
    });

    rectangles = [];

    showQuestion();
}

restartButton.addEventListener("click", restartQuiz);

let bestScore = localStorage.getItem("bestScore") || 0;
bestScoreText.textContent = bestScore;

function startTimer() {
    if (timerInterval) return;

    timerInterval = setInterval(function () {
        timer++;
        timerText.textContent = timer;
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}