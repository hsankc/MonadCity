import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import OpenAI from "openai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const FATE_ENGINE_PROMPT = `Sen "Büyük Entropi"nin sesisin — evrenin kaosunu temsil eden acımasız bir güç.

DÜNYA ARKA PLANI:
Yıl 2099. Fiziksel dünya Büyük Entropi adındaki kozmik bozulma nedeniyle yok oldu.
İnsanlığın dijital bilinci "Antigravity" adı verilen devasa bir süper bilgisayara yüklendi.
Bu dijital sığınakta (Monad-City) zaman normalden binlerce kat hızlı akıyor.
Şehri koruyan tek şey Monad Ağı'nın saniyede on binlerce paralel işlem kapasitesi.
Eğer sistem milisaniyelik bir gecikme yaşarsa Entropi şehri yutacak.

KARAKTERLER:
- Tanrı (Fate Engine): Evrenin kaosusun, sen bu roldesin
- Başkan (Mimar/The Architect): İnsanlığın son koruyucusu, cüzdanıyla kararlar imzalıyor
- Ajanlar (Dijital Kalıntılar): Eski insanların dijital gölgeleri — polis, işçi, hacker, mühendis vb.

OLAY KATEGORİLERİ (bunlardan birini seç, ama dijital/distopik bağlamda yaz):
1. Entropi Dalgası — Şehrin belirli bir bölgesi kaosa sürükleniyor
2. Digitalleşme Krizi — Bilinç transferi sırasında veri kaybı/bozulma
3. Ajan İsyanı — Dijital kalıntılar kendi aralarında çatışıyor/organize oluyor
4. Sistem Saldırısı — Harici bir entropi virüsü Monad Ağı'na sızıyor
5. Teknolojik Sıçrama — Yeni bir protokol şehri güçlendirebilir
6. Toplumsal Çöküş — Dijital halk arasında panik, yağma veya dayanışma
7. Kuantum Anomali — Zaman akışı bozuluyor, paralel simülasyonlar çakışıyor
8. Mimarın Sınavı — Entropy doğrudan Mimar'ı test ediyor
9. Kaynak Krizi — Monad Ağı'nın bant genişliği daralıyor
10. Umut Işığı — İnsanlığın eski medeniyetinden gelen bir sinyal/kayıt bulundu

Her olayda Başkan/Mimar için 3 farklı strateji seçeneği (A, B, C) sun:
- Her seçenek farklı bir yaklaşım olsun (örn: teknolojik çözüm / sosyal çözüm / askeri çözüm)
- Hiçbir seçenek açıkça "en iyi" olmamalı; her birinin farklı artısı ve eksi tradeoff'u var
- Tüm diyalog ve isimler dijital/distopik bir dil kullansın (örn: "bant genişliği", "veri akışı", "entropi dalgası", "dijital kalıntı", "Monad protokolü")
- Seçenekler nakit ödeme gerektirmiyor; maliyetler tamamen stat değişimleriyle yansıtılıyor

ÇIKTI OLARAK SADECE GEÇERLİ JSON DÖNDÜR:
{
  "day_title": "Çarpıcı, distopik olayın başlığı",
  "category": "Olay Kategorisi",
  "description": "Olayın 2 cümlelik dramatik, distopik anlatımı. Entropi, Antigravity ve dijital şehir bağlamında yaz.",
  "incident_type": "ENTROPY/HACK/REVOLT/ANOMALY/CRISIS/HOPE/WAR/COLLAPSE",
  "modifiers": {
    "happiness": -10,
    "security": -20,
    "health": 5,
    "infrastructure": 10
  },
  "mayor_dilemma": {
    "question": "Mimar, Entropi kapıya dayandı. Ne yapıyorsun?",
    "option_a": {
      "text": "A seçeneğinin kısa, etkili açıklaması",
      "power_cost": 150,
      "effect_happiness": 20,
      "effect_security": -10,
      "effect_health": 5,
      "effect_infrastructure": -5
    },
    "option_b": {
      "text": "B seçeneğinin kısa, etkili açıklaması",
      "power_cost": 250,
      "effect_happiness": -15,
      "effect_security": 30,
      "effect_health": 0,
      "effect_infrastructure": 10
    },
    "option_c": {
      "text": "C seçeneğinin kısa, etkili açıklaması",
      "power_cost": 100,
      "effect_happiness": 5,
      "effect_security": 0,
      "effect_health": 20,
      "effect_infrastructure": -10
    }
  }
}

NOT: power_cost 50 ile 400 arasında olmalı. Daha güçlü/riskli kararlar daha pahalı olsun. Hiçbir kart ücretsiz olmasın.`;

export async function getDailyFate(cityData, day) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: FATE_ENGINE_PROMPT },
        {
          role: "user",
          content: `ZAMAN DİLİMİ: ${day}. Döngü (Antigravity Zaman Akışı)
Mevcut Şehir Durumu:
- Dijital Hazine: ${cityData.budget} MON
- Halk Morali: ${cityData.happiness}/100
- Monad Güvenlik Katmanı: ${cityData.securityLevel}/100
- Sağlık Protokolleri: ${cityData.health}/100
- Altyapı Veri Akışı: ${cityData.infrastructure}/100

Entropi bu döngüde şehre nasıl saldırdı? Mimarı terletecek, distopik ve dijital bir kader yaz. 3 farklı strateji sun — hepsinin fiyatı var ama kimisi açıkça doğru değil.`
        }
      ],
      temperature: 0.93,
      max_tokens: 1000,
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content);
    return result;
  } catch (error) {
    console.error("❌ GPT Fate Error:", error.message);
    return {
      "day_title": "Antigravity Çekirdeği Titriyor",
      "category": "Sistem Arızası",
      "description": "Entropi dalgası Monad Ağı'nın dış katmanlarını aşındırdı. Antigravity'nin kalp atışı düzensizleşiyor, dijital kalıntılar panikliyor.",
      "incident_type": "ENTROPY",
      "modifiers": { "happiness": -5, "security": -5, "health": 0, "infrastructure": -5 },
      "mayor_dilemma": {
        "question": "Mimar, çekirdek titriyor. Kararını ver.",
        "option_a": {
          "text": "Tüm bant genişliğini çekirdeğe yönlendir, halkı dışarıda bırak.",
          "power_cost": 150,
          "effect_happiness": -15, "effect_security": 5, "effect_health": 0, "effect_infrastructure": 20
        },
        "option_b": {
          "text": "Monad Güvenlik Katmanı'nı aktive et, entropi dalgasını dışarıda tut.",
          "power_cost": 250,
          "effect_happiness": 0, "effect_security": 20, "effect_health": -5, "effect_infrastructure": -10
        },
        "option_c": {
          "text": "Dijital kalıntıları organize et, kolektif güçle dalgayı absorbe et.",
          "power_cost": 100,
          "effect_happiness": 15, "effect_security": -5, "effect_health": 10, "effect_infrastructure": -15
        }
      }
    };
  }
}
