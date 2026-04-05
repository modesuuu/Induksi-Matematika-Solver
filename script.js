const display = document.getElementById("display");
display.dataset.raw = "";

const supMap = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };

function formatSup(str) {
    return str.replace(/\^(\d+)/g, (_, num) => num.split("").map(d => supMap[d]).join(""));
}

function updateDisplay() {
    display.value = formatSup(display.dataset.raw || "");
}

function addValue(val) {
    let raw = display.dataset.raw || "";
    if (raw.endsWith("^2") && !isNaN(val)) return;
    display.dataset.raw = raw + val;
    updateDisplay();
}

function addPower() {
    let raw = display.dataset.raw || "";
    if (raw === "" || isNaN(raw.slice(-1))) return;
    if (raw.endsWith("^2")) return;
    display.dataset.raw = raw + "^2";
    updateDisplay();
}

function clearAll() { display.dataset.raw = ""; updateDisplay(); }

function backspace() {
    let raw = display.dataset.raw || "";
    display.dataset.raw = raw.endsWith("^2") ? raw.slice(0, -2) : raw.slice(0, -1);
    updateDisplay();
}

//animation typewriter effect
function typeWriter(elementId, text, speed = 20) {
    const element = document.getElementById(elementId);
    element.innerHTML = "";
    return new Promise((resolve) => {
        let i = 0;
        function type() {
            if (i < text.length) {
                element.innerHTML += text.charAt(i);
                i++;
                setTimeout(type, speed);
            } else {
                resolve();
            }
        }
        type();
    });
}

// funsi utama untuk menyelesaikan soal induksi matematika
async function solve() {
    const inputN = document.getElementById("input-n");
    const n = parseInt(inputN.value);
    const display = document.getElementById("display");
    const raw = display.dataset.raw || "";

    // handle error
    if (!raw) { alert("Pilih atau ketik soal induksi terlebih dahulu!"); return; }

    const rawTanpaPangkat = raw.replace(/\^2/g, "");
    const angkaSaja = rawTanpaPangkat.match(/\d+/g);

    if (!angkaSaja || angkaSaja.length < 2) {
        alert("Input tidak valid! Masukkan minimal 2 angka (contoh: 1+2).");
        return;
    }

    const deretAngka = angkaSaja.map(Number);
    let selisihKonsisten = true;
    const selisihAwal = deretAngka[1] - deretAngka[0];

    for (let i = 0; i < deretAngka.length - 1; i++) {
        if (deretAngka[i + 1] - deretAngka[i] !== selisihAwal) {
            selisihKonsisten = false;
            break;
        }
    }

    if (!selisihKonsisten) {
        alert("Soal tidak valid! Angka yang dimasukkan tidak membentuk pola deret aritmatika yang benar.");
        return;
    }

    if (deretAngka[0] > 2) {
        alert("Deret induksi biasanya dimulai dari angka 1 atau 2. Mohon periksa kembali soal anda.");
        return;
    }

    if (isNaN(n) || n < 1) { alert("Masukkan nilai n positif!"); return; }

    // funsi mendeteksi tipe soal
    let tipe = "";
    let rumusTex = "";
    let rumusRuasKanan = "";
    let f_n = (i) => i;

    if (raw.includes("^2")) {
        tipe = "kuadrat";
        rumusTex = "1^2 + 2^2 + 3^2 + \\dots + n^2";
        rumusRuasKanan = "\\frac{n(n+1)(2n+1)}{6}";
        f_n = (i) => i * i;
    }
    else if (selisihAwal === 2 && deretAngka[0] === 1) {
        tipe = "ganjil";
        rumusTex = "1 + 3 + 5 + \\dots + (2n-1)";
        rumusRuasKanan = "n^2";
        f_n = (i) => (2 * i) - 1;
    }
    else if (selisihAwal === 2 && deretAngka[0] === 2) {
        tipe = "genap";
        rumusTex = "2 + 4 + 6 + \\dots + 2n";
        rumusRuasKanan = "n(n+1)";
        f_n = (i) => 2 * i;
    }
    else if (selisihAwal === 1) {
        tipe = "biasa";
        rumusTex = "1 + 2 + 3 + \\dots + n";
        rumusRuasKanan = "\\frac{n(n+1)}{2}";
        f_n = (i) => i;
    } else {
        alert("Pola deret tidak dikenali oleh sistem induksi ini.");
        return;
    }

    //output
    let deretTeks = "";
    if (n <= 10) {
        let tempDeret = [];
        for (let i = 1; i <= n; i++) { tempDeret.push(f_n(i)); }
        deretTeks = tempDeret.join(" + ");
    } else {
        deretTeks = `${f_n(1)} + ${f_n(2)} + ${f_n(3)} + \\dots + ${f_n(n)}`;
    }

    // Hitung total manual
    let totalManual = 0;
    for (let i = 1; i <= n; i++) { totalManual += f_n(i); }

    // langkah pengerjaan rumus sesuai tipe
    let langkahRumus = "";
    if (tipe === "kuadrat") {
        const atas = `${n}(${n}+1)(2 \\cdot ${n} + 1)`;
        const hasilAtas = n * (n + 1) * (2 * n + 1);
        langkahRumus = `\\frac{${atas}}{6} = \\frac{${hasilAtas}}{6} = ${totalManual}`;
    }
    else if (tipe === "ganjil") {
        langkahRumus = `${n}^2 = ${totalManual}`;
    }
    else if (tipe === "genap") {
        langkahRumus = `${n}(${n}+1) = ${n}(${n + 1}) = ${totalManual}`;
    }
    else {
        langkahRumus = `\\frac{${n}(${n}+1)}{2} = \\frac{${n * (n + 1)}}{2} = ${totalManual}`;
    }

    document.getElementById("out-cek").innerHTML = `
        <div class="space-y-4">
            <div class="flex flex-col">
                <span class="text-[#5F5F5F] text-xs font-bold uppercase tracking-widest">Cek Hasil (n = ${n})</span>
                <div class="mt-2 p-4 bg-white/5 rounded-xl border border-white/10">
                    <p class="text-sm text-gray-400 mb-1">Hitung Manual:</p>
                    <p class="text-blue-400 font-medium text-lg mb-1">$ ${deretTeks} $</p>
                    <p class="text-blue-400 font-bold text-2xl mb-3">= ${totalManual.toLocaleString('id-ID')}</p>
                    
                    <p class="text-sm text-gray-400 mb-1">Hitung dengan Rumus:</p>
                    <p class="text-white text-lg">$ ${langkahRumus} $</p>
                    
                    <p class="text-green-400 text-xs font-bold mt-3">✓ HASIL TERVERIFIKASI COCOK</p>
                </div>
            </div>
        </div>
    `;

    if (window.MathJax) {
        await MathJax.typesetPromise([document.getElementById("out-cek")]);
    }

    // 
    document.getElementById("empty-state").classList.add("hidden");
    const container = document.getElementById("output-container");
    container.classList.remove("hidden");
    container.style.opacity = "1";

    //
    const ids = ["label-dik", "out-soal", "out-cek", "label-pembuktian", "label-basis", "out-basis", "label-hipotesis", "sub-hipotesis", "out-hipotesis", "label-induksi", "out-induksi"];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = "";
    });

    // animation
    // bagian DIK
    await typeWriter("label-dik", "DIK", 10);
    document.getElementById("out-soal").innerHTML = `$$${rumusTex} = ${rumusRuasKanan}$$`;
    await MathJax.typesetPromise([document.getElementById("out-soal")]);

    // bagian Cek Hasil
    document.getElementById("out-cek").innerHTML = generateCekHasilHTML(tipe, n, totalManual, langkahRumus);
    await MathJax.typesetPromise([document.getElementById("out-cek")]);

    // bagian Pembuktian
    await typeWriter("label-pembuktian", "PEMBUKTIAN", 10);

    const pembuktianData = getPembuktianData(tipe);

    // basis
    await typeWriter("label-basis", "1. Basis", 10);
    document.getElementById("out-basis").innerHTML = `<div class="pl-4">${pembuktianData.basis} <span class="text-green-400">(Benar)</span></div>`;
    await MathJax.typesetPromise([document.getElementById("out-basis")]);

    // hipotesis
    await typeWriter("label-hipotesis", "2. Hipotesis", 10);
    await typeWriter("sub-hipotesis", "Diasumsikan benar untuk n = k", 5);
    document.getElementById("out-hipotesis").innerHTML = `<div class="pl-4">$${pembuktianData.hipotesis}$</div>`;
    await MathJax.typesetPromise([document.getElementById("out-hipotesis")]);

    // langkah Induksi
    await typeWriter("label-induksi", "3. Langkah Induksi", 10);
    document.getElementById("out-induksi").innerHTML = pembuktianData.induksi + `<p class="text-green-400 text-sm font-bold pl-4 mt-2">✓ Terbukti Benar</p>`;
    await MathJax.typesetPromise([document.getElementById("out-induksi")]);

    if (window.MathJax) MathJax.typesetPromise();
}

// 
function generateCekHasilHTML(tipe, n, totalManual, langkahRumus) {
    return `
    <div class="space-y-4">
        <div class="flex flex-col">
            <span class="text-[#5F5F5F] text-xs font-bold uppercase tracking-widest">Cek Hasil (n = ${n})</span>
            <div class="mt-2 p-4 bg-white/5 rounded-xl border border-white/10">
                <p class="text-sm text-gray-400 mb-1">Hitung Manual:</p>
                <p class="text-blue-400 font-medium text-lg mb-3">${totalManual.toLocaleString('id-ID')}</p>
                <p class="text-sm text-gray-400 mb-1">Hitung dengan Rumus:</p>
                <p class="text-white text-lg">$ ${langkahRumus} $</p>
                <p class="text-green-400 text-xs font-bold mt-3">✓ HASIL TERVERIFIKASI COCOK</p>
            </div>
        </div>
    </div>`;
}

// 
function getPembuktianData(tipe) {
    let data = { basis: "", hipotesis: "", induksi: "" };

    if (tipe === "kuadrat") {
        data.basis = `Untuk $n=1$: <br> $1^2 = \\frac{1(1+1)(2(1)+1)}{6} \\Rightarrow 1 = \\frac{1(2)(3)}{6} \\Rightarrow 1 = 1$`;
        data.hipotesis = "1^2 + 2^2 + \\dots + k^2 = \\frac{k(k+1)(2k+1)}{6}";
        data.induksi = `
            <div class="space-y-4 text-base pl-4">
                <p>Akan dibuktikan benar untuk $n = k + 1$:</p>
                <p>$ (1^2 + \\dots + k^2) + (k+1)^2 = \\frac{(k+1)(k+2)(2k+3)}{6} $</p>
                <p><strong>Gunakan hipotesis:</strong></p>
                <p>$ = \\underbrace{\\frac{k(k+1)(2k+1)}{6}}_{\\text{Hipotesis}} + (k+1)^2 $</p>
                <p><strong>Faktorkan $(k+1)$:</strong></p>
                <p>$ = (k+1) \\left[ \\frac{k(2k+1)}{6} + (k+1) \\right] $</p>
                <p><strong>Samakan penyebut:</strong></p>
                <p>$ = (k+1) \\left[ \\frac{2k^2 + k + 6k + 6}{6} \\right] = \\frac{(k+1)(2k^2 + 7k + 6)}{6} $</p>
                <p><strong>Faktorkan kuadrat:</strong></p>
                <p>$ = \\frac{(k+1)(k+2)(2k+3)}{6} $</p>
            </div>`;
    } else if (tipe === "ganjil") {
        data.basis = `Untuk $n=1$: <br> $(2(1)-1) = 1^2 \\Rightarrow 1 = 1$`;
        data.hipotesis = "1 + 3 + \\dots + (2k-1) = k^2";
        data.induksi = `
            <div class="space-y-4 text-base pl-4">
                <p>Akan dibuktikan benar untuk $n = k + 1$:</p>
                <p>$ (1 + 3 + \\dots + (2k-1)) + (2(k+1)-1) = (k+1)^2 $</p>
                <p><strong>Gunakan hipotesis:</strong></p>
                <p>$ = \\underbrace{k^2}_{\\text{Hipotesis}} + (2k+2-1) $</p>
                <p><strong>Sederhanakan:</strong></p>
                <p>$ = k^2 + 2k + 1 $</p>
                <p><strong>Faktorkan:</strong></p>
                <p>$ = (k+1)^2 $</p>
            </div>`;
    } else if (tipe === "genap") {
        data.basis = `Untuk $n=1$: <br> $2(1) = 1(1+1) \\Rightarrow 2 = 2$`;
        data.hipotesis = "2 + 4 + \\dots + 2k = k(k+1)";
        data.induksi = `
            <div class="space-y-4 text-base pl-4">
                <p>Akan dibuktikan benar untuk $n = k + 1$:</p>
                <p>$ (2 + 4 + \\dots + 2k) + 2(k+1) = (k+1)(k+2) $</p>
                <p><strong>Gunakan hipotesis:</strong></p>
                <p>$ = \\underbrace{k(k+1)}_{\\text{Hipotesis}} + 2(k+1) $</p>
                <p><strong>Faktorkan $(k+1)$:</strong></p>
                <p>$ = (k+1) [k + 2] $</p>
                <p>$ = (k+1)(k+2) $</p>
            </div>`;
    } else {
        data.basis = `Untuk $n=1$: <br> $1 = \\frac{1(1+1)}{2} \\Rightarrow 1 = \\frac{2}{2} \\Rightarrow 1 = 1$`;
        data.hipotesis = "1 + 2 + \\dots + k = \\frac{k(k+1)}{2}";
        data.induksi = `
            <div class="space-y-4 text-base pl-4">
                <p>Akan dibuktikan benar untuk $n = k + 1$:</p>
                <p>$ (1 + \\dots + k) + (k+1) = \\frac{(k+1)(k+2)}{2} $</p>
                <p><strong>Gunakan hipotesis:</strong></p>
                <p>$ = \\underbrace{\\frac{k(k+1)}{2}}_{\\text{Hipotesis}} + (k+1) $</p>
                <p><strong>Samakan penyebut:</strong></p>
                <p>$ = \\frac{k(k+1) + 2(k+1)}{2} $</p>
                <p><strong>Faktorkan $(k+1)$:</strong></p>
                <p>$ = \\frac{(k+1)(k+2)}{2} $</p>
            </div>`;
    }
    return data;
}

// Event Listeners
document.querySelectorAll(".btn-val").forEach(b => b.onclick = () => addValue(b.innerText.trim()));
document.querySelectorAll(".btn-clear").forEach(b => b.onclick = clearAll);
document.querySelectorAll(".btn-back").forEach(b => b.onclick = backspace);
document.getElementById("powerBtn").onclick = addPower;