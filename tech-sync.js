let techBarChartInstance = null;

function initializeTechChart() {
    const techBarCtx = document.getElementById('techWeeklyBarChart');
    if (techBarCtx) {
        techBarChartInstance = new Chart(techBarCtx, {
            type: 'bar',
            data: {
                labels: [], 
                datasets: [
                    { label: 'Net Payout (EGP)', data: [], backgroundColor: '#10b981' },
                    { label: 'Platform Share (EGP)', data: [], backgroundColor: '#cbd5e1' }
                ]
            },
            options: { responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true }, y: { stacked: true } } }
        });
    }
}

function startTechFirestoreSync() {
    if (typeof firebase === 'undefined' || firebase.apps.length === 0) return;
    const db = firebase.firestore();

    db.collection('metadata').doc('tech_stats').onSnapshot((doc) => {
        if (doc.exists) {
            const data = doc.data();
            if (data.balance !== undefined) document.getElementById('fb-tech-balance').innerText = "EGP " + Number(data.balance).toLocaleString();
            if (data.trust_score) document.getElementById('fb-tech-rating').innerText = data.trust_score + " / 5.00";
            if (data.sla_rate) document.getElementById('fb-tech-sla').innerText = data.sla_rate + "%";
            if (data.active_zone) document.getElementById('fb-tech-zone').innerText = data.active_zone;
            
            if (data.tech_name) document.getElementById('fb-tech-name').innerText = data.tech_name;
            if (data.tech_bio) document.getElementById('fb-tech-bio').innerText = data.tech_bio;
            if (data.tech_img) document.getElementById('fb-tech-avatar').src = data.tech_img;
        }
    });

    db.collection('metadata').doc('tech_charts').onSnapshot((doc) => {
        if (doc.exists) {
            const data = doc.data();
            if (techBarChartInstance && data.bar_labels) {
                techBarChartInstance.data.labels = data.bar_labels;
                techBarChartInstance.data.datasets[0].data = data.bar_payout; 
                techBarChartInstance.data.datasets[1].data = data.bar_share;  
                techBarChartInstance.update();
            }
        }
    });

    db.collection('metadata').doc('jobs').onSnapshot((doc) => {
        if (doc.exists) {
            const data = doc.data();
            if (data.title) document.getElementById('fb-radar-job-title').innerText = data.title;
            if (data.payout) document.getElementById('fb-radar-job-payout').innerText = "EGP " + data.payout;
            if (data.client) document.getElementById('fb-radar-job-client').innerText = data.client;
            if (data.location) document.getElementById('fb-radar-job-location').innerText = data.location;
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initializeTechChart();
    startTechFirestoreSync();
});