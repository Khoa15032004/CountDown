// 1. Trạng thái và các phần tử HTML
let mode = "stopwatch";
let inputTime = "000000";
let interval = null;
let isTimeSet = false;
let warningShown = false;
let clockMs = 0;
let startedAt = 0;
let customPresets = [];
let loadingPresets = false;
let savingPresets = false;
let presetsReady = false;

const MAX_PRESETS = 5;
const WARNING_SECONDS = 30;

const byId = id => document.getElementById(id);
const timerDisplay = byId("timer");
const timeFields = [byId("hours"), byId("minutes"), byId("seconds")];
const startButton = byId("Start");
const stopButton = byId("Stop");
const resetButton = byId("Reset");
const countdownSettings = byId("countdownSettings");
const presetsSection = document.querySelector(".presets");
const customPresetsSection = document.querySelector(".custom-presets");
const numberButtons = document.querySelectorAll(".number");
const presetButtons = document.querySelectorAll(".preset[data-minutes]");
const customPresetList = byId("customPresetList");
const addPresetButton = byId("addPreset");
const presetCount = byId("presetCount");
const popup = byId("popup");
const closePopup = byId("closePopup");
const warningSound = byId("warningSound");
const endSound = byId("endSound");
const authPopup = byId("authPopup");
const authForm = byId("authForm");
const authUsername = byId("authUsername");
const authPassword = byId("authPassword");
const isLoggedIn = document.querySelector('meta[name="logged-in"]').content === "true";
const csrfToken = document.querySelector('meta[name="csrf-token"]').content;
let previousFocus = null;
let authPreviousFocus = null;

// 2. Hiển thị và nhập thời gian
const pad = n => String(n).padStart(2, "0");

function formatTime(total) {
    return pad(Math.floor(total / 3600)) +
        pad(Math.floor(total / 60) % 60) + pad(total % 60);
}

function isValidTime(time) {
    return typeof time === "string" && /^[0-9]{2}[0-5][0-9][0-5][0-9]$/.test(time) &&
        time !== "000000";
}

function toSeconds(time) {
    return Number(time.slice(0, 2)) * 3600 +
        Number(time.slice(2, 4)) * 60 + Number(time.slice(4, 6));
}

function updateTitle() {
    const title = timeFields.map(field => field.textContent.padStart(2, "0")).join(":");
    if (document.title !== title) document.title = title;
}

function renderTime(time) {
    // Giữ cả số giờ lớn hơn 99 trong chế độ Stopwatch.
    const parts = [time.slice(0, -4), time.slice(-4, -2), time.slice(-2)];
    timeFields.forEach((field, i) => {
        if (field.textContent !== parts[i]) field.textContent = parts[i];
    });
    updateTitle();
}

function clearSelection() {
    document.querySelectorAll(".preset.selected").forEach(button => {
        button.classList.remove("selected");
    });
}

function canEditTime() {
    return mode === "countdown" && interval === null && popup.hidden && authPopup.hidden;
}

function enableTimeEditing() {
    timeFields.forEach(field => {
        field.contentEditable = String(canEditTime());
    });
}

function setInputTime(time) {
    inputTime = time;
    isTimeSet = false;
    warningShown = false;
    clockMs = 0;
    clearSelection();
    timerDisplay.classList.remove("danger");
    renderTime(time);
}

function syncInputTime() {
    const time = timeFields.map(field => field.textContent.padStart(2, "0")).join("");
    if (time !== inputTime) {
        inputTime = time;
        isTimeSet = false;
        warningShown = false;
        clockMs = 0;
        clearSelection();
        timerDisplay.classList.remove("danger");
    }
    updateTitle();
}

numberButtons.forEach(button => {
    button.addEventListener("click", () => {
        if (!canEditTime()) return;
        setInputTime(inputTime.slice(1) + button.dataset.value);
    });
});

function deleteNumber() {
    if (canEditTime()) setInputTime("0" + inputTime.slice(0, -1));
}

timeFields.forEach(field => {
    field.addEventListener("focus", () => {
        if (!canEditTime()) return;
        const range = document.createRange();
        range.selectNodeContents(field);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
    });

    field.addEventListener("input", () => {
        if (!canEditTime()) return;
        field.textContent = field.textContent.replace(/[^0-9]/g, "").slice(0, 2);
        const range = document.createRange();
        range.selectNodeContents(field);
        range.collapse(false);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        syncInputTime();
    });

    field.addEventListener("blur", () => {
        if (mode !== "countdown" || interval !== null) return;
        field.textContent = field.textContent.padStart(2, "0");
        syncInputTime();
    });

    field.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            field.blur();
        }
    });
});

// 3. Đồng hồ: dùng thời gian thực thay vì cộng/trừ theo số lần setInterval
function currentClockMs() {
    if (interval === null) return clockMs;
    const elapsed = Math.max(0, Date.now() - startedAt);
    return mode === "stopwatch" ? clockMs + elapsed : Math.max(0, clockMs - elapsed);
}

function stopAudio(sound) {
    if (!sound) return;
    sound.pause();
    sound.currentTime = 0;
    sound.loop = false;
}

function playAudio(sound, loop = false) {
    if (!sound) return;
    stopAudio(sound);
    sound.loop = loop;
    sound.play().catch(error => console.warn("Lỗi phát âm thanh:", error));
}

function finishCountdown() {
    clearInterval(interval);
    interval = null;
    clockMs = 0;
    inputTime = "000000";
    isTimeSet = false;
    warningShown = false;
    clearSelection();
    stopAudio(warningSound);
    showPopup("Hết thời gian!", "Thời gian đếm ngược đã kết thúc.", "⏰");
    popup.classList.add("alarm-active");
    playAudio(endSound, true);
}

function tick() {
    const ms = currentClockMs();
    const seconds = mode === "stopwatch" ? Math.floor(ms / 1000) : Math.ceil(ms / 1000);
    const time = formatTime(seconds);
    renderTime(time);

    if (mode !== "countdown") return;

    inputTime = time;
    timerDisplay.classList.toggle("danger", seconds <= WARNING_SECONDS);

    if (seconds === 0) {
        finishCountdown();
        return;
    }

    if (!warningShown && seconds <= WARNING_SECONDS) {
        warningShown = true;
        showPopup("Cảnh báo!", "Thời gian chỉ còn " + seconds + " giây!", "⚠️");
        playAudio(warningSound);
    }
}

startButton.addEventListener("click", () => {
    if (interval !== null || !popup.hidden || !authPopup.hidden) return;

    if (timeFields.includes(document.activeElement)) document.activeElement.blur();

    if (mode === "countdown" && !isTimeSet) {
        if (!isValidTime(inputTime)) {
            showPopup("Thông báo", inputTime === "000000" ?
                "Vui lòng nhập thời gian!" : "Thời gian không hợp lệ!", "⚠️");
            return;
        }
        clockMs = toSeconds(inputTime) * 1000;
        isTimeSet = true;
        // Chỉ cảnh báo khi bắt đầu từ 30 giây trở lên.
        warningShown = clockMs < WARNING_SECONDS * 1000;
    }

    startedAt = Date.now();
    interval = setInterval(tick, 100);
    enableTimeEditing();
    tick();
});

stopButton.addEventListener("click", () => {
    if (interval === null) return;
    const ms = currentClockMs();
    clearInterval(interval);
    interval = null;
    clockMs = ms;
    tick();
    enableTimeEditing();
});

function resetTimer() {
    clearInterval(interval);
    interval = null;
    stopAudio(warningSound);
    hidePopup(false);
    setInputTime("000000");
    enableTimeEditing();
}

resetButton.addEventListener("click", resetTimer);

function changeMode(newMode) {
    if (timeFields.includes(document.activeElement)) document.activeElement.blur();
    mode = newMode;
    resetTimer();
    const hidden = mode === "stopwatch";
    countdownSettings.hidden = hidden;
    presetsSection.hidden = hidden;
    customPresetsSection.hidden = hidden;
    enableTimeEditing();
}

byId("stopwatchMode").addEventListener("click", () => changeMode("stopwatch"));
byId("countdownMode").addEventListener("click", () => changeMode("countdown"));

document.addEventListener("visibilitychange", () => {
    if (!document.hidden && interval !== null) tick();
});

// 4. Phím tắt: không can thiệp khi nhập tài khoản hoặc chỉnh ô thời gian
document.addEventListener("keydown", event => {
    if (!popup.hidden) {
        if (event.key === "Enter" || event.key === "Escape") {
            event.preventDefault();
            hidePopup();
        }
        return;
    }

    if (!authPopup.hidden) {
        if (event.key === "Escape") {
            event.preventDefault();
            closeAuth();
        }
        return;
    }

    if (event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;
    if (event.target.isContentEditable ||
        event.target.closest("input, textarea, select, .auth-buttons, .auth-notice")) return;

    if (event.code === "Space") {
        event.preventDefault();
        if (!event.repeat) (interval === null ? startButton : stopButton).click();
        return;
    }

    
    if (event.key === "Enter" && interval !== null) {
        event.preventDefault();
        return;
    }


    if (mode !== "countdown" || interval !== null) return;

    if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        setInputTime(inputTime.slice(1) + event.key);
    } else if (event.key === "Enter") {
        event.preventDefault();
        startButton.click();
    } else if (event.key === "Backspace") {
        event.preventDefault();
        deleteNumber();
    } else if (event.key === "Delete") {
        event.preventDefault();
        resetTimer();
    }
});

// 5. Profile: lựa chọn, hiển thị, thêm và xóa
function selectPreset(time, button) {
    if (!canEditTime()) return;
    resetTimer();
    setInputTime(time);
    button.classList.add("selected");
}

presetButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectPreset(formatTime(Number(button.dataset.minutes) * 60), button);
    });
});

function renderCustomPresets() {
    const selected = customPresetList.querySelector(".preset.selected")?.dataset.time;
    customPresetList.replaceChildren();

    customPresets.forEach(time => {
        const item = document.createElement("div");
        item.className = "custom-preset-item";

        const button = document.createElement("button");
        button.className = "preset";
        button.type = "button";
        button.dataset.time = time;
        button.textContent = time.match(/../g).join(":");
        if (selected === time) button.classList.add("selected");
        button.addEventListener("click", () => selectPreset(time, button));

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "×";
        deleteButton.className = "delete-preset";
        deleteButton.setAttribute("aria-label", "Xóa profile " + button.textContent);
        deleteButton.disabled = loadingPresets || savingPresets || !presetsReady;
        deleteButton.addEventListener("click", () => {
            if (!canEditTime() || loadingPresets || savingPresets) return;
            savePresets(customPresets.filter(item => item !== time));
        });

        item.append(button, deleteButton);
        customPresetList.appendChild(item);
    });

    presetCount.textContent = customPresets.length + "/" + MAX_PRESETS + " Profile";
    addPresetButton.disabled = loadingPresets || savingPresets ||
        !presetsReady || customPresets.length >= MAX_PRESETS;
}

addPresetButton.addEventListener("click", () => {
    if (!canEditTime() || !presetsReady || savingPresets || loadingPresets) return;
    if (customPresets.length >= MAX_PRESETS) return;

    if (!isValidTime(inputTime)) {
        showPopup("Thông báo", inputTime === "000000" ?
            "Vui lòng nhập thời gian!" : "Thời gian không hợp lệ!", "⚠️");
        return;
    }

    if (customPresets.includes(inputTime)) {
        showPopup("Không thể thêm!", "Profile này đã tồn tại!", "❌");
        return;
    }

    savePresets([...customPresets, inputTime]);
});

// 6. Lưu profile của tài khoản qua Flask, khách chỉ lưu trong bộ nhớ
async function loadPresets() {
    loadingPresets = true;
    renderCustomPresets();
    try {
        if (isLoggedIn) {
            const response = await fetch("/api/presets", { cache: "no-store" });
            if (!response.ok) throw new Error("Không thể tải profile");
            const data = await response.json();

            if (!Array.isArray(data) || data.length > MAX_PRESETS ||
                !data.every(isValidTime) || new Set(data).size !== data.length) {
                throw new Error("Dữ liệu profile không hợp lệ");
            }
            customPresets = data;
        } else {
            customPresets = [];
        }
        presetsReady = true;
    } catch (error) {
        presetsReady = false;
        showPopup("Lỗi", "Không thể tải Profile! Hãy tải lại trang.", "⚠️");
        console.warn(error);
    } finally {
        loadingPresets = false;
        renderCustomPresets();
    }
}

async function savePresets(newPresets) {
    if (savingPresets || loadingPresets || !presetsReady) return;
    savingPresets = true;
    renderCustomPresets();

    try {
        if (isLoggedIn) {
            const response = await fetch("/api/presets", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": csrfToken
                },
                body: JSON.stringify(newPresets)
            });
            if (!response.ok) throw new Error("Không thể lưu profile");
        }

        customPresets = newPresets;
    } catch (error) {
        showPopup("Lỗi", "Không thể lưu Profile!", "⚠️");
        console.warn(error);
    } finally {
        savingPresets = false;
        renderCustomPresets();
    }
}

// 7. Popup thông báo đồng hồ
function showPopup(title, message, icon = "ℹ️") {
    // Không ghi đè popup hết giờ khi chuông đang phát.
    if (popup.classList.contains("alarm-active")) return;
    if (popup.hidden) previousFocus = document.activeElement;
    byId("popupTitle").textContent = title;
    byId("popupMessage").textContent = message;
    byId("popupIcon").textContent = icon;
    popup.style.zIndex = "10001";
    popup.hidden = false;
    closePopup.focus();
    enableTimeEditing();
}

function hidePopup(restoreFocus = true) {
    const wasOpen = !popup.hidden;
    popup.hidden = true;
    popup.classList.remove("alarm-active");
    stopAudio(endSound);
    enableTimeEditing();
    if (wasOpen && restoreFocus && previousFocus?.isConnected) previousFocus.focus();
    previousFocus = null;
}

closePopup.addEventListener("click", () => hidePopup());

// 8. Popup đăng nhập
function openAuth() {
    if (!popup.hidden) return;

    if (authPopup.hidden) {
        authPreviousFocus = document.activeElement;
    }

    byId("authTitle").textContent = "Đăng nhập";
    byId("authSubmit").textContent = "Đăng nhập";

    authForm.action = "/login";
    authPassword.autocomplete = "current-password";
    authPassword.value = "";

    authPopup.hidden = false;
    authUsername.focus();

    enableTimeEditing();
}

function closeAuth() {
    authPopup.hidden = true;
    authPassword.value = "";
    enableTimeEditing();
    if (authPreviousFocus?.isConnected) authPreviousFocus.focus();
    authPreviousFocus = null;
}

// 9. Khởi động
changeMode("stopwatch");
loadPresets();