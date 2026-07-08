# 🌱 SMART IRRIGATION TANZANIA PRO v3.0
### Mfumo Mahiri wa Kitaifa wa Umwagiliaji na Usimamizi wa Mashamba Tanzania
### *National Smart Irrigation & Agricultural Intelligence Platform for Tanzania*

---

[![Developer](https://img.shields.io/badge/Developer-Rajabu%20Juma%20Simfukwe-emerald?style=for-the-badge&logo=github)](mailto:rajabusimfukwe142@gmail.com)
[![Platform Version](https://img.shields.io/badge/Version-3.0%20Pro-blue?style=for-the-badge)](https://ai.studio/build)
[![Stack](https://img.shields.io/badge/Stack-React%20%7C%20Node.js%20%7C%20SQLite-teal?style=for-the-badge)](https://ai.studio/build)
[![License](https://img.shields.io/badge/License-MIT-orange?style=for-the-badge)](LICENSE)

---

## 🗺️ YALIYOMO / TABLE OF CONTENTS
1. [📖 Kuhusu Mradi / About the Project](#-kuhusu-mradi--about-the-project)
2. [🚜 Sifa Muhimu za Mfumo / Key System Features](#-sifa-muhimu-za-mfumo--key-system-features)
3. [⚙️ Usanifu wa Mfumo / System Architecture](#%EF%B8%8F-usanifu-wa-mfumo--system-architecture)
4. [🔌 Muunganisho wa IoT & Wiring / IoT Connection & Wiring](#-muunganisho-wa-iot--wiring--iot-connection--wiring)
5. [🖥️ Mwongozo wa Msimbo wa Bodi (ESP32 C++ Sketch Guide)](#%EF%B8%8F-mwongozo-wa-msimbo-wa-bodi-esp32-c-sketch-guide)
6. [🚀 Jinsi ya Kuanza Setup / Installation Guide](#-jinsi-ya-kuanza-setup--installation-guide)
7. [👨‍💻 Wasifu wa Msanidi / Developer Profile](#-wasifu-wa-msanidi--developer-profile)

---

## 📖 KUHUSU MRADI / ABOUT THE PROJECT

### 🇹🇿 Katika Kiswahili
**Smart Irrigation Tanzania Pro** ni jukwaa la kitaifa la kiteknolojia lililosanifiwa kwa ajili ya kuleta mapinduzi ya kilimo cha kisasa nchini Tanzania. Jukwaa hili linaunganisha teknolojia ya **Intaneti ya Vitu (IoT)**, **Utabiri wa Hali ya Hewa wa Satelaiti (Open-Meteo)**, na **Akili Mnemba (Google Gemini AI)** ili kuwasaidia wahandisi wa umwagiliaji na wakulima kufanya maamuzi sahihi ya umwagiliaji, kuokoa hadi **40% ya maji**, na kuongeza mavuno kwa msimu.

Mfumo huu umelenga maeneo yenye changamoto kubwa za maji na ukame nchini Tanzania kama vile **Kilosa (Morogoro)**, **Bahi (Dodoma)**, na **Mbarali (Mbeya)**. Kwa kutumia fomula mashuhuri ya sayansi ya maji ya **Penman-Monteith (FAO-56)**, mfumo unakokotoa kiwango sahihi cha Uvukizaji Rejeo ($ETo$) na mahitaji halisi ya maji ya zao ($ETc$) kulingana na hatua ya ukuaji ya mmea na unyevu wa udongo.

### 🇬🇧 In English
**Smart Irrigation Tanzania Pro** is a high-end enterprise-grade agricultural intelligence platform custom-designed to revolutionize modern farming in Tanzania. The platform seamlessly integrates **Internet of Things (IoT) sensors**, **Satellite Telemetry (Open-Meteo)**, and **Generative Artificial Intelligence (Google Gemini AI)**. This enables regional irrigation engineers and local farmers to compute optimal watering volumes, save up to **40% of irrigation water**, and maximize crop productivity per season.

The system is highly optimized for agricultural basins facing water scarcity in Tanzania, including **Kilosa (Morogoro)**, **Bahi (Dodoma)**, and **Mbarali (Mbeya)**. By utilizing the globally accepted **Penman-Monteith (FAO-56) Evapotranspiration equation**, the system automatically calculates reference crop evapotranspiration ($ETo$) and crop water requirements ($ETc$) based on localized crop growth coefficient ($Kc$) profiles.

---

## 🚜 SIFA MUHIMU ZA MFUMO / KEY SYSTEM FEATURES

| Sifa ya Mfumo / Feature | Maelezo ya Kiswahili | English Description |
| :--- | :--- | :--- |
| **🤖 AI Disease Diagnosis** | Kupiga au kupakia picha ya mmea na kutumia Gemini Vision kutambua ugonjwa au upungufu wa virutubisho kwa Kiswahili. | Upload or capture crop images and use Gemini Vision to diagnose plant diseases & nutrient deficiencies with organic Swahili translations. |
| **📡 IoT Live Telemetry** | Kupokea na kuchambua data za unyevu wa udongo na joto kila sekunde kutoka shambani kupitia WiFi au GPRS (SIM800L). | Real-time soil moisture and environmental data collection from ESP32 microcontrollers over secure WiFi/GPRS channels. |
| **📈 Kilimo Kwanza ROI** | Kikokotoo cha kifedha kinachokadiria ongezeko la magunia, maji yaliyookolewa na nishati (pampu za Solar, Diesel au Tanesco). | Advanced financial calculator mapping traditional vs. smart yields, pumping energy costs, and seasonal gross profit margins. |
| **📲 USSD Simulator** | Huduma ya usaidizi kwa wakulima wasio na simu janja kupitia simu za kawaida (vitochi) kwa kutumia kodi ya `*150*600#`. | A full cellular USSD simulator enabling low-end feature phone access to soil moisture status, market prices, and weather advice. |
| **🔊 Swahili Voice Engine** | Uwezo wa kusikiliza mapendekezo ya umwagiliaji kwa sauti ya Kiswahili kusaidia wakulima wasiojua kusoma. | Text-to-Speech narration of AI recommendations in fluent Swahili, helping farmers with limited reading literacy. |
| **📍 GPS Farm Mapping** | Kupima na kusajili mipaka ya mashamba kwa uratibu wa GPS na setilaiti kwa ajili ya usimamizi sahihi wa AMCOS. | Interactive GPS mapping to draw and register exact farm bounds for regional cooperatives and legal credit facilitation. |

---

## ⚙️ USANIFU WA MFUMO / SYSTEM ARCHITECTURE

Mfumo wetu unafuata muundo thabiti wa **full-stack (Server + Client)** uliowekwa tayari kwa matumizi salama shambani na mtandaoni:

```
                  ┌──────────────────────────────────────────────┐
                  │          GOOGLE GEMINI AI SERVICES           │
                  │  (Disease Diagnosis & Swahili Advice Voice)  │
                  └──────────────────────▲───────────────────────┘
                                         │ HTTPS Secure API
                                         ▼
┌──────────────────┐   API Requests   ┌──────────────────────────┐   Real-time   ┌──────────────────┐
│  MTEJA / CLIENT  ├─────────────────►│     SERVER Mkuu (API)    │◄──────────────────┤    IOT NODES     │
│  (React & Vite)  │◄─────────────────┤    (Node.js & SQLite)    ├──────────────────►│ (ESP32 Hardware) │
└──────────────────┘  React UI State  └──────────────────────────┘   Overrides   └──────────────────┘
                                                 │ DB Queries
                                                 ▼
                                      ┌──────────────────────────┐
                                      │   SQLITE SECURE ENGINE   │
                                      │  (Users, Audits, Crops)  │
                                      └──────────────────────────┘
```

---

## 🔌 MUUNGANISHO WA IOT & WIRING / IOT CONNECTION & WIRING

Ili kufanya simulation na kufunga vifaa halisi shambani, tumia mchoro ufuatao wa kielektroniki wa bodi ya **ESP32 Dev Module**:

### 📍 Jedwali la Pini (Pinout Mapping)
| Kifaa (Component) | Pini ya ESP32 (ESP32 Pin) | Aina ya Mawasiliano (Signal Type) | Maelezo (Notes) |
| :--- | :--- | :--- | :--- |
| **Capacitive Soil Moisture Sensor v1.2** | `GPIO 34` | Analog Input (ADC) | Inapima unyevu wa udongo bila kutu. |
| **DHT22 Temperature & Humidity** | `GPIO 4` | Digital Input (DHT Protocol) | Inarekodi joto na unyevunyevu wa anga. |
| **SIM800L GPRS/GSM Module TX** | `GPIO 16` | Hardware Serial 2 (RX2) | Kupokea data za mtandao wa simu. |
| **SIM800L GPRS/GSM Module RX** | `GPIO 17` | Hardware Serial 2 (TX2) | Kutuma amri za mtandao wa simu. |
| **Solenoid Water Valve Relay** | `GPIO 12` | Digital Output | Kufungua au kufunga pampu au vali ya maji. |

```
              ┌──────────────────────────────────────┐
              │          ESP32 DEV MODULE            │
              │                                      │
              │  [3V3] ───► Power (+) Sensors        │
              │  [GND] ───► Ground (-) Sensors       │
              │                                      │
              │  [GPIO 34] ◄─── Analog Soil Sensor   │
              │  [GPIO 4 ] ◄─── Digital DHT22 Sensor │
              │                                      │
              │  [GPIO 16] ◄─── TXD SIM800L Modem    │
              │  [GPIO 17] ───► RXD SIM800L Modem    │
              │                                      │
              │  [GPIO 12] ───► Signal to Relay (+)  │
              └──────────────────────────────────────┘
```

---

## 🖥️ MWONGOZO WA MSIMBO WA BODI (ESP32 C++ SKETCH GUIDE)

Mfumo unakuja na **Arduino Code Generator** inayopatikana ndani ya kichupo cha **Ufundi Pro (Pro Tools)**. Msimbo huo upo thabiti na unaendana moja kwa moja na seva yetu ya uzalishaji.

### Jinsi ya Kupakia (Step-by-Step Compilation):
1. **Fungua Arduino IDE:** Hakikisha umesakinisha programu ya Arduino IDE (v2.0+) kwenye kompyuta yako.
2. **Sakinisha Bodi ya ESP32:** Nenda kwenye `Tools > Board > Boards Manager`, tafuta `esp32` na usakinishe toleo la sasa kutoka kwa **Espressif Systems**.
3. **Sakinisha Maktaba (Libraries):** Sakinisha maktaba zifuatazo kupitia `Sketch > Include Library > Manage Libraries`:
   - `DHT sensor library` na **Adafruit**
   - `Adafruit Unified Sensor` na **Adafruit**
   - `TinyGSM` (Ikiwa unatumia toleo la mtandao wa simu wa GPRS SIM800L)
4. **Copy Msimbo Kutoka Kwenye Mfumo:** 
   - Nenda kwenye sehemu ya **Ufundi Pro (Pro Tools)** kwenye dashboard ya Smart Irrigation.
   - Chagua aina ya muunganisho wako (**WiFi Mode** au **Cellular GPRS Mode**).
   - Copy msimbo uliotengenezwa kiotomatiki ambao tayari umewekewa **Seva ya Telemetry** sahihi ya mazingira yako!
5. **Sanidi Jina la Mtandao (WiFi):** Ikiwa ulichagua WiFi, badilisha maneno ya siri:
   ```cpp
   const char* ssid = "WIFI_YA_SHAMBA_YAKO";
   const char* password = "WIFI_PASSWORD_YAKO";
   ```
6. **Unganisha Vifaa Kulingana na Wiring Diagram:** Kagua muunganisho wa pini zako za bodi.
7. **Pakia Msimbo (Upload):** Chagua bodi sahihi (mfano: `ESP32 Dev Module`), unganisha kwa kebo ya USB, na bofya kitufe cha **Upload** (Mshale wa kulia) kwenye Arduino IDE.

---

## 🚀 JINSI YA KUANZA SETUP / INSTALLATION GUIDE

Ili kuendesha mfumo huu mzima kwenye kompyuta yako (Local Machine) au Seva ya Cloud:

### 📋 Mahitaji (Prerequisites)
- **Node.js** (Toleo la 18 la LTS au jipya zaidi)
- **NPM** au **Yarn** ya kusimamia vifurushi.

### 🛠️ Hatua kwa Hatua (Step-by-Step Installation)

1. **Pakua Msimbo wa Mradi (Clone Repository):**
   ```bash
   git clone https://github.com/rajabusimfukwe142-arch/Smart_Irrigation-Pro V3.git
   cd Smart_Irrigation-Pro V3
   ```

2. **Sakinisha Vifurushi vya Node (Install Dependencies):**
   ```bash
   npm install
   ```

3. **Weka Siri za Mfumo (Configure Environment Variables):**
   Tengeneza faili la `.env` kwenye folda kuu (root directory) na uweke siri zifuatazo kulingana na `.env.example`:
   ```env
   # Seva itatumia siri hizi kwa ajili ya usalama wa watumiaji na huduma za AI
   GEMINI_API_KEY=weka_gemini_api_key_yako_hapa
   JWT_SECRET=buni_nenosiri_refu_la_jwt_hapa
   ```

4. **Anzisha Seva ya Maendeleo (Run Development Server):**
   Anzisha seva ambayo itajumuisha kiolesura cha mbele (Vite) na seva ya nyuma (Express) kwa pamoja kwenye port ya `3000`:
   ```bash
   npm run dev
   ```

5. **Fungua kwenye Kivinjari (Open Browser):**
   Ingia kwenye kivinjari chako kupitia anwani ya:
   ```
   http://localhost:3000
   ```

---

## 👨‍💻 WASIFU WA MSANIDI / DEVELOPER PROFILE

### **Rajabu Juma Simfukwe**
*Chief Irrigation & Agricultural Technology Engineer*

Mhandisi wa mifumo ya kisasa ya kielektroniki, IoT, na Akili Mnemba (AI) nchini Tanzania, akijikita katika kuleta mapinduzi ya kidijitali katika sekta ya kilimo nchini ili kuhakikisha usalama wa chakula na matumizi bora ya rasilimali za maji.

- **📞 Simu:** [+255 794 172 297](tel:+255794172297)
- **📧 Barua Pepe:** [rajabusimfukwe142@gmail.com](mailto:rajabusimfukwe142@gmail.com)
- **🌍 Makazi:** Morogoro / Dodoma, Tanzania.

---

> **"Teknolojia inabadilisha Kilimo. Smart Irrigation Tanzania Pro inampa mkulima maamuzi yenye akili, matumizi bora ya maji, na kilimo endelevu kwa ajili ya kesho iliyo bora."**
> 
> *— Rajabu Juma Simfukwe, Chief Engineer*

**Toleo la Mfumo (Version):** 3.0 Pro  
**Mabadiliko ya Mwisho (Last Updated):** Julai 2026  
**Haki Zote Zimehifadhiwa (All Rights Reserved) © 2026**
