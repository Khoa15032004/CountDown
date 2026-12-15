let mode = "stopwatch";
let inputTime = "000000";
let hours = 0;
let minutes = 0;
let seconds = 0;
let milliseconds = 0;
let interval = null;
let isTimeSet = false;
let warningShown = false;
const warningSound = document.getElementById("warningSound");
const endSound = document.getElementById("endSound");

const hoursDisplay = document.getElementById("hours");
const minutesDisplay = document.getElementById("minutes");
const secondsDisplay = document.getElementById("seconds");
const millisecondsDisplay = document.getElementById("milliseconds");

const numberButtons = document.querySelectorAll(".number");
const startButton = document.getElementById("Start");
const stopButton = document.getElementById("Stop");
const resetButton = document.getElementById("Reset");

const stopwatchMode = document.getElementById("stopwatchMode");
const countdownMode = document.getElementById("countdownMode");
const countdownSettings = document.getElementById("countdownSettings");

const setTimeButton = document.getElementById("setTime");
const clearButton = document.getElementById("clear");

const presetButtons = document.querySelectorAll(".preset");

// const warningEnabled = document.getElementById("warningEnabled");

const warningMessage = document.getElementById("warningMessage");

startButton.addEventListener("click", function () {

    if (interval !== null) {
        return;
    }

    if (mode === "countdown" && !isTimeSet) {
        alert("Vui lòng cài đặt thời gian trước!");
        return;
    }

    interval = setInterval(function () {

        if (mode === "stopwatch") {

            milliseconds++;

            if (milliseconds === 100) {
                milliseconds = 0;
                seconds++;
            }

            if (seconds === 60) {
                seconds = 0;
                minutes++;
            }

            if (minutes === 60) {
                minutes = 0;
                hours++;
            }

        } else if (mode === "countdown") {

            if (milliseconds === 0) {

                if (seconds > 0) {
                    seconds--;
                    milliseconds = 99;
                } else if (minutes > 0) {
                    minutes--;
                    seconds = 59;
                    milliseconds = 99;
                } else if (hours > 0) {
                    hours--;
                    minutes = 59;
                    seconds = 59;
                    milliseconds = 99;
                }

            } else {
                milliseconds--;
            }
        }

        hoursDisplay.textContent = String(hours).padStart(2, "0");
        minutesDisplay.textContent = String(minutes).padStart(2, "0");
        secondsDisplay.textContent = String(seconds).padStart(2, "0");
        millisecondsDisplay.textContent = String(milliseconds).padStart(2, "0");

        const remainingTime =
            hours * 3600 +
            minutes * 60 +
            seconds +
            milliseconds / 100;

        if (mode === "countdown" &&
            !warningShown &&
            remainingTime <= 300 &&
            remainingTime > 0) {

            warningShown = true;
            warningMessage.hidden = false;
            warningSound.currentTime = 0;
            warningSound.play().catch(function (error) {
                console.log("Lỗi phát âm thanh: ",error);
            });
            console.log("Cảnh báo: Còn 5 phút!");
        }
        if (mode === "countdown" &&
            hours === 0 &&
            minutes === 0 &&
            seconds === 0 &&
            milliseconds === 0) {

            clearInterval(interval);
            interval = null;
            isTimeSet = false;

            endSound.currentTime = 0;
            endSound.play().catch(function (error) {
                console.log("Lỗi phát âm thanh: ",error);
            });
            alert("Hết thời gian!");
        }

    }, 10);
});


stopButton.addEventListener("click", function () {
    clearInterval(interval);
    interval = null;
});

resetButton.addEventListener("click", function () {

    clearInterval(interval);
    interval = null;

    hours = 0;
    minutes = 0;
    seconds = 0;
    milliseconds = 0;

    inputTime = "000000";
    isTimeSet = false;

    hoursDisplay.textContent = "00";
    minutesDisplay.textContent = "00";
    secondsDisplay.textContent = "00";
    millisecondsDisplay.textContent = "00";
    warningShown = false;
    warningMessage.hidden = true;
});

clearButton.addEventListener("click", function () {
    inputTime = "000000";
    resetButton.click();
});

countdownSettings.hidden = true;

stopwatchMode.addEventListener("click", function () {
    mode = "stopwatch";
    resetButton.click();
    countdownSettings.hidden = true;
});

countdownMode.addEventListener("click", function () {
    mode = "countdown";
    resetButton.click();
    countdownSettings.hidden = false;
});

setTimeButton.addEventListener("click", function () {

    if (mode !== "countdown" || interval !== null) {
        return;
    }

    const h = Number(inputTime.slice(0, 2));
    const m = Number(inputTime.slice(2, 4));
    const s = Number(inputTime.slice(4, 6));

    if (m > 59 || s > 59) {
        alert("Thời gian không hợp lệ!");
        return;
    }

    if (h === 0 && m === 0 && s === 0) {
        alert("Vui lòng nhập thời gian lớn hơn 0!");
        return;
    }

    hours = h;
    minutes = m;
    seconds = s;
    milliseconds = 0;

    isTimeSet = true;

    alert("Đã cài đặt thời gian!");
    warningShown = false;
    warningMessage.hidden = true;
});

numberButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        if (mode !== "countdown" || interval !== null) {
            return;
        }
        isTimeSet = false;
        inputTime = inputTime.slice(1) + button.dataset.value;

        hoursDisplay.textContent = inputTime.slice(0, 2);
        minutesDisplay.textContent = inputTime.slice(2, 4);
        secondsDisplay.textContent = inputTime.slice(4, 6);
        millisecondsDisplay.textContent = "00";
        
    });
    
});

presetButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        if (mode !== "countdown" || interval !== null) {
            return;
        }

        resetButton.click();

        const totalMinutes = Number(button.dataset.minutes);

        hours = Math.floor(totalMinutes / 60);
        minutes = totalMinutes % 60;
        seconds = 0;
        milliseconds = 0;

        hoursDisplay.textContent = String(hours).padStart(2, "0");
        minutesDisplay.textContent = String(minutes).padStart(2, "0");
        secondsDisplay.textContent = "00";
        millisecondsDisplay.textContent = "00";

        inputTime =
            String(hours).padStart(2, "0") +
            String(minutes).padStart(2, "0") +
            "00";

        isTimeSet = true;
        warningShown = false;
        warningMessage.hidden = true;

    });
});