// ==============================
// 🔥 API CONFIG
// ==============================
const REPORT_API = "http://192.168.1.24:3000/api/alarm-report";
const REPORT_PDF_API = "http://192.168.1.24:3000/api/alarm-report-pdf";


// ==============================
// 🔍 LOAD TABLE DATA
// ==============================
async function loadReport() {

    try {
        setStatus("● Loading data...");

        const res = await fetch(REPORT_API);

        if (!res.ok) throw new Error("API failed");

        const data = await res.json();

        renderTable(data);

        setStatus("✔ Data Loaded");

    } catch (err) {
        console.error("❌ Fetch Error:", err);
        setStatus("❌ Error loading data");
    }
}


// ==============================
// 📄 PREVIEW JASPER REPORT (PDF)
// ==============================
// function previewReport() {

//     setStatus("● Opening report...");

//     // ⚠️ In Unified RT, popup may not work → still fine
//     window.open(REPORT_PDF_API, "_blank");
// }

// function previewReport() {

//     setStatus("● Loading report...");

  
//     document.querySelector(".main-card table").style.display = "none";

//     document.getElementById("pdfContainer").style.display = "block";

//     document.getElementById("pdfFrame").src = REPORT_PDF_API;

//     setStatus("✔ Report Loaded");
// }

// function closeReport() {

  
//     document.getElementById("pdfContainer").style.display = "none";


//     document.querySelector(".main-card table").style.display = "table";

    
//     document.getElementById("pdfFrame").src = "";

//     setStatus("● Back to table view");
// }

let pdfZoom = 1;

// function previewReport() {
//     setStatus("● Loading report...");

//     const overlay = document.getElementById("pdfOverlay");
//     const frame = document.getElementById("pdfFrame");
//     const openTab = document.getElementById("openNewTab");

//     // Load PDF
//     frame.src = REPORT_PDF_API;
//     openTab.href = REPORT_PDF_API;

//     // Show modal
//     overlay.style.display = "flex";

//     setStatus("✔ Report Loaded");
// }
function previewReport() {
    const url = REPORT_PDF_API + "#toolbar=0";

    document.getElementById("pdfFrame").src = url;
    document.getElementById("openNewTab").href = url;

    document.getElementById("pdfOverlay").style.display = "flex";
}

function closeReport() {
    document.getElementById("pdfOverlay").style.display = "none";
    document.getElementById("pdfFrame").src = "";
    setStatus("● Back to table view");
}

function refreshPdf() {
    const frame = document.getElementById("pdfFrame");
    frame.src = REPORT_PDF_API + "?t=" + new Date().getTime();
}

function zoomIn() {
    pdfZoom += 0.1;
    applyZoom();
}

function zoomOut() {
    if (pdfZoom > 0.5) {
        pdfZoom -= 0.1;
        applyZoom();
    }
}

function applyZoom() {
    const frame = document.getElementById("pdfFrame");
    const label = document.getElementById("zoomLabel");

    frame.style.transform = `scale(${pdfZoom})`;
    frame.style.transformOrigin = "top left";
    frame.style.width = `${100 / pdfZoom}%`;
    frame.style.height = `${100 / pdfZoom}%`;

    label.innerText = Math.round(pdfZoom * 100) + "%";
}

// ==============================
// 🧾 RENDER TABLE
// ==============================
function renderTable(data) {

    const tbody = document.querySelector("#reportTable tbody");
    tbody.innerHTML = "";

    if (!data || data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="2">No Data Found</td></tr>`;
        return;
    }

    data.forEach(row => {

        const tr = document.createElement("tr");

        const statusColor =
            row.CARD_STATUS === "Active" ? "green" :
            row.CARD_STATUS === "Inactive" ? "red" : "black";

        tr.innerHTML = `
            <td>${row.CARD_NO}</td>
            <td style="color:${statusColor}; font-weight:bold;">
                ${row.CARD_STATUS}
            </td>
        `;

        tbody.appendChild(tr);
    });
}


// ==============================
// 🔥 STATUS HELPER
// ==============================
function setStatus(msg) {
    document.getElementById("reportStatus").innerText = msg;
}


// ==============================
// 🚀 WINCC UNIFIED START (IMPORTANT)
// ==============================
WebCC.start(
    function (result) {
        if (result) {
            console.log("❌ WebCC start failed");
            return;
        }

        console.log("✅ WebCC started");

        // 🔥 Load data when CWC starts
        loadReport();
    },
    {
        // optional config
        methods: {},
        properties: {},
        events: []
    }
);