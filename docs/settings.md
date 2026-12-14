# ⚙️ ClubInfoBoard – Instellingen

## 🔧 Instellingen

- **Sport**  
  Kies hier de gewenste sport, bijvoorbeeld *Voetbal* of *Volleybal*.

- **Type verbinding**  
  Kies het type verbinding:
    - **Sportlink API** – Vereist een *Client ID* van Sportlink. Deze is beschikbaar via een [Club.Dataservice-abonnement](https://www.sportlink.nl/ons-aanbod/prijslijst-en-bestellen/).
    - **Sportlink Proxy** – Vereist een gebruikersnaam en wachtwoord zoals gebruikt in de Sportlink-app, of kies voor *Fake Credentials* om gebruik te maken van de ingebouwde credentials.
    - **Nevobo Proxy** – Alleen beschikbaar voor volleybal. Vereist geen verdere authenticatie.

- **Sportlink API-instellingen**  
    - **Client ID** – Voer hier het Sportlink Client ID in.  
    - **Client ID bevestigen** – Vink aan als het ingevoerde Client ID correct is.

- **Sportlink Proxy-instellingen**  
    - **ClubId** – Wordt automatisch ingevuld door de applicatie.  
    - **Gebruikersnaam** – Voer de gebruikersnaam in die je gebruikt voor de app (bijv. de Voetbal.nl-app).  
    - **Gebruikersnaam bevestigen** – Vink aan als de ingevoerde gebruikersnaam correct is.  
    - **Wachtwoord** – Voer het wachtwoord in dat je gebruikt voor de app.  
    - **Wachtwoord bevestigen** – Vink aan als het ingevoerde wachtwoord correct is.
Daarna zal het authenticatieproces automatisch starten.

- **Achtergrond**  
  Kies uit de voorgedefinieerde achtergronden of selecteer "Andere URL" om een eigen achtergrondafbeelding in te voeren.

- **Startscherm**  
  Kies welk scherm als beginscherm getoond moet worden bij het opstarten: wedstrijdinformatie, programma, uitslagen, standen of volgende wedstrijd.

- **Accommodatie**  
  Wordt automatisch ingevuld en gebruikt voor het koppelen van thuiswedstrijden.

- **Programma-dagen**  
  Geef aan hoeveel dagen vooruit het wedstrijdprogramma getoond moet worden.

- **Uitslagen-dagen**  
  Geef aan hoeveel dagen terug de wedstrijdresultaten getoond moeten worden.

- **Verversing wedstrijdinformatie**  
  Na hoeveel seconden moet de informatie over veld- en kleedkamerindeling worden ververst?

- **Automatisch schakelen van weergave**  
  Schakel in of de applicatie automatisch moet wisselen tussen programma, (volgende wedstrijd), uitslagen en (standen).

- **Sponsorbalk weergeven**  
  Geef aan of de sponsorbalk zichtbaar moet zijn.

- **Alleen deze teams**  
  Laat leeg voor alle teams, of vul een of meer teams in, gescheiden door komma's (bijv. `JO11-1, Heren 1`). Een deel van de naam is genoeg: `JO11-1` vindt ook "VV Jouw Club JO11-1". Geldt voor programma, uitslagen, wedstrijdinformatie en volgende wedstrijd.

- **Volgende wedstrijd in rotatie**  
  Voegt het scherm *Volgende wedstrijd* toe aan de automatische rotatie, na het programma. Het scherm toont per team één kaart met de eerstvolgende wedstrijd (tot 60 dagen vooruit).

- **Tekst bij volgende wedstrijd**  
  Optionele regel onder elke kaart, bijvoorbeeld `Wedstrijdbal: Bakkerij Jansen`.

- **Proxystatus**  
  De applicatie maakt gebruik van een proxy voor het ophalen van data. Hier wordt weergegeven of deze bijna zijn limiet bereikt.

---

## 🎨 Styling

### Thema

- **Stijl**
  - **Klassiek** – de vertrouwde tabel op je achtergrondafbeelding (standaard; bestaande schermen blijven er hetzelfde uitzien).
  - **Modern** – kaarten met afgeronde hoeken, logo's en je clubkleuren.
  - **Compact** – een rustige lijst waarin veel wedstrijden tegelijk passen.
  - **Donker** – kaarten op een donkere achtergrond.
- **Licht of donker** – licht, donker of automatisch (volgt het apparaat). Bij de stijl Donker is het altijd donker.
- **Primaire kleur en accentkleur** – je clubkleuren. De tekstkleur erop wordt automatisch gekozen, zodat het contrast altijd voldoet aan WCAG AA.
- **Lettertype** – standaard, schreef, afgerond of smal. Er worden geen externe lettertypen geladen.
- **Hoekafronding** – 0 tot 32 pixels; leeg laat de stijl beslissen.
- **Weergave** – tabel, kaarten of lijst. *Volgt de stijl* kiest tabel bij Klassiek, kaarten bij Modern en Donker en lijst bij Compact.
- **Live voorbeeld** – toont programma, uitslagen of wedstrijdinformatie met voorbeeldgegevens in de gekozen stijl.

De achtergrondafbeelding hoort bij Klassiek; de andere stijlen hebben een effen achtergrond.

### Kolommen (Klassiek)

Binnen de klassieke stijl kunt u de kleuren van uw club toepassen op de verschillende kolommen, zowel voor de achtergrond als de tekst. De andere stijlen kleuren de tabel met de primaire kleur.

- **Kolomkleuren**:
  - Gebruik het kleurvakje om een kleur te selecteren.
  - Of vul handmatig een hexkleurcode in (bijvoorbeeld `#ff0000`).

- **Tekstkleuren**:
  - Ook hier kunt u kiezen via het kleurvakje of een hexkleurcode invoeren.

---

## 🏆 Sponsoren

Er kunnen maximaal 13 sponsoren worden toegevoegd. Deze worden weergegeven in de sponsorbalk op alle schermen (mits ingeschakeld).

- Vul de URL van de sponsorafbeelding in en klik op **Toevoegen**.
- De afbeelding verschijnt direct in de voorbeeldlijst.
- Verwijderen kan eenvoudig via het rode kruisje bij de afbeelding.

> 💡 **Tip:** Afbeeldingen met het formaat **376 × 55 pixels** worden het mooist weergegeven.

---

## 🚀 Actieknoppen

- **Snel naar Wedstrijdinformatie** – Gaat direct naar de pagina met veld- en kleedkamerindeling.
- **Snel naar Uitslagen** – Gaat direct naar de pagina met recente uitslagen.
- **Snel naar Programma** – Gaat direct naar de pagina met aankomende wedstrijden.
- Terug naar de Instellingen pagina doet u gemakkelijk door een van de onderstaande knoppen op de afstandsbediening te klikken
  - ⬆️ Pijltje omhoog
  - ➡️ Pijltje naar rechts
  - ⬇️ Pijltje naar beneden
  - ⬅️ Pijltje naar links
