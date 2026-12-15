let mode = "stopwatch";
let inputTime = "000000";
let hours = 0;
let minutes = 0;
let seconds = 0;
let interval = null;
let isTimeSet = false;
let warningShown = false;
const warningSound = document.getElementById("warningSound");
const endSound = document.getElementById("endSound");
const timerName = document.getElementById("timerName");
const timerDisplay = document.getElementById("timer");
let customPresets = [];
const MAX_PRESETS = 5;


const hoursDisplay = document.getElementById("hours");
const minutesDisplay = document.getElementById("minutes");
const secondsDisplay = document.getElementById("seconds");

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
const addPresetButton = document.getElementById("addPreset");
const customPresetList = document.getElementById("customPresetList");
const presetCount = document.getElementById("presetCount");
const presetsSection = document.querySelector(".presets");
const customPresetsSection = document.querySelector(".custom-presets");

const popup = document.getElementById("popup");
const popupTitle = document.getElementById("popupTitle");
const popupMessage = document.getElementById("popupMessage");
const popupIcon = document.getElementById("popupIcon");
const closePopup = document.getElementById("closePopup");

const warningMessage = document.getElementById("warningMessage");

startButton.addEventListener("click", function () {
    if (interval !== null) return;

    if (mode === "countdown" && !isTimeSet) {
        showPopup("Thông báo", "Vui lòng cài đặt thời gian trước!", "⚠️");
        return;
    }

    interval = setInterval(function () {
        if (mode === "stopwatch") {
            seconds++;
            if (seconds === 60) {
                seconds = 0;
                minutes++;
            }
            if (minutes === 60) {
                minutes = 0;
                hours++;
            }
        } else if (mode === "countdown") {
            if (seconds > 0) {
                seconds--;
            } else if (minutes > 0) {
                minutes--;
                seconds = 59;
            } else if (hours > 0) {
                hours--;
                minutes = 59;
                seconds = 59;
            }
        }

        hoursDisplay.textContent = String(hours).padStart(2, "0");
        minutesDisplay.textContent = String(minutes).padStart(2, "0");
        secondsDisplay.textContent = String(seconds).padStart(2, "0");
        updateTitle();

        const remainingTime = hours * 3600 + minutes * 60 + seconds;
        if (mode === "countdown" && remainingTime <= 30) {
            timerDisplay.classList.add("danger");
        } else {
            timerDisplay.classList.remove("danger");
        }

        if (mode === "countdown" &&
            !warningShown &&
            remainingTime === 30) {

            warningShown = true;

            showPopup(
                "Cảnh báo!",
                "Thời gian chỉ còn 30 giây!",
                "⚠️"
            );

            if (warningMessage) {
                warningMessage.textContent = "Thời gian chỉ còn 30 giây!";
                warningMessage.hidden = false;
            }

            if (warningSound) {
                warningSound.currentTime = 0;
                warningSound.play().catch(function (error) {
                    console.log("Lỗi phát âm thanh:", error);
                });
            }
        }

        if (mode === "countdown" && remainingTime === 0) {
            inputTime = "000000";
            clearInterval(interval);
            interval = null;
            isTimeSet = false;

            showPopup(
                "Hết thời gian!",
                "Thời gian đếm ngược đã kết thúc.",
                "⏰"
            );

            if (warningMessage) {
                warningMessage.hidden = true;
            }

            if (endSound) {
                endSound.currentTime = 0;
                endSound.play().catch(function (error) {
                    console.log("Lỗi phát âm thanh:", error);
                });
            }
        }
    }, 1000);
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

    inputTime = "000000";
    isTimeSet = false;
    presetButtons.forEach(function (item) {
        item.classList.remove("selected");
    });
    hoursDisplay.textContent = "00";
    minutesDisplay.textContent = "00";
    secondsDisplay.textContent = "00";
    updateTitle();
    warningShown = false;
    warningMessage.hidden = true;
    timerDisplay.classList.remove("danger");
    
});

clearButton.addEventListener("click", function () {
    inputTime = "000000";
    resetButton.click();
    
});

countdownSettings.hidden = true;
presetsSection.hidden = true;
customPresetsSection.hidden = true;


stopwatchMode.addEventListener("click", function () {
    mode = "stopwatch";
    resetButton.click();
    countdownSettings.hidden = true;
    presetsSection.hidden = true;
    customPresetsSection.hidden = true;
});

countdownMode.addEventListener("click", function () {
    mode = "countdown";
    resetButton.click();
    countdownSettings.hidden = false;
    presetsSection.hidden = false;
    customPresetsSection.hidden = false;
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

    isTimeSet = true;

    showPopup(
        "Thành công!",
        "Đã cài đặt thời gian!",
        "✅"
    );
    warningShown = false;
    warningMessage.hidden = true;
    timerDisplay.classList.remove("danger");
    updateTitle();
});


document.addEventListener("keydown", function (event) {

    if (!popup.hidden) {

        if (event.key === "Enter" || event.key === "Escape") {
            event.preventDefault();
            popup.hidden = true;
        }

        return;
    }

    // Không nhận phím tắt khi người dùng đang đổi tên
    if (event.target.isContentEditable ||
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA") {
        return;
    }

    // Bắt đầu hoặc tạm dừng bằng phím Space
    if (event.code === "Space") {
        event.preventDefault();

        if (event.repeat) return;

        if (interval === null) {
            startButton.click();
        } else {
            stopButton.click();
        }

        return;
    }

    // Chỉ nhập số trong chế độ Countdown
    if (mode !== "countdown" || interval !== null) {
        return;
    }

    // Nhập số từ 0 đến 9
    if (/^[0-9]$/.test(event.key)) {

        event.preventDefault();

        const button = document.querySelector(
            `.number[data-value="${event.key}"]`
        );

        if (button) {
            button.click();
        }
    }

    
    else if (event.key === "Enter") {
        event.preventDefault();
        setTimeButton.click();
    }

    
    else if (event.key === "Backspace") {
        event.preventDefault();

        inputTime = "0" + inputTime.slice(0, -1);

        isTimeSet = false;
        warningShown = false;

        hoursDisplay.textContent = inputTime.slice(0, 2);
        minutesDisplay.textContent = inputTime.slice(2, 4);
        secondsDisplay.textContent = inputTime.slice(4, 6);

        if (warningMessage) {
            warningMessage.hidden = true;
        }

        timerDisplay.classList.remove("danger");

        updateTitle();
    }

    // Xóa toàn bộ thời gian
    else if (event.key === "Delete") {
        event.preventDefault();
        clearButton.click();
    }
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
        timerDisplay.classList.remove("danger");
        updateTitle();
    });
    
});

presetButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        if (mode !== "countdown" || interval !== null) {
            return;
        }

        resetButton.click();
        presetButtons.forEach(function (item) {
            item.classList.remove("selected");
        });

        button.classList.add("selected");

        const totalMinutes = Number(button.dataset.minutes);

        hours = Math.floor(totalMinutes / 60);
        minutes = totalMinutes % 60;
        seconds = 0;

        hoursDisplay.textContent = String(hours).padStart(2, "0");
        minutesDisplay.textContent = String(minutes).padStart(2, "0");
        secondsDisplay.textContent = "00";

        inputTime =
            String(hours).padStart(2, "0") +
            String(minutes).padStart(2, "0") +
            "00";

        isTimeSet = true;
        warningShown = false;
        warningMessage.hidden = true;
        updateTitle();
    });
});



function renderCustomPresets() {

    customPresetList.innerHTML = "";

    customPresets.forEach(function (time, index) {

        const item = document.createElement("div");
        item.className = "custom-preset-item";

        const button = document.createElement("button");
        button.className = "preset";

        button.textContent =
            time.slice(0, 2) + ":" +
            time.slice(2, 4) + ":" +
            time.slice(4, 6);

        button.addEventListener("click", function () {

            if (mode !== "countdown" || interval !== null) {
                return;
            }

            resetButton.click();

            inputTime = time;

            hours = Number(time.slice(0, 2));
            minutes = Number(time.slice(2, 4));
            seconds = Number(time.slice(4, 6));

            hoursDisplay.textContent = time.slice(0, 2);
            minutesDisplay.textContent = time.slice(2, 4);
            secondsDisplay.textContent = time.slice(4, 6);

            isTimeSet = true;
            warningShown = false;

            updateTitle();
        });

        // Nút xóa Profile
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "×";
        deleteButton.className = "delete-preset";

        deleteButton.addEventListener("click", function () {

            customPresets.splice(index, 1);

            renderCustomPresets();
        });

        item.appendChild(button);
        item.appendChild(deleteButton);

        customPresetList.appendChild(item);
    });

    presetCount.textContent =
        customPresets.length + "/" + MAX_PRESETS + " Profile";

    addPresetButton.disabled =
        customPresets.length >= MAX_PRESETS;
}


addPresetButton.addEventListener("click", function () {

    if (mode !== "countdown" || interval !== null) {
        return;
    }

    if (customPresets.length >= MAX_PRESETS) {
        showPopup(
            "Không thể thêm!",
            "Profile này đã tồn tại!",
            "❌"
        );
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
        alert("Vui lòng cài đặt thời gian!");
        return;
    }

    const savedTime = inputTime;

    if (customPresets.includes(savedTime)) {
        showPopup(
            "Không thể thêm!",
            "Profile này đã tồn tại!",
            "❌"
        );
        return;
    }

    customPresets.push(savedTime);

    renderCustomPresets();
});


function updateTitle() {
    const h = hoursDisplay.textContent;
    const m = minutesDisplay.textContent;
    const s = secondsDisplay.textContent;

    document.title = `${h}:${m}:${s}`;
}
updateTitle();
timerName.addEventListener("input", function () {
    updateTitle();
});

function showPopup(title, message, icon = "ℹ️") {

    popupTitle.textContent = title;
    popupMessage.textContent = message;
    popupIcon.textContent = icon;

    popup.hidden = false;
}

closePopup.addEventListener("click", function () {
    popup.hidden = true;
});