// const API_UPLOAD = "https://7yq2wfdtml.execute-api.ap-south-1.amazonaws.com/prod/upload";

// const API_INFO = "https://7yq2wfdtml.execute-api.ap-south-1.amazonaws.com/prod/image";

// const chooseBtn = document.getElementById("chooseBtn");
// const uploadBtn = document.getElementById("uploadBtn");
// const fileInput = document.getElementById("fileInput");

// const fileName = document.getElementById("fileName");

// const progress = document.getElementById("progressBar");

// const status = document.getElementById("status");

// const originalPreview = document.getElementById("originalPreview");
// const compressedPreview = document.getElementById("compressedPreview");

// const originalSize = document.getElementById("originalSize");
// const compressedSize = document.getElementById("compressedSize");

// const reduction = document.getElementById("reduction");

// const downloadBtn = document.getElementById("downloadBtn");

// let uploadedImageKey = "";

// chooseBtn.onclick = () => {

//     fileInput.click();

// };

// fileInput.onchange = () => {

//     const file = fileInput.files[0];

//     if (!file) return;

//     fileName.innerHTML = file.name;

//     originalPreview.src = URL.createObjectURL(file);

//     originalSize.innerHTML = formatSize(file.size);

// };

// uploadBtn.onclick = async () => {

//     if (fileInput.files.length === 0) {

//         alert("Select an image");

//         return;

//     }

//     const file = fileInput.files[0];

//     progress.style.width = "10%";

//     status.innerHTML = "Generating Upload URL...";

//     const response = await fetch(API_UPLOAD, {

//         method: "POST",

//         headers: {

//             "Content-Type": "application/json"

//         },

//         body: JSON.stringify({

//             filename: file.name,

//             contentType: file.type

//         })

//     });

//     const data = await response.json();

//     uploadedImageKey = data.imageKey;

//     progress.style.width = "35%";

//     status.innerHTML = "Uploading Image...";

//     await fetch(data.uploadURL, {

//         method: "PUT",

//         headers: {

//             "Content-Type": file.type

//         },

//         body: file

//     });

//     progress.style.width = "55%";

//     status.innerHTML = "Waiting for Lambda Compression...";

//     checkCompression();

// };

// async function checkCompression() {

//     const timer = setInterval(async () => {

//         const response = await fetch(

//             API_INFO +

//             "?key=" +

//             encodeURIComponent(uploadedImageKey)

//         );

//         const data = await response.json();

//         originalPreview.src = data.originalImage;

//         originalSize.innerHTML = formatSize(data.originalSize);

//         if (data.compressionFinished) {

//             clearInterval(timer);

//             progress.style.width = "100%";

//             status.innerHTML = "Compression Successful";

//             compressedPreview.src = data.compressedImage;

//             compressedSize.innerHTML = formatSize(data.compressedSize);

//             const percent = (

//                 (1 -

//                     data.compressedSize /

//                     data.originalSize) *

//                 100

//             ).toFixed(2);

//             reduction.innerHTML = percent + "%";

//             downloadBtn.href = data.compressedImage;

//             downloadBtn.download = "compressed.jpg";

//         }

//     }, 2000);

// }

// function formatSize(bytes) {

//     if (bytes > 1024 * 1024)

//         return (

//             bytes /

//             (1024 * 1024)

//         ).toFixed(2) + " MB";

//     return (

//         bytes /

//         1024

//     ).toFixed(2) + " KB";

// }

const API_UPLOAD = "https://7yq2wfdtml.execute-api.ap-south-1.amazonaws.com/prod/upload";
const API_INFO = "https://7yq2wfdtml.execute-api.ap-south-1.amazonaws.com/prod/image";

const chooseBtn = document.getElementById("chooseBtn");
const uploadBtn = document.getElementById("uploadBtn");
const fileInput = document.getElementById("fileInput");
const dropArea = document.getElementById("drop-area");

const fileName = document.getElementById("fileName");
const fileTag = document.getElementById("fileTag");
const statusTag = document.getElementById("statusTag");
const reductionTag = document.getElementById("reductionTag");

const progress = document.getElementById("progressBar");
const progressPercent = document.getElementById("progressPercent");
const status = document.getElementById("status");
const terminal = document.getElementById("terminal");

const originalPreview = document.getElementById("originalPreview");
const compressedPreview = document.getElementById("compressedPreview");

const originalSize = document.getElementById("originalSize");
const compressedSize = document.getElementById("compressedSize");
const reduction = document.getElementById("reduction");

const downloadBtn = document.getElementById("downloadBtn");

const pipelineFill = document.getElementById("pipelineFill");
const nodes = document.querySelectorAll(".node");

const compareAfter = document.getElementById("compareAfter");
const compareHandle = document.getElementById("compareHandle");

let uploadedImageKey = "";

/* ---------- File selection ---------- */

chooseBtn.onclick = () => fileInput.click();
dropArea.onclick = () => fileInput.click();
dropArea.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fileInput.click();
  }
});

["dragenter", "dragover"].forEach(evt =>
  dropArea.addEventListener(evt, (e) => {
    e.preventDefault();
    dropArea.classList.add("dragover");
  })
);

["dragleave", "drop"].forEach(evt =>
  dropArea.addEventListener(evt, (e) => {
    e.preventDefault();
    dropArea.classList.remove("dragover");
  })
);

dropArea.addEventListener("drop", (e) => {
  const file = e.dataTransfer.files[0];
  if (!file) return;
  fileInput.files = e.dataTransfer.files;
  handleFileSelected(file);
});

fileInput.onchange = () => {
  const file = fileInput.files[0];
  if (!file) return;
  handleFileSelected(file);
};

function handleFileSelected(file) {
  fileName.innerHTML = file.name;
  fileTag.innerHTML = file.name.length > 22 ? file.name.slice(0, 19) + "…" : file.name;
  originalPreview.src = URL.createObjectURL(file);
  originalSize.innerHTML = formatSize(file.size);
  logLine(`selected ${file.name} (${formatSize(file.size)})`);
}

/* ---------- Upload ---------- */

uploadBtn.onclick = async () => {
  if (fileInput.files.length === 0) {
    logLine("no file selected", true);
    return;
  }

  const file = fileInput.files[0];
  uploadBtn.disabled = true;
  clearTerminal();
  setPipelineStage(0);

  setProgress(10);
  status.innerHTML = "Generating upload URL…";
  statusTag.innerHTML = "requesting";
  logLine("requesting signed upload URL…");

  try {
    const response = await fetch(API_UPLOAD, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename: file.name, contentType: file.type })
    });

    const data = await response.json();
    uploadedImageKey = data.imageKey;

    setProgress(35);
    setPipelineStage(1);
    status.innerHTML = "Uploading image…";
    statusTag.innerHTML = "uploading";
    logLine("uploading to S3 bucket…");

    await fetch(data.uploadURL, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file
    });

    logLine("upload complete", true);
    setProgress(55);
    setPipelineStage(2);
    status.innerHTML = "Waiting for Lambda compression…";
    statusTag.innerHTML = "compressing";
    logLine("Lambda function invoked, compressing…");

    checkCompression();
  } catch (err) {
    logLine("something went wrong — check your connection and try again", true);
    status.innerHTML = "Upload failed";
    statusTag.innerHTML = "error";
    uploadBtn.disabled = false;
  }
};

async function checkCompression() {
  const timer = setInterval(async () => {
    try {
      const response = await fetch(
        API_INFO + "?key=" + encodeURIComponent(uploadedImageKey)
      );
      const data = await response.json();

      originalPreview.src = data.originalImage;
      originalSize.innerHTML = formatSize(data.originalSize);

      if (data.compressionFinished) {
        clearInterval(timer);

        setProgress(100);
        setPipelineStage(3);
        status.innerHTML = "Compression successful";
        statusTag.innerHTML = "done";
        logLine("compression finished", true);

        compressedPreview.src = data.compressedImage;
        compressedSize.innerHTML = formatSize(data.compressedSize);

        const percent = ((1 - data.compressedSize / data.originalSize) * 100).toFixed(2);
        reduction.innerHTML = percent + "%";
        reductionTag.innerHTML = percent + "% smaller";
        logLine(`file size reduced by ${percent}%`, true);

        downloadBtn.href = data.compressedImage;
        downloadBtn.download = "compressed.jpg";

        resetCompareSlider();
        uploadBtn.disabled = false;
      }
    } catch (err) {
      clearInterval(timer);
      logLine("lost connection while checking status", true);
      status.innerHTML = "Something went wrong";
      statusTag.innerHTML = "error";
      uploadBtn.disabled = false;
    }
  }, 2000);
}

/* ---------- Pipeline diagram ---------- */

function setPipelineStage(index) {
  nodes.forEach((node, i) => {
    node.classList.remove("active", "done");
    if (i < index) node.classList.add("done");
    if (i === index) node.classList.add("active");
  });

  const positions = [80, 267, 453, 640];
  pipelineFill.setAttribute("x2", positions[index]);

  if (index === 3) {
    setTimeout(() => {
      nodes.forEach(n => { n.classList.remove("active"); n.classList.add("done"); });
    }, 500);
  }
}

/* ---------- Terminal log ---------- */

function clearTerminal() {
  terminal.innerHTML = "";
}

function logLine(text, done = false) {
  const placeholder = terminal.querySelector(".term-placeholder");
  if (placeholder) placeholder.remove();

  const line = document.createElement("p");
  line.className = "term-line" + (done ? " term-done" : "");
  line.innerHTML = `<span class="term-caret">$</span> ${text}`;
  terminal.appendChild(line);
  terminal.scrollTop = terminal.scrollHeight;
}

/* ---------- Progress bar ---------- */

function setProgress(pct) {
  progress.style.width = pct + "%";
  progressPercent.innerHTML = pct + "%";
}

/* ---------- Compare slider ---------- */

function resetCompareSlider() {
  compareAfter.style.clipPath = "inset(0 0 0 50%)";
  compareHandle.style.left = "50%";
}

let dragging = false;

compareHandle.addEventListener("mousedown", () => dragging = true);
compareHandle.addEventListener("touchstart", () => dragging = true, { passive: true });

window.addEventListener("mouseup", () => dragging = false);
window.addEventListener("touchend", () => dragging = false);

window.addEventListener("mousemove", (e) => moveSlider(e.clientX));
window.addEventListener("touchmove", (e) => {
  if (dragging && e.touches[0]) moveSlider(e.touches[0].clientX);
});

function moveSlider(clientX) {
  if (!dragging) return;
  const compare = document.getElementById("compare");
  const rect = compare.getBoundingClientRect();
  let pct = ((clientX - rect.left) / rect.width) * 100;
  pct = Math.max(0, Math.min(100, pct));
  compareAfter.style.clipPath = `inset(0 0 0 ${pct}%)`;
  compareHandle.style.left = pct + "%";
}

/* ---------- Utility ---------- */

function formatSize(bytes) {
  if (bytes > 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  return (bytes / 1024).toFixed(2) + " KB";
}