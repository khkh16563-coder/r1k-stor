// កំណត់ព័ត៌មាន Bot របស់អ្នក (សូមប្តូរ BOT_TOKEN ថ្មីក្រោយពេល Revoke)
const BOT_TOKEN = "9260060237:AAGDR8ajUSQQvw6-QpRuXAxOg5kQmKHkS6k";
const ADMIN_ID = "9259680860";

let verifiedUser = null;
let selectedPkg = null;
let selectedAmount = 0;

// ១. ឆែកឈ្មោះ និងទាញរូបភាពពី Roblox
async function checkRobloxUser() {
    const username = document.getElementById("usernameInput").value.trim();
    const checkBtn = document.getElementById("checkBtn");
    const userResult = document.getElementById("userResult");

    if (!username) {
        alert("សូមបញ្ចូលឈ្មោះ Roblox ជាមុនសិន!");
        return;
    }

    checkBtn.innerText = "កំពុងឆែក...";
    checkBtn.disabled = true;

    try {
        const userRes = await fetch("https://roproxy.com", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                usernames: [username],
                excludeBannedUsers: true
            })
        });
        const userData = await userRes.json();

        if (userData.data && userData.data.length > 0) {
            const user = userData.data[0];
            const thumbRes = await fetch(`https://roproxy.com{user.id}&size=150x150&format=Png&isCircular=false`);
            const thumbData = await thumbRes.json();
            const avatarUrl = thumbData.data[0].imageUrl;

            verifiedUser = {
                id: user.id,
                name: user.name,
                displayName: user.displayName
            };

            document.getElementById("userAvatar").src = avatarUrl;
            document.getElementById("displayName").innerText = user.displayName;
            document.getElementById("userName").innerText = "@" + user.name;
            userResult.classList.remove("hidden");
        } else {
            verifiedUser = null;
            userResult.classList.add("hidden");
            alert("❌ រកមិនឃើញឈ្មោះគណនី Roblox នេះទេ! សូមពិនិត្យអក្ខរាវិរុទ្ធម្តងទៀត។");
        }
    } catch (error) {
        alert("មានបញ្ហាក្នុងការភ្ជាប់ទៅ Roblox សូមព្យាយាមម្តងទៀត!");
    } finally {
        checkBtn.innerText = "ឆែកឈ្មោះ";
        checkBtn.disabled = false;
    }
}

// ២. រើសកញ្ចប់ Robux
function selectPackage(element, pkgName, price) {
    document.querySelectorAll(".pkg-item").forEach(el => el.classList.remove("active"));
    element.classList.add("active");
    selectedPkg = pkgName;
    selectedAmount = price;
    document.getElementById("selectedPrice").innerText = "$" + price.toFixed(2);
}

// ៣. ចម្លងលេខគណនី ABA
function copyABA(accNumber) {
    navigator.clipboard.writeText(accNumber);
    alert("បានចម្លងលេខគណនី ABA: " + accNumber);
}

// ៤. ផ្ញើការបញ្ជាទិញ និងរូបវិក្កយបត្រចូល Telegram Admin
async function submitOrder() {
    const isNotSelectChecked = document.getElementById("confirmNotSelect").checked;
    const receiptFile = document.getElementById("receiptInput").files[0];
    const submitBtn = document.getElementById("submitOrderBtn");

    if (!verifiedUser) {
        alert("សូមឆែកឈ្មោះ Roblox ឱ្យឃើញរូបភាពជាមុនសិន!");
        return;
    }
    if (!isNotSelectChecked) {
        alert("សូមចុចធីកបញ្ជាក់ថា គណនីរបស់អ្នកមិនជាប់ Select ជាមុនសិន!");
        return;
    }
    if (!selectedPkg) {
        alert("សូមជ្រើសរើសកញ្ចប់ Robux!");
        return;
    }
    if (!receiptFile) {
        alert("សូមបញ្ចូលរូបភាពវិក្កយបត្របង់ប្រាក់!");
        return;
    }

    submitBtn.innerText = "កំពុងផ្ញើការបញ្ជាទិញ...";
    submitBtn.disabled = true;

    const captionText = `🛒 <b>ការបញ្ជាទិញថ្មីពីវេបសាយ (R1K Lucky Store)</b>\n\n` +
                        `👤 Username: <code>${verifiedUser.name}</code>\n` +
                        `🆔 User ID: <code>${verifiedUser.id}</code>\n` +
                        `💎 កញ្ចប់: <b>${selectedPkg}</b>\n` +
                        `💵 តម្លៃ: <b>$${selectedAmount.toFixed(2)}</b>\n` +
                        `✅ បញ្ជាក់៖ មិនជាប់ Select`;

    const formData = new FormData();
    formData.append("chat_id", ADMIN_ID);
    formData.append("photo", receiptFile);
    formData.append("caption", captionText);
    formData.append("parse_mode", "HTML");

    try {
        const res = await fetch(`https://telegram.org{BOT_TOKEN}/sendPhoto`, {
            method: "POST",
            body: formData
        });
        const data = await res.json();

        if (data.ok) {
            alert("✅ បញ្ជាទិញជោគជ័យ! វិក្កយបត្រត្រូវបានផ្ញើទៅ Admin រួចរាល់។");
            location.reload();
        } else {
            alert("❌ ការផ្ញើបរាជ័យ សូមទាក់ទងទៅកាន់ @rnn143168 ដោយផ្ទាល់។");
        }
    } catch (err) {
        alert("❌ មានបញ្ហាអ៊ីនធឺណិត សូមព្យាយាមម្តងទៀត!");
    } finally {
        submitBtn.innerText = "បញ្ជាទិញ និងផ្ញើវិក្កយបត្រ";
        submitBtn.disabled = false;
    }
}
