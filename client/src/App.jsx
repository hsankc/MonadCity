import React, { useState, useEffect } from 'react';
import StatsPanel from './components/StatsPanel';
import ActionFeed from './components/ActionFeed';
import CircularCityMap from './components/CircularCityMap';
import FateModal from './components/FateModal';
import CitizensPanel from './components/CitizensPanel';
import Leaderboard from './components/Leaderboard';

const API_BASE = "http://172.20.10.6:3001/api";

function App() {
  const [cityState, setCityState] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [activeAgents, setActiveAgents] = useState([]);
  const [fateActive, setFateActive] = useState(false);
  const [simStatus, setSimStatus] = useState("AWAITING MAYOR'S INITIATION");
  const [isGenerating, setIsGenerating] = useState(false);
  const [txRate, setTxRate] = useState(0);
  const [walletAddress, setWalletAddress] = useState(null);
  const [showCitizens, setShowCitizens] = useState(false);
  const [citizens, setCitizens] = useState([]);

  // Fetch Citizens
  const loadCitizens = async () => {
    try {
      const res = await fetch(`${API_BASE}/citizens`);
      const data = await res.json();
      if (data.success) setCitizens(data.citizens);
    } catch (err) {
      console.error("Citizens fetch error:", err);
    }
  };

  // Initial fetch and SSE Setup
  useEffect(() => {
    fetch(`${API_BASE}/status`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setCityState(data.city);
          if (data.city.gameStarted) {
            loadCitizens();
          }
        }
      });

    const sse = new EventSource(`${API_BASE}/events`);

    let txCount = 0;
    const interval = setInterval(() => {
      setTxRate(txCount);
      txCount = 0;
    }, 1000);

    sse.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (data.type === "STATE_UPDATE") {
        setCityState(data.data);
        loadCitizens(); // Reload citizens quietly
      } else if (data.type === "TRANSACTION") {
        txCount++;
        const tx = data.data;
        setTransactions(prev => [tx, ...prev].slice(0, 50));

        // Pulse agent on map
        setActiveAgents(prev => [...new Set([...prev, tx.role, tx.agent])]);
        setTimeout(() => {
          setActiveAgents(prev => prev.filter(a => a !== tx.role && a !== tx.agent));
        }, 500); // Pulse duration 500ms
      }
    };

    return () => {
      sse.close();
      clearInterval(interval);
    };
  }, []);

  const handleConnectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setWalletAddress(accounts[0]);
      } catch (err) {
        console.error("User denied account access");
      }
    } else {
      // Mock connection if metamask missing
      setWalletAddress("0x864EdC950468f3d1e1F103fd13DaD7D79dcD8b0C");
    }
  };

  const handleStartGame = async () => {
    if (!walletAddress) {
      alert("Lütfen önce cüzdanınızı bağlayın.");
      return;
    }
    // Simulate 5 MON payment transaction here
    setSimStatus("5 MON ÖDEME ONAYLANDI. SİSTEM BAŞLATILIYOR...");
    try {
      const res = await fetch(`${API_BASE}/start-game`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerName: `Mimar_${walletAddress.substring(2, 6)}` })
      });
      const data = await res.json();
      if (data.success) {
        setCityState(data.city);
        loadCitizens();
        setSimStatus("ANTIGRAVITY BAŞARIYLA BAŞLATILDI.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleNextDay = async () => {
    if (cityState?.isGameOver) return;

    setIsGenerating(true);
    setSimStatus("KADER TANRISINA DANIŞILIYOR...");
    setFateActive(true); // activates the red eye in center

    try {
      const res = await fetch(`${API_BASE}/generate-fate`, { method: "POST" });
      const data = await res.json();
      if (!data.success && data.error === "Game Over! Restart the simulation to continue.") {
        setFateActive(false);
      }
      setIsGenerating(false);
      if (data.success) {
        setSimStatus(`ENTROPİ SALDIRISI - ALTYAPI VE MİLLİ İRADE +${data.dailyPowerGen} BLITZ ÜRETTİ`);
      }
    } catch (err) {
      console.error(err);
      setIsGenerating(false);
      setFateActive(false);
    }
  };

  const handleDecision = async (option) => {
    try {
      const res = await fetch(`${API_BASE}/submit-decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ option })
      });

      const data = await res.json();
      if (!data.success) {
        alert(`KATASTROFİK HATA: ${data.error}`);
        return;
      }

      setSimStatus(`KARAR İŞLENDİ. GÜÇ DEĞİŞİMİ: ${data.powerDelta > 0 ? '+' : ''}${data.powerDelta} BLITZ`);
      setFateActive(false);

      setTimeout(() => {
        setSimStatus("SİSTEM STABİL");
      }, 5000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRestart = async () => {
    setTransactions([]);
    try {
      const res = await fetch(`${API_BASE}/restart`, { method: "POST" });
      const data = await res.json();
      if (data.success) setCityState(data.city);
    } catch (err) {
      console.error(err);
    }
  };

  if (!cityState) return <div className="h-screen flex items-center justify-center font-heading text-monad-cyan text-2xl animate-pulse">AURA MOTORU BAŞLATILIYOR...</div>;

  // Render Payment / Start Screen
  if (!cityState.gameStarted) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#050510] relative overflow-hidden">
        {/* Background grids and glows */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-screen pointer-events-none"></div>
        <div className="absolute w-[800px] h-[800px] bg-monad-cyan/20 blur-[150px] rounded-full top-[-200px] left-[-200px] pointer-events-none"></div>

        <div className="z-10 bg-black/80 p-12 lg:p-16 rounded-3xl border border-monad-cyan/30 shadow-[0_0_80px_rgba(0,229,255,0.2)] max-w-2xl w-full text-center relative overflow-hidden backdrop-blur-xl">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-transparent via-monad-cyan to-transparent"></div>
          <h1 className="text-4xl text-white font-heading tracking-[0.3em] mb-4">MONADCITY</h1>
          <h2 className="text-xl text-monad-cyan font-heading tracking-[0.2em] mb-8">THE LAST ENTROPY SHIELD</h2>

          <div className="bg-monad-cyan/10 border border-monad-cyan/30 p-6 rounded-xl mb-8">
            <p className="font-mono text-gray-300 text-sm leading-relaxed mb-4 text-left">
              Yıl 2099. Büyük Entropi fiziksel dünyayı yuttu.<br />
              İnsanlığın son kalesi Antigravity adlı bu dijital şehir.<br />
              Sen yeni atanan Mimar'sın. Halkı organize et, gücü yönet,<br />
              Entropi saldırdığında Monad'ın paralel hızıyla karşılık ver.
            </p>
            <div className="flex justify-between items-center border-t border-monad-cyan/30 pt-4 mt-4">
              <span className="font-heading tracking-widest text-gray-400 text-xs">AĞA BAĞLANTI ÜCRETİ:</span>
              <span className="font-mono text-monad-yellow font-bold text-xl">5.00 MON</span>
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="font-heading tracking-widest text-gray-400 text-xs">BAŞLANGIÇ GÜCÜ:</span>
              <span className="font-mono text-monad-cyan font-bold text-xl drop-shadow-[0_0_5px_rgba(0,229,255,0.8)]">5000 BLITZ</span>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <button
              onClick={handleConnectWallet}
              className={`w-full py-4 rounded-xl border border-monad-cyan/50 font-heading tracking-widest transition-all ${walletAddress ? 'bg-monad-green/20 text-monad-green border-monad-green' : 'bg-transparent text-monad-cyan hover:bg-monad-cyan/10'}`}
            >
              {walletAddress ? `CÜZDAN BAĞLI: ${walletAddress.substring(0, 6)}...${walletAddress.slice(-4)}` : '1. CÜZDANI BAĞLA'}
            </button>
            <button
              onClick={handleStartGame}
              disabled={!walletAddress}
              className={`w-full py-4 rounded-xl font-heading tracking-widest text-white transition-all shadow-lg ${walletAddress ? 'bg-monad-cyan hover:bg-monad-cyan/80 text-black font-bold shadow-[0_0_20px_rgba(0,229,255,0.5)]' : 'bg-gray-800 text-gray-500 cursor-not-allowed border border-white/10'}`}
            >
              2. 5 MON ÖDE VE SİMÜLASYONU BAŞLAT
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render Main Game Screen
  return (
    <div className="h-screen w-full flex flex-col items-center justify-start p-6 overflow-hidden relative">

      {/* HEADER: Floating Stats */}
      <div className="w-full flex items-center justify-between z-50 bg-[#0a0a1e]/80 backdrop-blur-xl p-4 rounded-xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)]">
        <div className="flex flex-col items-start shrink-0 w-64 max-w-sm">
          <div className="flex items-center gap-3 mb-1">
            <span className="text-3xl text-gradient mix-blend-screen drop-shadow-[0_0_10px_rgba(0,229,255,0.5)]">⬡</span>
            <div className="flex flex-col">
              <h1 className="text-xl text-white font-bold tracking-[0.3em] leading-none">MONADCITY</h1>
              <span className="text-[9px] bg-gradient-to-r from-monad-cyan to-monad-magenta text-white px-2 py-0.5 rounded uppercase tracking-[0.3em] font-bold mt-1 inline-block w-fit">Aura Motoru</span>
            </div>
          </div>
          <div className="text-xs text-monad-cyan font-mono mt-1 opacity-80">Mimar: {cityState.playerName}</div>
        </div>

        <div className="flex-1 max-w-4xl mx-4">
          <StatsPanel cityState={cityState} />
        </div>

        <div className="flex items-center gap-6 text-right w-64 justify-end">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-gray-400 tracking-widest uppercase font-heading">Hayatta Kalma</span>
            <span className={`text-2xl font-mono leading-none mt-1 ${cityState.isGameOver ? 'text-monad-red' : 'text-gradient'}`}>
              {cityState.survivalScore.toLocaleString()}
            </span>
          </div>
          <div className="h-10 w-[1px] bg-white/10"></div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-sm text-green-400 font-mono flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(0,255,136,0.8)]"></span>
              {txRate} TX/s
            </span>
            <span className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">Monad Testnet</span>
          </div>
        </div>
      </div>

      <div className="flex-1 w-full flex relative mt-6 gap-6 min-h-0">

        {/* LEFT PANEL: Controls & Leaderboard */}
        <div className="w-80 flex flex-col gap-4 z-40 max-h-full">
          {!cityState.isGameOver && (
            <div className="bg-[rgba(5,5,16,0.6)] backdrop-blur-md rounded-2xl border border-white/5 p-6 flex flex-col gap-4 shadow-[0_0_40px_rgba(0,0,0,0.5)] shrink-0">
              <div className="text-[10px] text-gray-500 font-mono tracking-[0.3em] uppercase border-b border-white/5 pb-2">
                Sistem Bilgileri
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-gray-500 tracking-widest uppercase">Antigravity Döngüsü</span>
                <span className="text-2xl font-heading text-white tracking-widest">GÜN {cityState.currentDay}</span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-gray-500 tracking-widest uppercase">Ağ Durumu</span>
                <span className={`text-xs font-mono tracking-wider ${fateActive ? 'text-monad-magenta animate-pulse font-bold' : 'text-monad-cyan'}`}>
                  {simStatus}
                </span>
              </div>

              {!cityState.activeFate && (
                <button
                  onClick={handleNextDay}
                  disabled={isGenerating}
                  className="btn-neon text-base px-6 py-6 shadow-[0_0_30px_rgba(0,229,255,0.2)] relative group overflow-hidden w-full rounded-xl border border-white/10 mt-2"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[rgba(255,255,255,0.2)] to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                  <span className="relative z-10">{isGenerating ? 'ANALİZ EDİLİYOR...' : 'SONRAKİ KADERE GEÇ'}</span>
                </button>
              )}
            </div>
          )}

          {/* Leaderboard Panel */}
          <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none custom-scrollbar pb-4 mt-2">
            <Leaderboard />
          </div>
        </div>

        {/* CENTER: Circular City Map */}
        <div className="flex-1 flex items-center justify-center relative overflow-visible">
          {/* Aura glows behind map */}
          <div className="absolute inset-0 z-0 flex items-center justify-center opacity-30 pointer-events-none">
            <div className="w-[800px] h-[800px] bg-monad-cyan rounded-full mix-blend-screen filter blur-[120px] absolute"></div>
            <div className="w-[600px] h-[600px] bg-monad-magenta rounded-full mix-blend-screen filter blur-[100px] absolute translate-x-1/4"></div>
          </div>

          <div className="z-10 relative flex flex-col items-center justify-center h-full w-full">
            {cityState.isGameOver ? (
              <div className="text-center animate-[pulse-fast_2s_infinite] backdrop-blur-md bg-black/80 p-12 lg:p-16 rounded-3xl border-2 border-monad-red/50 shadow-[0_0_100px_rgba(255,42,42,0.6)] max-w-3xl mx-auto w-full z-50 mt-10">
                <h1 className="text-4xl lg:text-7xl text-monad-red font-heading mb-8 tracking-[0.2em] drop-shadow-[0_0_30px_rgba(255,42,42,0.8)]">SİSTEM ÇÖKTÜ</h1>
                <p className="text-sm lg:text-xl text-gray-300 font-mono mb-12 leading-relaxed bg-monad-red/10 p-8 border border-monad-red/30 rounded">{cityState.gameOverReason}</p>
                <button
                  onClick={handleRestart}
                  className="bg-monad-red text-white py-5 px-16 text-xl rounded-full font-heading font-bold tracking-widest hover:scale-105 transition-all shadow-[0_0_40px_rgba(255,42,42,0.8)] pointer-events-auto"
                >
                  YENİDEN BAŞLAT
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center scale-[0.7] md:scale-90 lg:scale-100 transform transition-all duration-700 ease-out origin-center pointer-events-none">
                <CircularCityMap
                  activeAgents={activeAgents}
                  fateActive={fateActive}
                  onCitizensClick={() => setShowCitizens(true)}
                />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Action Feed */}
        <div className="w-96 flex flex-col z-40 bg-[rgba(5,5,16,0.6)] backdrop-blur-md rounded-2xl border border-white/5 shadow-[0_0_40px_rgba(0,0,0,0.5)] overflow-hidden">
          <ActionFeed transactions={transactions} />
        </div>

      </div>

      {/* OVERLAYS */}
      {cityState.activeFate && !cityState.isGameOver && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center pointer-events-auto">
          <FateModal fate={cityState.activeFate} onDecide={handleDecision} />
        </div>
      )}

      {/* Citizens Overlay */}
      {showCitizens && (
        <CitizensPanel citizens={citizens} onClose={() => setShowCitizens(false)} />
      )}

    </div>
  );
}

export default App;
