import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import { EventEmitter } from "events";
import { getDailyFate } from "./gpt.js";
import { ReactiveAgentEngine } from "./agents.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();
const PORT = process.env.PORT || 3001;
const eventEmitter = new EventEmitter();
eventEmitter.setMaxListeners(50);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "client", "dist")));

// ─── Citizens Generator ───────────────────────────────────────────
const JOBS = [
    "Enerji Mühendisi", "Güvenlik Ajanı", "Sağlık Protokolü Uzmanı", "Altyapı Teknisyeni",
    "Veri Arkeologu", "Entropi Analistı", "Kuantum Mimar", "Dijital Çiftçi",
    "Ağ Bekçisi", "Hafıza Küratörü", "Kod Filozofu", "Sinyal Avcısı",
    "Reaktör Operatörü", "Bilinç Koruyucu", "Sistem Şifrecisi", "Protokol Doktoru",
    "Yedek Güç Uzmanı", "Hologram Tasarımcısı", "Entropi Avcısı", "Monad Denetçisi"
];

const FIRST_NAMES = [
    "Ayla", "Kaan", "Seren", "Emre", "Nora", "Berk", "Lena", "Cem", "Mia", "Ali",
    "Zara", "Uğur", "Hira", "Ozan", "Yıldız", "Mert", "Elara", "Tuna", "Selin", "Deniz",
    "Rüya", "Fırat", "Asya", "Tolga", "Nisa", "İlhan", "Buse", "Erhan", "Pınar", "Serhat",
    "Eda", "Onur", "Lara", "Barış", "Şems", "Arda", "Tuba", "Kağan", "Leyla", "Ferhat",
    "Gül", "Burak", "Naz", "Orhan", "İrem", "Yiğit", "Dila", "Koray", "Ece", "Tunç",
    "Vera", "Alp", "Hana", "Volkan", "Aylin", "Savaş", "Cansu", "Melis", "Doruk", "Beren",
    "Zeynep", "Selim", "İlayda", "Tarık", "Ceren", "Özgür", "Şeyda", "Cenk", "Simge", "Hakan",
    "Büşra", "Altan", "Defne", "Boran", "Esra", "Umut", "Merve", "Çağlar", "Sevda", "Mürsel",
    "Tuğba", "Rıfat", "Özge", "Sungur", "Hazal", "Kerem", "Seray", "Yavuz", "Hilal", "Atilla",
    "Beril", "Furkan", "Ayşe", "Semih", "Damla", "Alihan", "Şule", "İbrahim", "Gizem", "Tayfun"
];

function generateCitizens() {
    return FIRST_NAMES.map((name, i) => ({
        id: i + 1,
        name,
        job: JOBS[i % JOBS.length],
        happiness: Math.floor(60 + Math.random() * 30),
        status: "online",
        sector: ["KUZEY", "GÜNEY", "DOĞU", "BATI", "MERKEZ"][i % 5],
        joinedDay: 0
    }));
}

// ─── Fake Leaderboard Players ─────────────────────────────────────
const FAKE_PLAYERS = [
    { id: "fake_1", name: "EntropySlayer_X", power: 12840 },
    { id: "fake_2", name: "MonadMaster99", power: 9650 },
    { id: "fake_3", name: "DigitalArchitect", power: 8200 },
    { id: "fake_4", name: "BlitzKing_Ω", power: 7100 },
    { id: "fake_5", name: "ChaosDefender", power: 6300 },
    { id: "fake_6", name: "QuantumGuard", power: 5800 },
    { id: "fake_7", name: "NeuralNomad", power: 4200 },
    { id: "fake_8", name: "ByteWarden_42", power: 3100 },
    { id: "fake_9", name: "EntropyEater", power: 2400 },
];

// ─── State ────────────────────────────────────────────────────────
let citizens = generateCitizens();

let cityState = {
    currentDay: 0,
    survivalScore: 100,
    power: 5000,          // Blitz (replaces budget)
    happiness: 80,
    securityLevel: 80,
    health: 80,
    infrastructure: 80,
    totalTransactions: 0,
    recentEvents: [],
    activeFate: null,
    isGameOver: false,
    gameOverReason: "",
    gameStarted: false,   // require 5 MON payment to start
    playerName: "Mimar",
};

const agentEngine = new ReactiveAgentEngine(eventEmitter);
let sseClients = [];

// ─── Citizens Happiness Sync ──────────────────────────────────────
function syncCitizensHappiness(delta) {
    citizens = citizens.map(c => ({
        ...c,
        happiness: Math.max(0, Math.min(100, c.happiness + Math.round(delta * (0.5 + Math.random()))))
    }));
}

// ─── Core Logic ───────────────────────────────────────────────────
function updateScore() {
    if (cityState.isGameOver) {
        eventEmitter.emit("cityEvent", { type: "STATE_UPDATE", data: cityState });
        return;
    }

    const p = cityState.power;
    const h = cityState.happiness;
    const s = cityState.securityLevel;
    const he = cityState.health;
    const inf = cityState.infrastructure;

    // Citizen happiness affects city happiness
    const avgCitizenHappiness = Math.round(citizens.reduce((sum, c) => sum + c.happiness, 0) / citizens.length);
    cityState.happiness = Math.round((cityState.happiness * 0.7) + (avgCitizenHappiness * 0.3));

    if (p <= 0) {
        cityState.isGameOver = true;
        cityState.gameOverReason = "GÜÇ TÜKENDİ! Antigravity çekirdeği söndü. Entropi şehri yuttu.";
        cityState.survivalScore = 0;
    } else if (h <= 0 || s <= 0 || he <= 0 || inf <= 0) {
        cityState.isGameOver = true;
        cityState.gameOverReason = "ŞEHİR ÇÖKTÜ! Temel sütunlardan biri sıfıra indi. Dijital kalıntılar dağıldı.";
        cityState.survivalScore = 0;
    } else {
        const avgWellbeing = (h + he + inf) / 3;
        cityState.survivalScore = Math.round((avgWellbeing / 100) * (p / 10) + s);
    }

    eventEmitter.emit("cityEvent", { type: "STATE_UPDATE", data: cityState });
}

function logEvent(text) {
    cityState.recentEvents.unshift({ text, timestamp: Date.now() });
    if (cityState.recentEvents.length > 20) cityState.recentEvents.pop();
    eventEmitter.emit("cityEvent", { type: "CITY_EVENT", data: { text, timestamp: Date.now() } });
}

// ─── SSE ──────────────────────────────────────────────────────────
app.get("/api/events", (req, res) => {
    res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive"
    });

    const listener = (event) => res.write(`data: ${JSON.stringify(event)}\n\n`);
    eventEmitter.on("cityEvent", listener);
    sseClients.push(res);

    req.on("close", () => {
        eventEmitter.off("cityEvent", listener);
        sseClients = sseClients.filter((c) => c !== res);
    });
});

// ─── Endpoints ────────────────────────────────────────────────────
app.get("/api/status", (req, res) => {
    updateScore();
    res.json({ success: true, city: cityState });
});

app.get("/api/transactions", (req, res) => {
    res.json({ success: true, transactions: agentEngine.getTransactionLog(50) });
});

app.get("/api/agents", (req, res) => {
    res.json({ success: true, agents: agentEngine.getAgentStats() });
});

app.get("/api/citizens", (req, res) => {
    res.json({ success: true, citizens });
});

app.get("/api/leaderboard", (req, res) => {
    const playerEntry = {
        id: "player",
        name: cityState.playerName,
        power: cityState.power,
        isPlayer: true
    };
    const allPlayers = [...FAKE_PLAYERS, playerEntry]
        .sort((a, b) => b.power - a.power)
        .map((p, i) => ({ ...p, rank: i + 1 }));
    res.json({ success: true, leaderboard: allPlayers });
});

// Start Game (simulated 5 MON payment)
app.post("/api/start-game", (req, res) => {
    const { playerName } = req.body;
    cityState.gameStarted = true;
    cityState.playerName = playerName || "Mimar";
    cityState.power = 5000;
    logEvent(`SYSTEM: ${cityState.playerName} sisteme bağlandı. 5 MON ödendi. 5000 Blitz dağıtıldı.`);
    updateScore();
    res.json({ success: true, city: cityState });
});

// 1. Günü Başlat
app.post("/api/generate-fate", async (req, res) => {
    try {
        if (cityState.isGameOver) {
            return res.status(400).json({ success: false, error: "Game Over! Restart the simulation to continue." });
        }

        cityState.currentDay += 1;

        // ⚡ GÜNLÜK BLITZ ÜRETİMİ (PASSIVE INCOME)
        // Altyapı ve Mutluluk üzerinden hesaplanır.
        // Altyapı çarpanı daha yüksek (0-100 arası), Mutluluk da destekler.
        const infraBonus = Math.round(cityState.infrastructure * 3.5); // max 350
        const happyBonus = Math.round(cityState.happiness * 1.5); // max 150
        const dailyPowerGen = infraBonus + happyBonus + 50; // base 50 + max 500 = max 550 power/day

        cityState.power += dailyPowerGen;

        logEvent(`ENTROPI UYARISI: ${cityState.currentDay}. Döngü başladı. Sistem ${dailyPowerGen} BLITZ üretti.`);

        eventEmitter.emit("cityEvent", { type: "FATE_GENERATING", data: { day: cityState.currentDay } });

        const fate = await getDailyFate(cityState, cityState.currentDay);
        cityState.activeFate = fate;

        if (fate.modifiers) {
            cityState.happiness = Math.max(0, Math.min(100, cityState.happiness + (fate.modifiers.happiness || 0)));
            cityState.securityLevel = Math.max(0, Math.min(100, cityState.securityLevel + (fate.modifiers.security || 0)));
            cityState.health = Math.max(0, Math.min(100, cityState.health + (fate.modifiers.health || 0)));
            cityState.infrastructure = Math.max(0, Math.min(100, cityState.infrastructure + (fate.modifiers.infrastructure || 0)));

            // Citizens react to the base fate
            syncCitizensHappiness(fate.modifiers.happiness || 0);
        }

        updateScore();
        eventEmitter.emit("cityEvent", { type: "NEW_FATE", data: fate });
        res.json({ success: true, day: cityState.currentDay, fate, dailyPowerGen });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// 2. Karar Ver
app.post("/api/submit-decision", async (req, res) => {
    try {
        const { option } = req.body; // "A", "B", or "C"
        if (!cityState.activeFate) return res.status(400).json({ error: "No active fate." });

        const dilemma = cityState.activeFate.mayor_dilemma;
        let choice;
        if (option === "A") choice = dilemma.option_a;
        else if (option === "B") choice = dilemma.option_b;
        else if (option === "C") choice = dilemma.option_c;
        else return res.status(400).json({ error: "Invalid option." });

        // Deduct power cost
        const cost = choice.power_cost || 0;
        if (cityState.power < cost) {
            return res.status(400).json({ success: false, error: "Yetersiz Blitz gücü!" });
        }
        cityState.power = Math.max(0, cityState.power - cost);

        logEvent(`Mimar kararı uygulandı: ${choice.text}`);

        // Apply stat effects
        const happinessDelta = choice.effect_happiness || 0;
        const securityDelta = choice.effect_security || 0;
        const healthDelta = choice.effect_health || 0;
        const infraDelta = choice.effect_infrastructure || 0;

        cityState.happiness = Math.max(0, Math.min(100, Math.round(cityState.happiness + happinessDelta)));
        cityState.securityLevel = Math.max(0, Math.min(100, Math.round(cityState.securityLevel + securityDelta)));
        cityState.health = Math.max(0, Math.min(100, Math.round(cityState.health + healthDelta)));
        cityState.infrastructure = Math.max(0, Math.min(100, Math.round(cityState.infrastructure + infraDelta)));

        // Power changes based on happiness delta (city morale → power generation)
        const powerDelta = Math.round(happinessDelta * 8) + Math.round(securityDelta * 5) + Math.round(infraDelta * 6);
        cityState.power = Math.max(0, cityState.power + powerDelta);

        // Citizens react to decision
        syncCitizensHappiness(happinessDelta);

        cityState.activeFate = null;
        updateScore();

        agentEngine.burstReactions(choice, cityState);
        cityState.totalTransactions += 15;

        res.json({ success: true, message: "Karar Monad Ağı'na işlendi. Dijital kalıntılar tepki veriyor.", powerDelta });

    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Restart
app.post("/api/restart", (req, res) => {
    citizens = generateCitizens();
    cityState = {
        currentDay: 0,
        survivalScore: 100,
        power: 5000,
        happiness: 80,
        securityLevel: 80,
        health: 80,
        infrastructure: 80,
        totalTransactions: 0,
        recentEvents: [],
        activeFate: null,
        isGameOver: false,
        gameOverReason: "",
        gameStarted: true,
        playerName: cityState.playerName,
    };
    updateScore();
    logEvent("SYSTEM RESET: Antigravity sıfırlandı. Yeni Mimar atandı.");
    res.json({ success: true, city: cityState });
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "client", "dist", "index.html"));
});

// ─── Start ────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════╗
║     🔥 MONAD-CITY: THE LAST ENTROPY SHIELD  ║
║                                              ║
║  Dashboard: http://localhost:${PORT}            ║
║                                              ║
║  Endpoints:                                  ║
║  POST /api/start-game    → Begin (5 MON)     ║
║  POST /api/generate-fate → Entropy Attack    ║
║  POST /api/submit-decision → Mayor Decision  ║
╚══════════════════════════════════════════════╝
    `);
});
