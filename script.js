// let filesArray = [];
// let mode = "encrypt";
// let autoDownload = true;

// // Tabs
// const encryptTab = document.getElementById("encryptTab");
// const decryptTab = document.getElementById("decryptTab");
// const processBtn = document.getElementById("processBtn");
// const autoStatus = document.getElementById("autoStatus");

// encryptTab.addEventListener("click", () => {
//     mode = "encrypt";
//     encryptTab.classList.add("active");
//     decryptTab.classList.remove("active");
//     processBtn.textContent = "Encrypt All";
//     processBtn.classList.add("encrypt-active");
// });

// decryptTab.addEventListener("click", () => {
//     mode = "decrypt";
//     decryptTab.classList.add("active");
//     encryptTab.classList.remove("active");
//     processBtn.textContent = "Decrypt All";
//     processBtn.classList.remove("encrypt-active");
// });

// // Settings panel
// const settingsBtn = document.getElementById("settingsBtn");
// const settingsPanel = document.getElementById("settingsPanel");
// const closeSettings = document.getElementById("closeSettings");

// function toggleSettings() {
//     settingsPanel.style.display = settingsPanel.style.display === "flex" ? "none" : "flex";
// }
// settingsBtn.addEventListener("click", toggleSettings);
// closeSettings.addEventListener("click", toggleSettings);

// // Auto Download toggle
// const autoDownloadToggle = document.getElementById("autoDownloadToggle");
// autoDownloadToggle.addEventListener("click", () => {
//     autoDownloadToggle.classList.toggle("active");
//     autoDownload = autoDownloadToggle.classList.contains("active");
//     autoStatus.textContent = autoDownload ? "Auto download is on" : "Auto download is off";
// });

// // Dark Mode toggle
// const darkModeToggle = document.getElementById("darkModeToggle");
// darkModeToggle.addEventListener("click", () => {
//     darkModeToggle.classList.toggle("active");
//     document.body.classList.toggle("dark-mode", darkModeToggle.classList.contains("active"));
// });

// // File input
// const fileInput = document.getElementById("fileInput");
// const fileListDiv = document.getElementById("fileList");

// document.getElementById("addFileBtn").addEventListener("click", () => fileInput.click());

// fileInput.addEventListener("change", () => {
//     const selectedFiles = Array.from(fileInput.files);
//     selectedFiles.forEach(f => {
//         if (!filesArray.some(existing => existing.name === f.name && existing.size === f.size)) {
//             filesArray.push(f);
//         }
//     });
//     updateFileList();
//     fileInput.value = "";
// });

// const passwordInput = document.getElementById("password");

// // Live password strength check
// passwordInput.addEventListener("input", () => {
//     const val = passwordInput.value;
//     let strength = "Weak";
//     let color = "#ef5350"; // red

//     if (val.length >= 12 && /[A-Z]/.test(val) && /[0-9]/.test(val) && /[^A-Za-z0-9]/.test(val)) {
//         strength = "Strong";
//         color = "#26a69a"; // green
//     } else if (val.length >= 8 && ((/[A-Z]/.test(val) && /[0-9]/.test(val)) || (/[A-Z]/.test(val) && /[^A-Za-z0-9]/.test(val)))) {
//         strength = "Medium";
//         color = "#ffa726"; // orange
//     }

//     passwordInput.setAttribute("data-strength", strength);
//     passwordInput.style.color = color; // optional
// });


// function updateFileList() {
//     fileListDiv.innerHTML = "";

//     filesArray.forEach((file, index) => {
//         const div = document.createElement("div");
//         div.className = "file-item";

//         // filename wrapper
//         const nameSpan = document.createElement("span");
//         nameSpan.className = "file-name";
//         nameSpan.textContent = file.name;

//         const removeBtn = document.createElement("button");
//         removeBtn.textContent = "Remove";
//         removeBtn.className = "remove-btn";
//         removeBtn.onclick = () => {
//             filesArray.splice(index, 1);
//             updateFileList();
//         };

//         div.appendChild(nameSpan);
//         div.appendChild(removeBtn);
//         fileListDiv.appendChild(div);
//     });
// }

// // Crypto
// async function deriveKey(password, salt) {
//     const enc = new TextEncoder();
//     const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
//     return crypto.subtle.deriveKey(
//         { name: "PBKDF2", salt, iterations: 250000, hash: "SHA-256" },
//         keyMaterial,
//         { name: "AES-GCM", length: 256 },
//         true,
//         ["encrypt", "decrypt"]
//     );
// }

// function concatBuffers(...buffers) {
//     let total = buffers.reduce((s, b) => s + b.byteLength, 0);
//     let tmp = new Uint8Array(total);
//     let offset = 0;
//     buffers.forEach(b => { tmp.set(new Uint8Array(b), offset); offset += b.byteLength; });
//     return tmp.buffer;
// }

// function downloadFile(buffer, name) {
//     const a = document.createElement("a");
//     a.href = URL.createObjectURL(new Blob([buffer]));
//     a.download = name;
//     a.click();
// }

// async function encryptFile(file, password) {
//     const salt = crypto.getRandomValues(new Uint8Array(16));
//     const iv = crypto.getRandomValues(new Uint8Array(12));
//     const key = await deriveKey(password, salt);
//     const buffer = await file.arrayBuffer();
//     const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, buffer);
//     return concatBuffers(salt.buffer, iv.buffer, encrypted);
// }

// async function decryptFile(file, password) {
//     const buffer = await file.arrayBuffer();
//     const data = new Uint8Array(buffer);
//     const salt = data.slice(0, 16);
//     const iv = data.slice(16, 28);
//     const ciphertext = data.slice(28);
//     const key = await deriveKey(password, salt);
//     return crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
// }

// // Process
// async function processFiles() {
//     const password = document.getElementById("password").value;
//     const status = document.getElementById("status");
//     const progressBar = document.getElementById("progressBar");

//     if (!filesArray.length || !password) return alert("Add files and enter password");

//     status.innerHTML = "";
//     progressBar.style.width = "0%";

//     for (let i = 0; i < filesArray.length; i++) {
//         const file = filesArray[i];

//         try {
//             let outputBuffer, outputName;

//             if (mode === "encrypt") {
//                 outputBuffer = await encryptFile(file, password);
//                 outputName = file.name + ".enc";
//             } else {
//                 outputBuffer = await decryptFile(file, password);
//                 outputName = file.name.replace(/\.enc$/, "");
//             }

//             // Create a result item like file-item
//             const resultDiv = document.createElement("div");
//             resultDiv.className = "file-item result-item";

//             const nameSpan = document.createElement("span");
//             nameSpan.className = "file-name";
//             nameSpan.textContent = outputName;

//             const downloadBtn = document.createElement("button");
//             downloadBtn.className = "download-btn";
//             downloadBtn.textContent = autoDownload ? "Downloaded ✅" : "Download";
//             downloadBtn.disabled = autoDownload;
//             downloadBtn.onclick = () => downloadFile(outputBuffer, outputName);

//             resultDiv.appendChild(nameSpan);
//             resultDiv.appendChild(downloadBtn);
//             status.appendChild(resultDiv);

//             if (autoDownload) downloadFile(outputBuffer, outputName);

//         } catch {
//             const errorDiv = document.createElement("div");
//             errorDiv.className = "file-item result-item";
//             errorDiv.textContent = file.name + " ❌ Failed";
//             status.appendChild(errorDiv);
//         }

//         progressBar.style.width = `${((i + 1) / filesArray.length) * 100}%`;
//     }
// }

// processBtn.addEventListener("click", processFiles);




let filesArray = [];
let mode = "encrypt";
let autoDownload = true;

// Tabs
const encryptTab = document.getElementById("encryptTab");
const decryptTab = document.getElementById("decryptTab");
const processBtn = document.getElementById("processBtn");
const autoStatus = document.getElementById("autoStatus");

encryptTab.addEventListener("click", () => {
mode = "encrypt";
encryptTab.classList.add("active");
decryptTab.classList.remove("active");
processBtn.textContent = "Encrypt All";
processBtn.classList.add("encrypt-active");
});

decryptTab.addEventListener("click", () => {
mode = "decrypt";
decryptTab.classList.add("active");
encryptTab.classList.remove("active");
processBtn.textContent = "Decrypt All";
processBtn.classList.remove("encrypt-active");
});

// Settings panel
const settingsBtn = document.getElementById("settingsBtn");
const settingsPanel = document.getElementById("settingsPanel");
const closeSettings = document.getElementById("closeSettings");

function toggleSettings() {
settingsPanel.style.display = settingsPanel.style.display === "flex" ? "none" : "flex";
}
settingsBtn.addEventListener("click", toggleSettings);
closeSettings.addEventListener("click", toggleSettings);

// Auto Download toggle
const autoDownloadToggle = document.getElementById("autoDownloadToggle");
autoDownloadToggle.addEventListener("click", () => {
autoDownloadToggle.classList.toggle("active");
autoDownload = autoDownloadToggle.classList.contains("active");
autoStatus.textContent = autoDownload ? "Auto download is on" : "Auto download is off";
});

// Dark Mode toggle
const darkModeToggle = document.getElementById("darkModeToggle");
darkModeToggle.addEventListener("click", () => {
darkModeToggle.classList.toggle("active");
document.body.classList.toggle("dark-mode", darkModeToggle.classList.contains("active"));
});

// File input
const fileInput = document.getElementById("fileInput");
const fileListDiv = document.getElementById("fileList");

document.getElementById("addFileBtn").addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", () => {
const selectedFiles = Array.from(fileInput.files);
selectedFiles.forEach(f => {
if (!filesArray.some(existing => existing.name === f.name && existing.size === f.size)) {
filesArray.push(f);
}
});
updateFileList();
fileInput.value = "";
});

const passwordInput = document.getElementById("password");

// Live password strength check
passwordInput.addEventListener("input", () => {
const val = passwordInput.value;
let strength = "Weak";
let color = "#ef5350"; // red

if (val.length >= 12 && /[A-Z]/.test(val) && /[0-9]/.test(val) && /[^A-Za-z0-9]/.test(val)) {  
    strength = "Strong";  
    color = "#26a69a"; // green  
} else if (val.length >= 8 && ((/[A-Z]/.test(val) && /[0-9]/.test(val)) || (/[A-Z]/.test(val) && /[^A-Za-z0-9]/.test(val)))) {  
    strength = "Medium";  
    color = "#ffa726"; // orange  
}  

passwordInput.setAttribute("data-strength", strength);  
passwordInput.style.color = color; // optional

});

function updateFileList() {
fileListDiv.innerHTML = "";

filesArray.forEach((file, index) => {  
    const div = document.createElement("div");  
    div.className = "file-item";  

    // filename wrapper  
    const nameSpan = document.createElement("span");  
    nameSpan.className = "file-name";  
    nameSpan.textContent = file.name;  

    const removeBtn = document.createElement("button");  
    removeBtn.textContent = "Remove";  
    removeBtn.className = "remove-btn";  
    removeBtn.onclick = () => {  
        filesArray.splice(index, 1);  
        updateFileList();  
    };  

    div.appendChild(nameSpan);  
    div.appendChild(removeBtn);  
    fileListDiv.appendChild(div);  
});

}

// Crypto
async function deriveKey(password, salt) {
const enc = new TextEncoder();
const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
return crypto.subtle.deriveKey(
{ name: "PBKDF2", salt, iterations: 250000, hash: "SHA-256" },
keyMaterial,
{ name: "AES-GCM", length: 256 },
true,
["encrypt", "decrypt"]
);
}

function concatBuffers(...buffers) {
let total = buffers.reduce((s, b) => s + b.byteLength, 0);
let tmp = new Uint8Array(total);
let offset = 0;
buffers.forEach(b => { tmp.set(new Uint8Array(b), offset); offset += b.byteLength; });
return tmp.buffer;
}

function downloadFile(buffer, name) {
const a = document.createElement("a");
a.href = URL.createObjectURL(new Blob([buffer]));
a.download = name;
a.click();
}

async function encryptFile(file, password) {
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const key = await deriveKey(password, salt);
const buffer = await file.arrayBuffer();
const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, buffer);
return concatBuffers(salt.buffer, iv.buffer, encrypted);
}

async function decryptFile(file, password) {
const buffer = await file.arrayBuffer();
const data = new Uint8Array(buffer);
const salt = data.slice(0, 16);
const iv = data.slice(16, 28);
const ciphertext = data.slice(28);
const key = await deriveKey(password, salt);
return crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
}

// Process
async function processFiles() {
const password = document.getElementById("password").value;
const status = document.getElementById("status");
const progressBar = document.getElementById("progressBar");

if (!filesArray.length || !password) return alert("Add files and enter password");  

status.innerHTML = "";  
progressBar.style.width = "0%";  

for (let i = 0; i < filesArray.length; i++) {  
    const file = filesArray[i];  

    try {  
        let outputBuffer, outputName;  

        if (mode === "encrypt") {  
            outputBuffer = await encryptFile(file, password);  
            outputName = file.name + ".enc";  
        } else {  
            outputBuffer = await decryptFile(file, password);  
            outputName = file.name.replace(/\.enc$/, "");  
        }  

        // Create a result item like file-item  
        const resultDiv = document.createElement("div");  
        resultDiv.className = "file-item result-item";  

        const nameSpan = document.createElement("span");  
        nameSpan.className = "file-name";  
        nameSpan.textContent = outputName;  

        const downloadBtn = document.createElement("button");  
        downloadBtn.className = "download-btn";  
        downloadBtn.textContent = autoDownload ? "Downloaded ✅" : "Download";  
        downloadBtn.disabled = autoDownload;  
        downloadBtn.onclick = () => downloadFile(outputBuffer, outputName);  

        resultDiv.appendChild(nameSpan);  
        resultDiv.appendChild(downloadBtn);  
        status.appendChild(resultDiv);  

        if (autoDownload) downloadFile(outputBuffer, outputName);  

    } catch {  
        const errorDiv = document.createElement("div");  
        errorDiv.className = "file-item result-item";  
        errorDiv.textContent = file.name + " ❌ Failed";  
        status.appendChild(errorDiv);  
    }  

    progressBar.style.width = `${((i + 1) / filesArray.length) * 100}%`;  
}

}

processBtn.addEventListener("click", processFiles);

