const DEVICE_ID = "DEV-1001";
const API_BASE = "/api/metrics";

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

    document.getElementById("lastUpdated").textContent =
        new Date(metric.timestamp).toLocaleString();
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
                <td>${new Date(metric.timestamp).toLocaleString()}</td>
                <td>${metric.cpu.usagePercentage.toFixed(2)}%</td>
                <td>${metric.memory.usagePercentage.toFixed(2)}%</td>
                <td>${metric.disk.usagePercentage.toFixed(2)}%</td>
            </tr>
        `)
        .join("");
}

async function refreshDashboard() {
    const status = document.getElementById("status");

    try {
        const [latest, history] = await Promise.all([
            loadLatestMetrics(),
            loadHistory()
        ]);

        updateDashboard(latest);
        updateHistory(history);

        status.textContent = "Online";
        status.className = "status online";
    } catch (error) {
        console.error("Dashboard error:", error);

        status.textContent = "Offline";
        status.className = "status offline";
    }
}

refreshDashboard();
setInterval(refreshDashboard, 5000);
