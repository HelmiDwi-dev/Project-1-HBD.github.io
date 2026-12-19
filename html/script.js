// ==========================================
// FORM ASPIRASI SMAN 2 SOPPENG (DENGAN PROTEKSI ANTI-SPAM)
// ==========================================

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxZZD9tK3mvaLHRFYFgR1JQ4tJwFYbgePs_oXa6eLQWQQR8Im5U5BbSoDJu8frAyiHy/exec";
const aspirasiForm = document.getElementById("aspirasiForm");

// Batas jeda waktu antar pengiriman (dalam milidetik) -> 3 menit = 180.000 ms
const COOLDOWN_MS = 3 * 60 * 1000;

if (aspirasiForm) {

    aspirasiForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const formData = new FormData(aspirasiForm);

        // 1. Cek Jebakan Honeypot (Jika diisi, abaikan diam-diam karena itu bot)
        if (formData.get("website_url")) {
            console.warn("Deteksi bot spam diblokir.");
            aspirasiForm.reset();
            return;
        }

        // 2. Cek Batas Waktu Kirim (Rate Limiting per Browser)
        const lastSubmitTime = localStorage.getItem("sman2_last_submit");
        const now = Date.now();

        if (lastSubmitTime && (now - parseInt(lastSubmitTime, 10)) < COOLDOWN_MS) {
            const sisaDetik = Math.ceil((COOLDOWN_MS - (now - parseInt(lastSubmitTime, 10))) / 1000);
            alert(
                "⏳ Mohon tunggu sebentar.\n\n" +
                "Anda baru saja mengirim aspirasi. Silakan tunggu sekitar " + sisaDetik + " detik lagi untuk mengirim pesan baru."
            );
            return;
        }

        // Ambil tombol & ubah tampilan
        const tombol = aspirasiForm.querySelector("button[type='submit']");
        tombol.disabled = true;
        tombol.textContent = "Mengirim...";

        const data = {
            nama: formData.get("nama").trim(),
            email: formData.get("email").trim(),
            wa: formData.get("wa").trim(),
            layanan: formData.get("layanan"),
            pesan: formData.get("pesan").trim(),
            rating: formData.get("rating")
        };

        // Kirim ke Google Apps Script
        fetch(SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify(data)
        })
        .then(function () {
            // Simpan waktu pengiriman berhasil ke memori browser
            localStorage.setItem("sman2_last_submit", Date.now().toString());

            alert(
                "✅ Pesan berhasil dikirim!\n\n" +
                "Terima kasih telah menyampaikan aspirasi kepada SMAN 2 Soppeng."
            );
            aspirasiForm.reset();
        })
        .catch(function (error) {
            console.error("Error:", error);
            alert(
                "❌ Pesan gagal dikirim.\n\n" +
                "Silakan periksa koneksi internet Anda dan coba lagi."
            );
        })
        .finally(function () {
            tombol.disabled = false;
            tombol.textContent = "Kirim Pesan";
        });

    });

}
