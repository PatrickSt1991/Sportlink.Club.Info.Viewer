# 🏟️ Sportlink Club Viewer

<img src="https://github.com/PatrickSt1991/Sportlink.Club.Info.Viewer/blob/main/.screenshots/sport-team-manager-logo.svg" width="250" height="250" />

Welkom bij **Sportlink Club Viewer** – dé oplossing voor sportverenigingen om wedstrijdinformatie real-time en overzichtelijk te tonen op schermen binnen de club, zoals in de kantine of op een Smart TV.   
Neem een kijkje in de [online versie](https://clubinfoboard.madebypatrick.nl/)
---

## ⚙️ Wat is Sportlink Club Viewer?

**Sportlink Club Viewer** is een moderne webapplicatie, gebouwd met Vue 3 en Vite. De applicatie haalt automatisch sportgegevens op en presenteert deze visueel aantrekkelijk op schermen. Denk aan:

- 🗓️ **Komende wedstrijden**
- ✅ **Uitslagen**
- 🧾 **Wedstrijdinformatie**, inclusief kleedkamer- en veldindeling (voor de komende 3 uur)
- ⏭️ **Volgende wedstrijd** van elk team, met een eigen tekst (bijv. de wedstrijdbalsponsor)
- 🏆 **Standen**

De app is geoptimaliseerd voor gebruik op Smart TV's, tablets én computers of laptops – ideaal voor elk scherm binnen uw vereniging!

---

## 🚀 Belangrijkste functies

- **Automatische verversing**  
  Gegevens worden periodiek opgehaald en bijgewerkt, volledig automatisch.

- **Responsief ontwerp**  
  Werkt naadloos op grote schermen én mobiele apparaten.

- **Automatisch scrollende weergave**  
  Lange lijsten met informatie worden soepel gescrold.

- **Vier stijlen, jouw clubkleuren**  
  Klassiek (de vertrouwde tabel op een sportfoto), Modern (kaarten), Compact (lijst) en Donker. Kies je clubkleuren, lettertype en hoekafronding en zie het resultaat direct in een live voorbeeld. De tekst op je clubkleuren blijft altijd goed leesbaar (WCAG AA).

- **Tabel, kaarten of lijst**  
  Elke stijl heeft een eigen standaardweergave; je kunt hem ook zelf kiezen. Alle weergaven scrollen automatisch en draaien mee in de schermrotatie, ook op Samsung-TV's.

- **Alleen jouw teams**  
  Toon op een scherm alleen de wedstrijden van bijvoorbeeld de jeugd of één elftal.

- **Fallback voor teamlogo's**  
  Ontbreekt een clublogo, dan tonen de kaarten en lijsten de initialen van de club; de klassieke tabel toont het standaardlogo.

- **Volledig configureerbaar**  
  Van weergave-opties en huisstijl tot data-instellingen – alles is naar wens aan te passen.  
  👉 Zie [Instellingen](./settings.md) voor een compleet overzicht van alle opties.

---

## 🔓 Beschikbare versies

**Sportlink Club Viewer** is beschikbaar in vier vormen, afhankelijk van jouw voorkeur:

---

### 🌐 Online (gehoste versie)

Gebruik de [online versie](https://clubinfoboard.madebypatrick.nl/) direct in je browser.  
✅ Altijd up-to-date  
✅ Geen installatie nodig  
❌ Geen offline ondersteuning  

---

### 🖥️ On-premise (eigen hosting)

Host de applicatie zelf op je server of Raspberry Pi.  
📦 [Download de nieuwste versie (.zip)](https://github.com/PatrickSt1991/Sportlink.Club.Info.Viewer/releases/latest)  
🛠️ Pak het zip-bestand uit en plaats `index.html` en de `assets`-map op je webserver.  
✅ Volledige controle over hosting en configuratie  
❌ Geen automatische updates  
🚧 Beperkte offline ondersteuning  

### 📺 Samsung Smart TV-app (Tizen)

Installeer de app rechtstreeks op een Samsung Smart TV.  
📦 [Download de nieuwste versie (.wgt)](https://github.com/PatrickSt1991/Sportlink.Club.Info.Viewer/releases/latest)  
📖 [Bekijk de installatiehandleiding](https://github.com/PatrickSt1991/Sportlink.Club.Info.Viewer/blob/main/docs/tizen_install.md)  
✅ Native ervaring op TV  
❌ Geen automatische updates  
🚧 Beperkte offline ondersteuning  

### 📺 WordPress Plugin

Installeer de app rechtstreeks in je WordPress site 
📦 [Download de nieuwste versie (.zip)](https://github.com/PatrickSt1991/Sportlink.Club.Info.Viewer.WordPress/releases/latest)  
✅ Native ervaring op je site  
❌ Geen automatische updates  
🚧 Geen offline ondersteuning  

### 🧱 Zelf bouwen (ontwikkelaarsoptie)

Kloon de repository en bouw je eigen versie van de app.  
🔗 [Bekijk de broncode op GitHub](https://github.com/PatrickSt1991/Sportlink.Club.Info.Viewer)  
🛠️ Benodigdheden: Node.js 20.19+ en npm  
📦 Webversie: `npm run build` (uitvoer in `dist/`)  
📺 Samsung TV: `npm run build:tizen` (uitvoer in `dist-tizen/`, inclusief `config.xml`)  
🧪 Tests: `npm test`  
✅ Volledige controle over de code en features  
❌ Technische kennis vereist  

---

## 🆓 Kosten & Licentie

**Sportlink Club Viewer is volledig gratis** en beschikbaar onder de **MIT-licentie**.  
Iedereen kan de software gebruiken en aanpassen naar eigen wensen.

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/M4M71JOT9R)

<img src="https://raw.githubusercontent.com/PatrickSt1991/Sportlink.Club.Info.Viewer/main/src/assets/ko-fi-qr.webp" width="120" alt="Ko-fi QR code" />

---

## 🔐 Ondersteunde gegevensbronnen

De applicatie ondersteunt meerdere methoden om sportgegevens op te halen:

| Methode             | Beschrijving                                                                 | Toegang         |
|---------------------|------------------------------------------------------------------------------|-----------------|
| **Sportlink API**   | Koppeling via Sportlink Club.DataService                                     | **Betaald**     |
| **Sportlink Proxy** | Inloggen met gebruikersnaam en wachtwoord, zoals bij de Voetbal.nl app       | **Gratis**      |
| **Nevobo Proxy**    | Publieke data, geen inlog vereist                                            | **Gratis**      |

Meer uitleg over het instellen van deze gegevensbronnen vindt u op de [instellingenpagina]([./settings.md](https://github.com/PatrickSt1991/Sportlink.Club.Info.Viewer/wiki#-instellingen)),  
of neem een kijkje bij de [voorbeelden](https://github.com/PatrickSt1991/Sportlink.Club.Info.Viewer/wiki/Voorbeelden) voor een visuele indruk van de mogelijkheden.

---

Veel plezier met het gebruik van **Sportlink Club Viewer**! 🎉