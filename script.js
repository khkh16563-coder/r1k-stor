// KHQR Generator (PET SIT - 018035779)
function crc16(str) {
    let crc = 0xFFFF;
    for (let i = 0; i < str.length; i++) {
        crc ^= (str.charCodeAt(i) << 8);
        for (let j = 0; j < 8; j++) {
            crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
            crc &= 0xFFFF;
        }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
}

function makeAbaQrString(amount) {
    const amt = parseFloat(amount).toFixed(2);
    const amtLen = amt.length.toString().padStart(2, '0');
    const body = "000201010212" +
                 "29210017abaakhppxxx@aba0109018035779" +
                 "520459995303840" +
                 "54" + amtLen + amt +
                 "5802KH5907PET SIT6010Phnom Penh6304";
    return body + crc16(body);
}

function renderDynamicQr(amount) {
    const payload = makeAbaQrString(amount);
    const qrImg = document.getElementById('qrImageDisplay');
    qrImg.src = "https://qrserver.com" + encodeURIComponent(payload);
    qrImg.onerror = function() {
        this.src = "aba_mobile_1795949767659.png";
    };
}

const robuxPackages = [
    { amount: "50 Robux", price: 0.45 },
    { amount: "80 Robux", price: 0.70 },
    { amount: "100 Robux", price: 0.79 },
    { amount: "150 Robux", price: 1.35 },
    { amount: "200 Robux", price: 1.80 },
    { amount: "500 Robux", price: 4.50 }
];

const tiktokPackages = [
    { name: "300-1K Likes + 1.5K-3K Views", price: 0.99 },
    { name: "500-1.11K Likes + 2.5K-5K Views", price: 2.00 },
    { name: "1.11K-5K Likes + 3K-7K Views", price: 4.00 },
    { name: "2.5K-5K Likes + 7K-15.5K Views", price: 8.00 },
    { name: "5K-11.5K Likes + 18K-38.5K Views", price: 16.00 },
    { name: "11K-30K Likes + 36.5K-77K Views", price: 35.00 },
    { name: "23.5K-58K Likes + 85K-180K Views", price: 80.00 },
    { name: "46.5K-116K Likes + 170K-360K Views", price: 150.00 }
];

let selectedRobux = null, selectedTiktok = null, verifiedUser = null;

function switchView(viewName) {
    document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
    document.getElementById('view-' + viewName).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

const robuxList = document.getElementById('robuxPackageList');
robuxPackages.forEach(pkg => {
    const card = document.createElement('div');
    card.className = 'pkg-card rbx-card';
    card.onclick = () => {
        document.querySelectorAll('.rbx-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedRobux = pkg;
        document.getElementById('rbxSelectedName').innerText = pkg.amount;
        document.getElementById('rbxSelectedPrice').innerText = "$" + pkg.price.toFixed(2);
    };
    card.innerHTML = '<div class="robux-icon"><div class="rbx-shape"></div></div><div class="pkg-name">' + pkg.amount + '</div><div class="pkg-sub">Send - ខ្មែរ</div><button class="pkg-btn">$' + pkg.price.toFixed(2) + '</button>';
    robuxList.appendChild(card);
});

const tiktokList = document.getElementById('tiktokPackageList');
tiktokPackages.forEach(pkg => {
    const card = document.createElement('div');
    card.className = 'pkg-card tt-card';
    card.onclick = () => {
        document.querySelectorAll('.tt-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedTiktok = pkg;
        document.getElementById('ttSelectedName').innerText = pkg.name;
        document.getElementById('ttSelectedPrice').innerText = "$" + pkg.price.toFixed(2);
    };
    card.innerHTML = '<div class="pkg-name" style="margin-top:4px;">🔥 ' + pkg.name + '</div><div class="pkg-sub">Boost TikTok 🇰🇭</div><button class="pkg-btn">$' + pkg.price.toFixed(2) + '</button>';
    tiktokList.appendChild(card);
});

function resetCheck() {
    verifiedUser = null;
    document.getElementById('profileCard').style.display = 'none';
    document.getElementById('errorMsg').style.display = 'none';
}

async function checkRobloxUser() {
    const usernameInput = document.getElementById('username').value.trim();
    const btn = document.getElementById('checkBtn');
    const profileCard = document.getElementById('profileCard');
    const errorMsg = document.getElementById('errorMsg');

    if (!usernameInput) { alert("សូមវាយបញ្ចូល Roblox Username ជាមុនសិន!"); return; }

    btn.disabled = true; btn.innerText = "កំពុងឆែក...";
    profileCard.style.display = 'none'; errorMsg.style.display = 'none'; verifiedUser = null;

    try {
        const searchUrl = "https://roblox.com" + encodeURIComponent(usernameInput) + "&limit=10";
        const res = await fetch("https://corsproxy.io?" + encodeURIComponent(searchUrl));
        const data = await res.json();

        let user = null;
        if (data && data.data && data.data.length > 0) {
            user = data.data.find(u => u.name.toLowerCase() === usernameInput.toLowerCase()) || data.data[0];
        }

        if (!user) {
            errorMsg.innerText = "⚠️ រកមិនឃើញឈ្មោះគណនីនេះទេ សូមពិនិត្យឡើងវិញ!";
            errorMsg.style.display = 'block';
            return;
        }

        const thumbUrl = "https://roblox.com" + user.id + "&size=150x150&format=Png&isCircular=true";
        const thumbRes = await fetch("https://corsproxy.io?" + encodeURIComponent(thumbUrl));
        const thumbData = await thumbRes.json();
        const avatarUrl = (thumbData.data && thumbData.data[0]) ? thumbData.data[0].imageUrl : "";

        verifiedUser = { id: user.id, name: user.name, displayName: user.displayName, avatar: avatarUrl };

        document.getElementById('avatarImg').src = avatarUrl;
        document.getElementById('displayNameText').innerText = user.displayName;
        document.getElementById('usernameIdText').innerText = "@" + user.name + " • ID: " + user.id;
        profileCard.style.display = 'flex';
    } catch (err) {
        errorMsg.innerText = "⚠️ មានបញ្ហាក្នុងការតភ្ជាប់ សូមព្យាយាមម្តងទៀត!";
        errorMsg.style.display = 'block';
    } finally {
        btn.disabled = false; btn.innerText = "ឆែកអាខោន";
    }
}

function openRobuxPayment() {
    if (!verifiedUser) { alert("សូមចុចប៊ូតុង 'ឆែកអាខោន' ឲ្យឃើញរូបគណនីជាមុនសិន!"); return; }
    if (!document.getElementById('confirmNotSelect').checked) { alert("សូមធីក (✓) បញ្ជាក់ថាគណនីរបស់អ្នកមិនជាប់ Select / Kid!"); return; }
    if (!selectedRobux) { alert("សូមជ្រើសរើសកញ្ចប់ Robux ជាមុនសិន!"); return; }

    const priceStr = "$" + selectedRobux.price.toFixed(2);
    document.getElementById('modalPrice').innerText = priceStr;
    document.getElementById('orderDetailsText').innerHTML = "សេវាកម្ម៖ <b>Robux Send</b><br>អាខោន៖ <b>" + verifiedUser.displayName + " (@" + verifiedUser.name + ")</b><br>កញ្ចប់៖ <b>" + selectedRobux.amount + " (" + priceStr + ")</b>";

    renderDynamicQr(selectedRobux.price);

    const msg = "សួស្តី Admin! ខ្ញុំចង់ទិញ Robux Send:\n- Username: " + verifiedUser.name + "\n- User ID: " + verifiedUser.id + "\n- កញ្ចប់: " + selectedRobux.amount + "\n- តម្លៃ: " + priceStr + "\n- បញ្ជាក់: អាខោនមិនជាប់ Select / Kid ទេ";
    document.getElementById('telegramLink').href = "https://t.me" + encodeURIComponent(msg);
    document.getElementById('paymentModal').style.display = 'flex';
}

function openTiktokPayment() {
    const link = document.getElementById('tiktokLink').value.trim();
    if (!link) { alert("សូមបញ្ចូល Link វីដេអូ TikTok របស់អ្នកជាមុនសិន!"); return; }
    if (!selectedTiktok) { alert("សូមជ្រើសរើសកញ្ចប់ Boost TikTok ជាមុនសិន!"); return; }

    const priceStr = "$" + selectedTiktok.price.toFixed(2);
    document.getElementById('modalPrice').innerText = priceStr;
    document.getElementById('orderDetailsText').innerHTML = "សេវាកម្ម៖ <b>Boost TikTok 🇰🇭</b><br>កញ្ចប់៖ <b>" + selectedTiktok.name + " (" + priceStr + ")</b>";

    renderDynamicQr(selectedTiktok.price);

    const msg = "សួស្តី Admin! ខ្ញុំចង់កម្ម៉ង់ Boost TikTok 🇰🇭:\n- កញ្ចប់: " + selectedTiktok.name + "\n- តម្លៃ: " + priceStr + "\n- Link: " + link;
    document.getElementById('telegramLink').href = "https://t.me" + encodeURIComponent(msg);
    document.getElementById('paymentModal').style.display = 'flex';
}

function closePayment() { document.getElementById('paymentModal').style.display = 'none'; }
function copyABA() { navigator.clipboard.writeText("018035779"); alert("បានចម្លងលេខកុង ABA: 018035779 (PET SIT)"); }
