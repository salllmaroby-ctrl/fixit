function startCustomerFirestoreSync() {
    if (typeof firebase === 'undefined' || firebase.apps.length === 0) return;
    const db = firebase.firestore();

    db.collection('metadata').doc('customer_stats').onSnapshot((doc) => {
        if (doc.exists) {
            const data = doc.data();
            
            if (data.wallet !== undefined) {
                if (document.getElementById('fb-customer-wallet')) document.getElementById('fb-customer-wallet').innerText = "EGP " + Number(data.wallet).toLocaleString();
                if (document.getElementById('fb-customer-wallet-view')) document.getElementById('fb-customer-wallet-view').innerText = "EGP " + Number(data.wallet).toLocaleString();
            }
            
            if (data.job_title) document.getElementById('fb-active-job-title').innerText = data.job_title;
            if (data.eta) document.getElementById('fb-active-job-eta').innerText = "Estimated Arrival: " + data.eta;
            
            if (data.customer_name) document.getElementById('fb-customer-profile-name').innerText = data.customer_name;
            if (data.customer_img) document.getElementById('fb-customer-avatar').src = data.customer_img;
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    startCustomerFirestoreSync();
});