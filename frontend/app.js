// MONAD-CITY V2 (Fate Engine) Frontend Logic
const API_BASE = "http://localhost:3001/api";
let currentDay = 0;
let isWaitingForDecision = false;
let sseSource = null;

// DOM Elements
const elements = {
    survivalScore: document.getElementById("survivalScore"),
    currentDay: document.getElementById("currentDay"),
    simStatus: document.getElementById("simStatus"),
    btnNextDay: document.getElementById("btnNextDay"),

    // Stats
    budget: document.getElementById("budget"),
    happiness: document.getElementById("happiness"),
    security: document.getElementById("securityLevel"),
    healthLevel: document.getElementById("healthLevel"),
    infraLevel: document.getElementById("infraLevel"),

    // Fate Panel
    fateContent: document.getElementById("fateContent"),

    // Transaction Feed
    txFeed: document.getElementById("txFeed"),
    txBadge: document.getElementById("txBadge"),

    // Modal
    decisionModal: document.getElementById("decisionModal"),
    dilemmaTitle: document.getElementById("dilemmaTitle"),
    dilemmaQuestion: document.getElementById("dilemmaQuestion"),
    dilemmaTextA: document.getElementById("dilemmaTextA"),
    dilemmaCostA: document.getElementById("dilemmaCostA"),
    dilemmaHapA: document.getElementById("dilemmaHapA"),
    dilemmaSecA: document.getElementById("dilemmaSecA"),
    dilemmaHealthA: document.getElementById("dilemmaHealthA"),
    dilemmaInfraA: document.getElementById("dilemmaInfraA"),

    dilemmaTextB: document.getElementById("dilemmaTextB"),
    dilemmaCostB: document.getElementById("dilemmaCostB"),
    dilemmaHapB: document.getElementById("dilemmaHapB"),
    dilemmaSecB: document.getElementById("dilemmaSecB"),
    dilemmaHealthB: document.getElementById("dilemmaHealthB"),
    dilemmaInfraB: document.getElementById("dilemmaInfraB"),
};

// Initialize
async function init() {
    setupMatrixRain();
    await fetchState();
    connectSSE();
}

async function fetchState() {
    try {
        const res = await fetch(`${API_BASE}/status`);
        const data = await res.json();
        if (data.success) {
            updateUIState(data.city);
        }
    } catch (err) {
        console.error("Failed to fetch state:", err);
    }
}

function updateUIState(city) {
    elements.budget.innerText = city.budget;
    elements.happiness.innerText = city.happiness;
    elements.security.innerText = city.securityLevel;
    elements.healthLevel.innerText = city.health || 80;
    elements.infraLevel.innerText = city.infrastructure || 80;

    document.querySelector('.happiness-bar').style.width = `${city.happiness}%`;
    document.querySelector('.security-bar').style.width = `${city.securityLevel}%`;
    document.querySelector('.health-bar').style.width = `${city.health || 80}%`;
    document.querySelector('.infra-bar').style.width = `${city.infrastructure || 80}%`;

    elements.currentDay.innerText = city.currentDay;
    elements.survivalScore.innerText = city.survivalScore;

    // Status colors based on health
    elements.happiness.style.color = city.happiness < 40 ? 'var(--neon-red)' : 'var(--text-primary)';
    elements.security.style.color = city.securityLevel < 40 ? 'var(--neon-red)' : 'var(--text-primary)';
    elements.healthLevel.style.color = (city.health || 80) < 40 ? 'var(--neon-red)' : 'var(--text-primary)';
    elements.infraLevel.style.color = (city.infrastructure || 80) < 40 ? 'var(--neon-red)' : 'var(--text-primary)';
}

// ─── FATE ENGINE LOGIC ──────────────────────────────────────────

async function generateFate() {
    if (isWaitingForDecision) return;

    elements.btnNextDay.disabled = true;
    elements.btnNextDay.innerHTML = '<span class="pulse-dot"></span> PRAYING TO GPT...';
    elements.simStatus.innerHTML = '<span class="sim-dot" style="background:var(--neon-yellow)"></span> GENERATING FATE...';

    // Show loading in Fate panel
    elements.fateContent.innerHTML = `
        <div style="font-family: var(--font-mono); color: var(--neon-yellow); font-size: 20px;">
            <span class="pulse-dot" style="display:inline-block; margin-right:10px;"></span> 
            CONSULTING THE ORACLE (GPT-4)...
        </div>
    `;

    try {
        const res = await fetch(`${API_BASE}/generate-fate`, { method: "POST" });
        const data = await res.json();

        if (data.success) {
            displayFate(data.fate);
            showDecisionModal(data.fate);
        }
    } catch (err) {
        console.error("Fate error:", err);
        elements.btnNextDay.disabled = false;
        elements.btnNextDay.innerHTML = '<span class="btn-icon">⚡</span> NEXT DAY';
    }
}

function displayFate(fate) {
    elements.fateContent.innerHTML = `
        <div class="fate-title">${fate.day_title}</div>
        <div class="fate-cat">[ CLASSIFICATION: ${fate.category} ]</div>
        <div class="fate-desc">${fate.description}</div>
    `;
    elements.simStatus.innerHTML = '<span class="sim-dot" style="background:var(--neon-red)"></span> CRISIS ACTIVE - MAYOR REQUIRED';
}

function showDecisionModal(fate) {
    isWaitingForDecision = true;
    const dilemma = fate.mayor_dilemma;

    elements.dilemmaTitle.innerText = fate.day_title;
    elements.dilemmaQuestion.innerText = dilemma.question;

    // Option A
    const a = dilemma.option_a;
    elements.dilemmaTextA.innerText = a.text;
    elements.dilemmaCostA.innerText = a.cost_amount > 0 ? `-${a.cost_amount} MON` : "FREE";
    elements.dilemmaHapA.innerText = (a.effect_happiness > 0 ? "+" : "") + (a.effect_happiness || 0) + " 😊";
    elements.dilemmaHapA.style.color = a.effect_happiness < 0 ? 'var(--neon-red)' : 'var(--neon-green)';
    elements.dilemmaSecA.innerText = (a.effect_security > 0 ? "+" : "") + (a.effect_security || 0) + " 🛡️";
    elements.dilemmaSecA.style.color = a.effect_security < 0 ? 'var(--neon-red)' : 'var(--neon-green)';
    elements.dilemmaHealthA.innerText = (a.effect_health > 0 ? "+" : "") + (a.effect_health || 0) + " 🏥";
    elements.dilemmaHealthA.style.color = a.effect_health < 0 ? 'var(--neon-red)' : 'var(--neon-cyan)';
    elements.dilemmaInfraA.innerText = (a.effect_infrastructure > 0 ? "+" : "") + (a.effect_infrastructure || 0) + " 🏗️";
    elements.dilemmaInfraA.style.color = a.effect_infrastructure < 0 ? 'var(--neon-red)' : 'var(--neon-purple)';

    // Option B
    const b = dilemma.option_b;
    elements.dilemmaTextB.innerText = b.text;
    elements.dilemmaCostB.innerText = b.cost_amount > 0 ? `-${b.cost_amount} MON` : "FREE";
    elements.dilemmaHapB.innerText = (b.effect_happiness > 0 ? "+" : "") + (b.effect_happiness || 0) + " 😊";
    elements.dilemmaHapB.style.color = b.effect_happiness < 0 ? 'var(--neon-red)' : 'var(--neon-green)';
    elements.dilemmaSecB.innerText = (b.effect_security > 0 ? "+" : "") + (b.effect_security || 0) + " 🛡️";
    elements.dilemmaSecB.style.color = b.effect_security < 0 ? 'var(--neon-red)' : 'var(--neon-green)';
    elements.dilemmaHealthB.innerText = (b.effect_health > 0 ? "+" : "") + (b.effect_health || 0) + " 🏥";
    elements.dilemmaHealthB.style.color = b.effect_health < 0 ? 'var(--neon-red)' : 'var(--neon-cyan)';
    elements.dilemmaInfraB.innerText = (b.effect_infrastructure > 0 ? "+" : "") + (b.effect_infrastructure || 0) + " 🏗️";
    elements.dilemmaInfraB.style.color = b.effect_infrastructure < 0 ? 'var(--neon-red)' : 'var(--neon-purple)';

    elements.decisionModal.style.display = "flex";
}

async function submitDecision(option) {
    elements.decisionModal.style.display = "none";
    elements.simStatus.innerHTML = '<span class="sim-dot" style="background:var(--neon-cyan)"></span> AGENTS REACTING...';

    try {
        await fetch(`${API_BASE}/submit-decision`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ option })
        });

        // Wait for agents to finish reacting before enabling next day
        setTimeout(() => {
            elements.btnNextDay.disabled = false;
            elements.btnNextDay.innerHTML = '<span class="btn-icon">⚡</span> NEXT DAY (GENERATE FATE)';
            elements.simStatus.innerHTML = '<span class="sim-dot" style="background:var(--neon-green)"></span> DAY SURVIVED';
            isWaitingForDecision = false;
        }, 3000);

    } catch (err) {
        console.error("Decision error:", err);
    }
}

// ─── TRANSACTIONS & SSE ────────────────────────────────────────

function addTransaction(tx) {
    // Remove empty state if present
    const emptyElement = elements.txFeed.querySelector('.tx-empty');
    if (emptyElement) emptyElement.remove();

    const txEl = document.createElement("div");
    txEl.className = "tx-item";

    let color = "var(--neon-cyan)";
    if (tx.action === "STRIKE" || tx.action === "ROBBERY" || tx.action === "PROTEST") color = "var(--neon-red)";
    if (tx.action === "PATROL") color = "var(--neon-blue)";

    txEl.innerHTML = `
        <div class="tx-hash">TX: ${tx.hash.substring(0, 14)}...</div>
        <div class="tx-desc" style="color:${color}">${tx.description}</div>
    `;

    elements.txFeed.prepend(txEl);

    // JS Animation for drama
    txEl.animate([
        { opacity: 0, transform: 'translateX(-20px)', backgroundColor: 'rgba(255, 255, 255, 0.1)' },
        { opacity: 1, transform: 'translateX(0)', backgroundColor: 'transparent' }
    ], { duration: 300, easing: 'ease-out' });

    // Keep only last 50
    if (elements.txFeed.children.length > 50) {
        elements.txFeed.lastChild.remove();
    }

    // Pulse agent card
    let roleClass = "";
    if (tx.role === "ENERGY") roleClass = ".agent-energy";
    else if (tx.role === "POLICE") roleClass = ".agent-police";
    else if (tx.role === "HEALTH") roleClass = ".agent-health";
    else if (tx.role === "INDUSTRY") roleClass = ".agent-industry";
    else if (tx.role === "MEDIA") roleClass = ".agent-media";
    else if (tx.role === "CITIZEN") {
        if (tx.agent === "Citizen Alpha") roleClass = "[data-agent='citizen1']";
        else if (tx.agent === "Citizen Beta") roleClass = "[data-agent='citizen2']";
        else roleClass = "[data-agent='citizen3']";
    }

    if (roleClass) {
        const card = document.querySelector(roleClass);
        if (card) {
            card.classList.add("agent-active");
            setTimeout(() => card.classList.remove("agent-active"), 300);
        }
    }
}

function connectSSE() {
    sseSource = new EventSource(`${API_BASE}/events`);

    let txCount = 0;
    setInterval(() => {
        elements.txBadge.innerText = `${txCount} TX/s`;
        txCount = 0;
    }, 1000);

    sseSource.onmessage = (e) => {
        const data = JSON.parse(e.data);

        switch (data.type) {
            case "STATE_UPDATE":
                updateUIState(data.data);
                break;
            case "TRANSACTION":
                txCount++;
                addTransaction(data.data);
                break;
        }
    };
}

// ─── MATRIX EFFECT (Kept from V1) ──────────────────────────────
function setupMatrixRain() {
    const canvas = document.getElementById('matrixCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = '01ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ';
    const charArray = chars.split('');
    const fontSize = 14;
    const columns = canvas.width / fontSize;
    const drops = [];
    for (let x = 0; x < columns; x++) drops[x] = 1;

    function draw() {
        ctx.fillStyle = 'rgba(10, 10, 15, 0.05)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#0f0'; // classic matrix green
        ctx.font = fontSize + 'px monospace';

        for (let i = 0; i < drops.length; i++) {
            const text = charArray[Math.floor(Math.random() * charArray.length)];
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);

            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
            drops[i]++;
        }
    }

    // Dim matrix to not distract from God UI
    canvas.style.opacity = "0.15";
    setInterval(draw, 50);
}

// Start
init();
