const DEVICE_ID = "DEV-1001";
const API_BASE = "/api/metrics";
const HEARTBEAT_TIMEOUT_MS = 15000;

function formatTimestamp(value) {
    const utcValue = value.endsWith("Z") ? value : `${value}Z`;
    return new Date(utcValue).toLocaleString("de-DE", {
        timeZone: "Europe/Berlin",
        hourCycle: "h23"
    });
}

async function loadLatestMetrics() {
    const response = await fetch(
        `${API_BASE}/${DEVICE_ID}/latest`
    );

    if (!response.ok) {
        throw new Error("Unable to retrieve latest metrics");
    }

    return await response.json();
}

async function loadHistory() {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const params = new URLSearchParams({
        fromUtc: yesterday.toISOString(),
        toUtc: now.toISOString()
    });

    const response = await fetch(
        `${API_BASE}/${DEVICE_ID}/history?${params}`
    );

    if (!response.ok) {
        throw new Error("Unable to retrieve metric history");
    }

    return await response.json();
}

function updateDashboard(metric) {
    document.getElementById("deviceId").textContent =
        metric.deviceId;

    document.getElementById("agentVersion").textContent =
        metric.agentVersion;

    document.getElementById("cpu").textContent =
        `${metric.cpu.usagePercentage.toFixed(2)}%`;

    document.getElementById("memory").textContent =
        `${metric.memory.usagePercentage.toFixed(2)}%`;

    document.getElementById("memoryDetails").textContent =
        `${metric.memory.usedMb} MB used / ${metric.memory.availableMb} MB available`;

    document.getElementById("disk").textContent =
        `${metric.disk.usagePercentage.toFixed(2)}%`;

    document.getElementById("diskDetails").textContent =
        `${metric.disk.usedGb} GB used / ${metric.disk.availableGb} GB available`;
    const timestamp = metric.timestamp.endsWith("Z")
    ? metric.timestamp
    : `${metric.timestamp}Z`;

    const heartbeat = new Date(timestamp);
    document.getElementById("lastHeartbeat").textContent =
    formatTimestamp(metric.timestamp);

    const age = Date.now() - heartbeat.getTime();
    const isOnline =
        Number.isFinite(heartbeat.getTime()) &&
        age >= -5000 &&
        age <= HEARTBEAT_TIMEOUT_MS;

    const status = document.getElementById("status");

    status.textContent = isOnline ? "Online" : "Offline";
    status.className = isOnline
        ? "status online"
        : "status offline";
}

function updateHistory(metrics) {
    const historyBody = document.getElementById("historyBody");

    if (!metrics || metrics.length === 0) {
        historyBody.innerHTML =
            '<tr><td colspan="4">No historical metrics found.</td></tr>';
        return;
    }

    historyBody.innerHTML = metrics
        .slice()
        .reverse()
        .slice(0, 20)
        .map(metric => `
            <tr>
                <td>${formatTimestamp(metric.timestamp)}</td>
                <td>${metric.cpu.usagePercentage.toFixed(2)}%</td>
                <td>${metric.memory.usagePercentage.toFixed(2)}%</td>
                <td>${metric.disk.usagePercentage.toFixed(2)}%</td>
            </tr>
        `)
        .join("");
}

async function refreshDashboard() {
    try {
        const latest = await loadLatestMetrics();
        updateDashboard(latest);
    } catch (error) {
        console.error("Latest metrics error:", error);

        const status = document.getElementById("status");
        status.textContent = "Offline";
        status.className = "status offline";
    }

    try {
        const history = await loadHistory();
        updateHistory(history);
    } catch (error) {
        console.error("History error:", error);
    }
}

refreshDashboard();
setInterval(refreshDashboard, 5000);
