
const button = document.getElementById("infoButton");
const computerInfo = document.getElementById("computerInfo");
const emptyState = document.getElementById("emptyState");

// Detect operating system
function getOS() {
    const ua = navigator.userAgent;

    if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
    if (/Android/i.test(ua)) return "Android";
    if (/Windows/i.test(ua)) return "Windows";
    if (/Macintosh|Mac OS X/i.test(ua)) return "macOS";
    if (/Linux/i.test(ua)) return "Linux";

    return "Unknown";
}

// Detect browser
function getBrowser() {
    const ua = navigator.userAgent;

    const browsers = [
        { name: "Edge", regex: /Edg\/([\d.]+)/ },
        { name: "Opera", regex: /OPR\/([\d.]+)/ },
        { name: "Chrome", regex: /Chrome\/([\d.]+)/ },
        { name: "Firefox", regex: /Firefox\/([\d.]+)/ },
        { name: "Safari", regex: /Version\/([\d.]+).*Safari/ }
    ];

    for (const browser of browsers) {
        const match = ua.match(browser.regex);

        if (match) {
            return `${browser.name} ${match[1]}`;
        }
    }

    return "Unknown";
}

// Estimate device type
function getDeviceType() {
    const ua = navigator.userAgent;

    if (/iPad|Tablet/i.test(ua)) return "Tablet";
    if (/Mobile|Android|iPhone/i.test(ua)) return "Mobile";

    return "Desktop / Laptop";
}

// Get GPU information
function getGPU() {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl");

    if (!gl) return "Not available";

    const extension = gl.getExtension("WEBGL_debug_renderer_info");

    if (!extension) return "Restricted by browser";

    return gl.getParameter(extension.UNMASKED_RENDERER_WEBGL);
}

// Display information
async function getInformation() {

    const info = [];

    function addSection(title, icon, items) {
        info.push({ title, icon, items });
    }

    // Device
    addSection("Device Information", "💻", [
        ["Operating System", getOS()],
        ["Device Type", getDeviceType()],
        ["Platform", navigator.platform || "Unknown"],
        ["CPU Cores", navigator.hardwareConcurrency || "Unavailable"],
        ["RAM (approx.)", navigator.deviceMemory
            ? navigator.deviceMemory + " GB"
            : "Unavailable"],
        ["Touchscreen", navigator.maxTouchPoints > 0 ? "Supported" : "Not detected"],
        ["Maximum Touch Points", navigator.maxTouchPoints]
    ]);

    // Display
    addSection("Display Information", "🖥️", [
        ["Screen Resolution", `${screen.width} × ${screen.height}`],
        ["Available Screen", `${screen.availWidth} × ${screen.availHeight}`],
        ["Window Size", `${window.innerWidth} × ${window.innerHeight}`],
        ["Pixel Ratio", window.devicePixelRatio],
        ["Color Depth", screen.colorDepth + " bits"],
        ["Orientation", screen.orientation?.type || "Unknown"]
    ]);

    // Browser
    addSection("Browser Information", "🌐", [
        ["Browser", getBrowser()],
        ["Language", navigator.language],
        ["All Languages", navigator.languages.join(", ")],
        ["Cookies Enabled", navigator.cookieEnabled ? "Yes" : "No"],
        ["JavaScript", "Enabled"],
        ["Online Status", navigator.onLine ? "Online" : "Offline"],
        ["User Agent", navigator.userAgent]
    ]);

    // Hardware / GPU
    addSection("Hardware & Graphics", "🎮", [
        ["GPU Renderer", getGPU()],
        ["WebGL", document.createElement("canvas")
            .getContext("webgl") ? "Supported" : "Not supported"]
    ]);

    // Time and location settings
    addSection("System Environment", "🕒", [
        ["Current Time", new Date().toLocaleString()],
        ["Time Zone", Intl.DateTimeFormat().resolvedOptions().timeZone],
        ["Date Format", Intl.DateTimeFormat().resolvedOptions().dateStyle],
        ["Language", navigator.language]
    ]);

    // Network
    const connection =
        navigator.connection ||
        navigator.mozConnection ||
        navigator.webkitConnection;

    addSection("Network Information", "📶", [
        ["Connection Type", connection?.type || "Unavailable"],
        ["Effective Network", connection?.effectiveType || "Unavailable"],
        ["Download Speed", connection?.downlink
            ? connection.downlink + " Mbps (estimated)"
            : "Unavailable"],
        ["Network Latency", connection?.rtt
            ? connection.rtt + " ms (estimated)"
            : "Unavailable"]
    ]);

    // Battery
    if (navigator.getBattery) {
        try {
            const battery = await navigator.getBattery();

            addSection("Battery Information", "🔋", [
                ["Battery Level", Math.round(battery.level * 100) + "%"],
                ["Charging", battery.charging ? "Yes" : "No"],
                ["Charging Time", Number.isFinite(battery.chargingTime)
                    ? battery.chargingTime + " seconds"
                    : "Unavailable"],
                ["Discharging Time", Number.isFinite(battery.dischargingTime)
                    ? battery.dischargingTime + " seconds"
                    : "Unavailable"]
            ]);
        } catch {
            addSection("Battery Information", "🔋", [
                ["Battery", "Access unavailable"]
            ]);
        }
    } else {
        addSection("Battery Information", "🔋", [
            ["Battery", "Not supported by this browser"]
        ]);
    }

    // Storage available to this website
    if (navigator.storage?.estimate) {
        try {
            const storage = await navigator.storage.estimate();

            addSection("Browser Storage", "💾", [
                ["Storage Used", storage.usage != null
                    ? (storage.usage / 1024 / 1024).toFixed(2) + " MB"
                    : "Unavailable"],
                ["Storage Quota", storage.quota != null
                    ? (storage.quota / 1024 / 1024).toFixed(2) + " MB"
                    : "Unavailable"]
            ]);
        } catch {
            addSection("Browser Storage", "💾", [
                ["Storage", "Unavailable"]
            ]);
        }
    }

    // Build the page safely
    computerInfo.replaceChildren();

    for (const section of info) {
        const card = document.createElement("div");
        card.className = "info-section";

        const heading = document.createElement("h3");
        heading.textContent = `${section.icon} ${section.title}`;
        card.appendChild(heading);

        for (const [label, value] of section.items) {
            const row = document.createElement("p");

            const strong = document.createElement("strong");
            strong.textContent = label + ": ";

            const span = document.createElement("span");
            span.textContent = String(value);

            row.append(strong, span);
            card.appendChild(row);
        }

        computerInfo.appendChild(card);
    }
}

// Button
button.addEventListener("click", async function () {

    if (computerInfo.classList.contains("hidden")) {

        button.textContent = "Scanning...";
        button.disabled = true;

        await getInformation();

        computerInfo.classList.remove("hidden");
        emptyState.classList.add("hidden");

        button.textContent = "Hide Information";
        button.disabled = false;

    } else {

        computerInfo.classList.add("hidden");
        emptyState.classList.remove("hidden");

        button.textContent = "Get Information";

    }

});