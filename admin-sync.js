let adminLineChartInstance = null;
let adminDoughnutChartInstance = null;

function initializeAdminCharts() {
    const adminLineCtx = document.getElementById('adminMultiLineChart');
    if (adminLineCtx) {
        adminLineChartInstance = new Chart(adminLineCtx, {
            type: 'line',
            data: {
                labels: [], 
                datasets: [
                    { label: 'Total Revenue (EGP)', data: [], borderColor: '#4f46e5', backgroundColor: 'rgba(79, 70, 229, 0.1)', tension: 0.3, fill: true },
                    { label: 'System Cost (EGP)', data: [], borderColor: '#ef4444', borderDash: [5, 5], tension: 0.3, fill: false }
                ]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    }

    const adminDoughnutCtx = document.getElementById('adminDoughnutChart');
    if (adminDoughnutCtx) {
        adminDoughnutChartInstance = new Chart(adminDoughnutCtx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{ data: [], backgroundColor: ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b'] }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    }
}

function startAdminFirestoreSync() {
    if (typeof firebase === 'undefined' || firebase.apps.length === 0) return;
    const db = firebase.firestore();

    db.collection('metadata').doc('admin_stats').onSnapshot((doc) => {
        if (doc.exists) {
            const data = doc.data();
            if (data.gmv !== undefined) document.getElementById('fb-total-sales').innerText = "EGP " + Number(data.gmv).toLocaleString();
            if (data.net_cut !== undefined) document.getElementById('fb-platform-profit').innerText = "EGP " + Number(data.net_cut).toLocaleString();
            if (data.success_rate !== undefined) document.getElementById('fb-payment-success').innerText = data.success_rate + "%";
            if (data.latency !== undefined) document.getElementById('fb-matching-speed').innerText = data.latency + " Mins";
            
            if (data.admin_name) document.getElementById('fb-admin-name').innerText = data.admin_name;
            if (data.admin_bio) document.getElementById('fb-admin-bio').innerText = data.admin_bio;
            if (data.admin_img) document.getElementById('fb-admin-avatar').src = data.admin_img;
        }
    });

    db.collection('metadata').doc('admin_charts').onSnapshot((doc) => {
        if (doc.exists) {
            const data = doc.data();
            if (adminDoughnutChartInstance && data.doughnut_data && data.doughnut_labels) {
                adminDoughnutChartInstance.data.labels = data.doughnut_labels;
                adminDoughnutChartInstance.data.datasets[0].data = data.doughnut_data;
                adminDoughnutChartInstance.update();
            }
            if (adminLineChartInstance && data.line_labels) {
                adminLineChartInstance.data.labels = data.line_labels;
                adminLineChartInstance.data.datasets[0].data = data.line_revenue; 
                adminLineChartInstance.data.datasets[1].data = data.line_cost;
                adminLineChartInstance.update();
            }
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initializeAdminCharts();
    startAdminFirestoreSync();
});