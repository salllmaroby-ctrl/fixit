// تشغيل المزامنة لقراءة بيانات البروفايل في السايد بار فوراً
function startRequestPageSync() {
    if (typeof firebase === 'undefined' || firebase.apps.length === 0) return;
    const db = firebase.firestore();

    db.collection('metadata').doc('customer_stats').onSnapshot((doc) => {
        if (doc.exists) {
            const data = doc.data();
            if (data.customer_name) document.getElementById('fb-customer-profile-name').innerText = data.customer_name;
            if (data.customer_img) document.getElementById('fb-customer-avatar').src = data.customer_img;
        }
    });
}

// دالة معالجة إرسال الطلب وحفظه في الفايرستور لايف لربط المنظومة
function handleRequestSubmit(event) {
    event.preventDefault();
    if (typeof firebase === 'undefined') return;

    const db = firebase.firestore();
    const alertBox = document.getElementById('statusAlert');

    const serviceTitle = document.getElementById('serviceType').value;
    const locationNode = document.getElementById('jobLocation').value;
    const payoutValue = document.getElementById('estimatedCost').value;
    const currentClient = document.getElementById('fb-customer-profile-name').innerText;

    // 1. تحديث شاشة التتبع الخاصة بالعميل فوراً
    const updateCustomerTracker = db.collection('metadata').doc('customer_stats').update({
        job_title: serviceTitle,
        eta: "25 Mins (Awaiting Tech Accept)"
    });

    // 2. إرسال الطلب مباشرة لرادار الفنيين لايف ليظهر على شاشتهم
    const updateTechRadar = db.collection('metadata').doc('jobs').set({
        title: serviceTitle,
        client: currentClient,
        location: locationNode,
        payout: payoutValue
    });

    // تنفيذ الخطوتين معاً ومزامنة النتيجة
    Promise.all([updateCustomerTracker, updateTechRadar])
        .then(() => {
            alertBox.style.display = "block";
            alertBox.style.backgroundColor = "rgba(16, 185, 129, 0.15)";
            alertBox.style.color = "var(--accent-emerald)";
            alertBox.innerText = "🚀 Request successfully dispatched to live technician radar node!";
            
            // تحويل تلقائي لصفحة العميل الرئيسية بعد ثانيتين لرؤية التتبع المباشر
            setTimeout(() => {
                window.location.href = "customer.html";
            }, 2000);
        })
        .catch((error) => {
            console.error("Error dispatching transaction node: ", error);
            alertBox.style.display = "block";
            alertBox.style.backgroundColor = "rgba(239, 68, 68, 0.15)";
            alertBox.style.color = "var(--accent-rose)";
            alertBox.innerText = "❌ Network sync latency error. Please try again.";
        });
}

document.addEventListener("DOMContentLoaded", () => {
    startRequestPageSync();
});