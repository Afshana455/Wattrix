// dashboard.js
async function loadDashboardData() {
    try {
        const res = await fetch("http://localhost:5000/api/power");
        const data = await res.json();

        document.getElementById("currentPower").innerText = data.currentPower + " W";
        document.getElementById("averagePower").innerText = data.averagePower + " W";
        document.getElementById("dailyCost").innerText = "₹" + data.dailyCost;
    } catch (err) {
        console.error("Error fetching dashboard data:", err);
    }
}

// Run on page load
document.addEventListener("DOMContentLoaded", loadDashboardData);
