# MonadCity: The Last Entropy Shield

<br/>
<div align="center">
<img src="https://monad.xyz/favicon.ico" alt="MonadCity" width="100"/>
<h3>"Antigravity is trembling. The Grid is struggling. The Choice is yours."</h3>
</div>
<br/>

**MonadCity** is a real-time, narrative-driven cyberpunk society simulator built on the conceptual framework of the **Monad Network**. It combines AI-driven storytelling (via OpenAI GPT) with an aesthetic, interactive React frontend to simulate the survival of a digital metropolis in the year 2099.

Players take on the role of **The Architect (Mimar)**, managing the city's resources, balancing core societal pillars, and making critical decisions against the relentless cosmic force known as "Büyük Entropi" (The Great Entropy).

---

## 📖 The Lore (Arka Plan Hikayesi)

**Year 2099.** The physical world has collapsed due to a cosmic decay known as **"The Great Entropy"**. To survive, humanity uploaded its collective consciousness into a colossal supercomputer named **Antigravity**. 

In this digital sanctuary, time flows thousands of times faster. 

The only thing protecting the city from being swallowed by chaos is the **Monad Network**, capable of executing tens of thousands of parallel transactions per second. A millisecond of lag means total annihilation. The Entropy (*represented by the Fate Engine / GPT*) constantly attacks the city with natural disasters, digital viruses, citizen revolts, and economic collapses.

You are not just a player; you are **The Architect**. Every decision you sign with your wallet bends this digital reality. Your currency is **BLITZ (Power)**—use it wisely to maintain the network, keep the digital remnants (citizens) sane, and prevent the system from crashing.

---

## 🌟 Key Features

### 1. The Power Economy (Blitz System)
Gone is the standard "budget." You start with 5000 **BLITZ** after paying a 5 MON network connection fee. Every decision you make costs BLITZ. Moreover, you generate passive BLITZ daily based on your **Infrastructure** efficiency and **Citizen Happiness (Milli İrade)**. 
*Watch the Live Action Feed:* You can even earn surprise BLITZ from taxes, licensing fees, and anonymous citizen donations!

### 2. AI-Driven Fate Engine
Every "Day" in the Antigravity simulation triggers an AI-generated event using **GPT-4o-mini**. These events are deeply tied to the dystopian lore. You are presented with 3 distinct strategic choices (Alfa, Beta, Gama). There is no "perfect" choice—every decision has trade-offs affecting your Power, Happiness, Security, Health, and Infrastructure.

### 3. Live 100-Citizen Simulation
The city is populated by 100 uniquely generated "Digital Remnants" (Citizens), complete with names, jobs, and sectors.
* **Mood Sync:** The overall city happiness is directly tied to the individual happiness of these 100 citizens.
* **Interactive Map:** Click on the glowing `VATANDAŞLAR` node on the radar to open the Citizens Panel and inspect the status of your population in real-time.

### 4. Dynamic Action Feed (Canlı İşlemler)
A real-time transaction feed displays simulated interactions between digital agents (e.g., The Sentinel, The Oracle, The Forge) and the citizens. The feed is highly diversified, featuring custom events, tax collections, network upgrades, and spontaneous power generation.

### 5. Infinite Scaling Leaderboard
Compete against AI-generated "Fake Players" (and yourself) on the global rank list based on your current BLITZ power.

---

## 🛠️ Tech Stack

* **Frontend:** React, Vite, Tailwind CSS
* **Backend:** Node.js, Express, JavaScript
* **AI Engine:** OpenAI API (GPT-4o-mini)
* **Real-time:** Server-Sent Events (SSE) for live UI updates to the Action Feed and Radar Map

---

## 🚀 Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/hsankc/MonadCity.git
   cd MonadCity
   ```

2. **Backend Setup (.env):**
   Create a `.env` file in the root directory and add your OpenAI Key:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   PORT=3001
   ```

3. **Install Dependencies:**
   Open two terminals, one for the backend and one for the frontend.
   ```bash
   # Terminal 1 (Backend)
   npm install
   
   # Terminal 2 (Client)
   cd client
   npm install
   ```

4. **Run the Application:**
   ```bash
   # Terminal 1 (Run Backend)
   node backend/server.js
   
   # Terminal 2 (Run Frontend)
   cd client
   npm run build # (Optional: Build client)
   npm run dev   # Runs on http://localhost:5173
   ```
   *Alternatively, access the dashboard directly via the backend server at `http://localhost:3001`.*

---

## 🎮 How to Play
1. Click **"Cüzdan Bağla"** to simulate a Web3 connection.
2. Click **"5 MON ÖDE VE SİMÜLASYONU BAŞLAT"** to initialize the Antigravity engine.
3. Observe your stats. Click **"SONRAKİ KADERE GEÇ"** to prompt the Fate Engine.
4. Read the incoming Entropy wave and make a decision across 3 cards. Pay the BLITZ cost.
5. Survive as long as possible. If any core stat (Happiness, Security, Health, Infra) or Power hits 0, the System Crashes!

---
*Built with ❤️ for the Monad Ecosystem.*
