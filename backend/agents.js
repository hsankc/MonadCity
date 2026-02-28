export class ReactiveAgentEngine {
    constructor(emitter) {
        this.eventEmitter = emitter;
        this.agents = [
            { address: "0xA001...Mayor", name: "The Mayor", roleName: "MAYOR" },
            { address: "0xA002...Grid", name: "The Grid", roleName: "ENERGY" },
            { address: "0xA003...Sentinel", name: "The Sentinel", roleName: "POLICE" },
            { address: "0xA006...Clinic", name: "The Clinic", roleName: "HEALTH" },
            { address: "0xA007...Forge", name: "The Forge", roleName: "INDUSTRY" },
            { address: "0xA008...Oracle", name: "The Oracle", roleName: "MEDIA" },
            { address: "0xA004...Alpha", name: "Citizen Alpha", roleName: "CITIZEN" },
            { address: "0xA005...Beta", name: "Citizen Beta", roleName: "CITIZEN" },
            { address: "0xA009...Gamma", name: "Citizen Gamma", roleName: "CITIZEN" }
        ];
        this.running = false;
        this.intervals = [];
        this.transactionLog = [];
        this.txCounter = 0;
    }

    async burstReactions(decisionData, cityState) {
        // Generate 5-10 sequential transactions for Visual City
        const burstCount = Math.floor(Math.random() * 6) + 5;

        // Space out bursts to allow React UI to animate lines
        for (let i = 0; i < burstCount; i++) {
            setTimeout(() => {
                this.generateReactionTx(decisionData, cityState);
            }, i * 1500 + 1000); // Trigger every 1.5s, starting after 1s
        }
    }

    generateReactionTx(decisionData, cityState) {
        const rand = Math.random();

        // 10% Chance for Power Discovery (Passive Income through Action Feed)
        if (rand < 0.1) {
            const foundPower = Math.floor(Math.random() * 20) + 5;
            cityState.power += foundPower;
            return this.logTx(this.createTx("The Grid", "0xA002...Grid", "ENERGY", "HARVEST",
                `⚡ Ağ, kalıcı entropi dalgalarından ${foundPower} BLITZ sentezledi.`, { amount: foundPower }));
        }

        if (rand < 0.15) {
            const foundPower = Math.floor(Math.random() * 10) + 5;
            cityState.power += foundPower;
            return this.logTx(this.createTx("The Oracle", "0xA008...Oracle", "MEDIA", "DONATION",
                `💰 Dijital kalıntılar çekirdeği desteklemek için ${foundPower} BLITZ bağışladı.`, { amount: foundPower }));
        }

        // 25% Chance for Player-Centric Trade/Tax Event
        if (rand < 0.25) {
            const taxes = Math.floor(Math.random() * 30) + 10;
            cityState.power += taxes;
            return this.logTx(this.createTx("The Mayor", "0xA001...Mayor", "MAYOR", "TAX",
                `⚖️ Mimar, veri transferlerinden ${taxes} BLITZ komisyon kesti.`, { amount: taxes }));
        }

        // Specific Stat Reactions
        if (cityState.securityLevel < 40 && rand < 0.35) {
            return this.logTx(this.createTx("The Sentinel", "0xA003...Sentinel", "POLICE", "STRIKE",
                `⚠️ Güvenlik zafiyeti: Sentinel birimleri veri isyanını bastırmakta zorlanıyor!`, {}));
        } else if (cityState.happiness < 40 && rand < 0.35) {
            return this.logTx(this.createTx("Vatandaş İsyancısı", "0xA005...Rebel", "CITIZEN", "PROTEST",
                `✊ Sektör ${Math.floor(Math.random() * 5) + 1}'de Mimar'a karşı grev başlatıldı!`, {}));
        } else if (cityState.health < 50 && rand < 0.55) {
            return this.logTx(this.createTx("The Clinic", "0xA006...Clinic", "HEALTH", "EMERGENCY",
                `🏥 Sağlık protokolleri çöküyor! Karantina bölgeleri genişletildi.`, {}));
        } else if (cityState.infrastructure < 50 && rand < 0.70) {
            return this.logTx(this.createTx("The Forge", "0xA007...Forge", "INDUSTRY", "HALT",
                `🏭 Üretim bandı durdu. Bant genişliği yetersiz!`, {}));
        }

        // Normal or positive reactions (High variety to prevent repetition)
        const sectors = ["KUZEY", "GÜNEY", "DOĞU", "BATI", "MERKEZ", "SIFIR Katmanı"];
        const randSector = sectors[Math.floor(Math.random() * sectors.length)];
        const amount = (Math.random() * 0.5 + 0.01).toFixed(3);
        const cureCount = Math.floor(Math.random() * 50) + 10;
        const uptime = (99 + Math.random()).toFixed(4);
        const mayorAmount = Math.floor(Math.random() * 40) + 10;
        const citizenNames = ["Vatandaş Alfa", "Vatandaş Beta", "Vatandaş Gama", "Anonim Düğüm"];
        const randCitizen = citizenNames[Math.floor(Math.random() * citizenNames.length)];

        const actions = [
            () => this.logTx(this.createTx("The Oracle", "0xA008...Oracle", "MEDIA", "BROADCAST",
                `📡 Mimarın yeni protokolleri ağ genelinde yayınlanıyor.`, {})),
            () => {
                cityState.power += mayorAmount;
                return this.logTx(this.createTx("The Mayor", "0xA001...Mayor", "MAYOR", "TRADE",
                    `🤝 Mimar ${randCitizen}'a özel imtiyaz sattı. +${mayorAmount} BLITZ`, { amount: mayorAmount }));
            },
            () => {
                cityState.power += Math.floor(mayorAmount / 2);
                return this.logTx(this.createTx("The Grid", "0xA002...Grid", "MAYOR", "FEE",
                    `🔋 Mimar enerji şebekesinden ekstra vergi topladı: +${Math.floor(mayorAmount / 2)} BLITZ`, { amount: Math.floor(mayorAmount / 2) }));
            },
            () => this.logTx(this.createTx("The Clinic", "0xA006...Clinic", "HEALTH", "HEAL",
                `🧬 The Clinic son blokta ${cureCount} bozuk veriyi başarıyla onardı.`, {})),
            () => this.logTx(this.createTx("The Forge", "0xA007...Forge", "INDUSTRY", "PRODUCE",
                `⚙️ Sektör ${randSector} için yeni sentetik bellek blokları üretildi.`, {})),
            () => this.logTx(this.createTx("The Grid", "0xA002...Grid", "ENERGY", "ADJUST",
                `⚡ Güç akışı ${randSector} bölgesine optimize ediliyor. Verimlilik: %${uptime}`, {})),
            () => this.logTx(this.createTx("The Sentinel", "0xA003...Sentinel", "POLICE", "PATROL",
                `🛡️ Sentinel birimleri ${randSector} sektöründe devriyeyi tamamladı. Tehdit yok.`, {})),
            () => {
                cityState.power += mayorAmount;
                return this.logTx(this.createTx(randCitizen, "0xA00X...Node", "CITIZEN", "LICENSE",
                    `📜 ${randCitizen}, Mimar'dan iş lisansı satın aldı: +${mayorAmount} BLITZ.`, { amount: mayorAmount }));
            },
            () => this.logTx(this.createTx("The Forge", "0xA007...Forge", "INDUSTRY", "UPGRADE",
                `🏭 Endüstriyel proxy donanımları güncelleniyor.`, {})),
            () => this.logTx(this.createTx("The Oracle", "0xA008...Oracle", "MEDIA", "LOG",
                `📡 Günlük entropi sapmaları ana arşive yedeklendi.`, {})),
            () => this.logTx(this.createTx("Ağ Yönlendiricisi", "0xA010...Router", "ENERGY", "SYNC",
                `⚡ Veri eşitlemesi tamamlandı. Gecikme: ${Math.floor(Math.random() * 10) + 1}ms`, {}))
        ];

        actions[Math.floor(Math.random() * actions.length)]();
    }

    createTx(agent, addr, role, action, desc, data) {
        this.txCounter++;
        return {
            id: `tx_${Date.now()}_${this.txCounter}`,
            hash: "0x" + [...Array(64)].map(() => Math.floor(Math.random() * 16).toString(16)).join(""),
            agent, agentAddress: addr, role, action,
            data, description: desc,
            timestamp: Date.now(),
            blockNumber: 5000000 + this.txCounter,
            gasUsed: Math.floor(Math.random() * 50000) + 21000,
            status: "confirmed",
        };
    }

    logTx(tx) {
        this.transactionLog.unshift(tx);
        if (this.transactionLog.length > 200) this.transactionLog.pop();
        this.eventEmitter.emit("cityEvent", { type: "TRANSACTION", data: tx });
    }

    getTransactionLog(limit = 50) { return this.transactionLog.slice(0, limit); }
    getAgentStats() {
        return this.agents.map(a => {
            const txs = this.transactionLog.filter(tx => tx.agent === a.name || tx.agent === `${a.name} (GPT)`);
            return { ...a, transactionCount: txs.length, lastAction: txs[0] || null };
        });
    }
}
