# Elusion

De website werkt met HTML, CSS en JavaScript. Alle bestanden voor publicatie staan in `dist`. Je hoeft geen pakketten te installeren of de website te compileren.

## Publiceren via GitHub en Cloudflare Pages

1. Zet de map `dist` en dit bestand in de hoofdmap van je GitHub-repository. Controleer of het pad naar de homepage `dist/index.html` is.
2. Open **Workers & Pages** in Cloudflare. Maak een Pages-project en kies de optie om een bestaande Git-repository te importeren.
3. Koppel de juiste GitHub-repository. Kies de productiebranch van het project, bijvoorbeeld `main`. Gebruik geen frameworkpreset. Vul `exit 0` in bij **Build command** en `dist` bij **Build output directory**.
4. Publiceer zodra de site openbaar mag worden. Controleer de door Cloudflare getoonde URL, de navigatie en het formulier. Een wijziging op de gekoppelde productiebranch publiceert ook de bijgewerkte versie.

Zie ook de documentatie over [statische HTML](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/) en de [Git-koppeling](https://developers.cloudflare.com/pages/get-started/git-integration/).

## Offerteformulier

**Zonder koppeling** opent het formulier een e-mail aan elusionsites@gmail.com. De bezoeker controleert en verstuurt het bericht zelf. Is er geen e-mailapp beschikbaar, dan kan de bezoeker de aanvraag kopiëren.

**Actieve koppeling:** Formspree (https://formspree.io/f/xoewyqvp). Het formulier verstuurt aanvragen direct. Controleer in Formspree of e-mailnotificaties naar elusionsites@gmail.com gaan. De HTML en PDF van de privacyverklaring vermelden deze verwerking.

1. Stel bij je formulierdienst een formulier in dat aanvragen doorstuurt naar elusionsites@gmail.com. Verifieer het ontvangstadres als de dienst daarom vraagt.
2. Plak de openbare HTTPS-URL van het formulier tussen de aanhalingstekens in `dist/config.js` bij `window.ELUSION_FORM_ENDPOINT`. Houd privésleutels en wachtwoorden buiten de site.
3. De dienst moet een POST vanuit het domein van de website toestaan. De browser stuurt FormData met `name`, `company`, `email`, `phone`, `website`, `budget` en `message`. Het verzoek heeft de header `Accept: application/json`.
4. De website toont alleen een ontvangstbevestiging na een HTTP-status in het 2xx-bereik met een JSON-antwoord dat `{"ok":true}` of `{"success":true}` bevat. Bij een fout, een onduidelijk antwoord of een time-out na vijftien seconden blijven de invoervelden gevuld.
5. Test na het instellen met een herkenbare proefaanvraag. Controleer ook of deze werkelijk in de inbox aankomt. Met een lege configuratiewaarde schakel je terug naar de e-mailapp.

## Aanpassen en testen

- Bewerk teksten, diensten, contactgegevens en zoekmachinegegevens in `dist/index.html`. Bij een wijziging van het e-mailadres pas je ook het adres in `dist/studio.js` en de formulierdienst aan.
- In `dist/elusion.css` staan de kleuren, lettergroottes, afstanden en regels voor telefoon en tablet.
- In `dist/studio.js` staan de navigatie, lijntekeningen, stapteller, geluidsbediening en het offerteformulier.
- De sculptuur gebruikt WebGL 2 in `dist/sculpture.js`. Browsers zonder WebGL 2 kunnen de vorm berekenen via `dist/metal-worker.js`. De afbeelding in `dist/assets/chrome.webp` verschijnt tijdens het laden en als beide technieken ontbreken.
- Test via een lokale webserver om ook de achtergrondberekeningen te gebruiken. Start bijvoorbeeld vanuit de hoofdmap `python3 -m http.server 8000 --directory dist` en open [de lokale site](http://localhost:8000).
- De twee aangeleverde logo’s staan in `dist/assets`. De site laadt het lettertype Inter lokaal. De bijbehorende licentie staat in `Inter-OFL.txt`.

De bezoeker kan de sculptuur slepen of met de pijltjestoetsen draaien. Dubbelklikken of de Home-toets herstelt de stand. De pauzeknop stopt automatische bewegingen. Geluid staat standaard uit.

## Concept voor beoordeling
De privacyverklaring en algemene voorwaarden staan als HTML en PDF in dist. Controleer en wijzig steeds beide versies. De overeenkomst per klant blijft buiten deze map en buiten de openbare repository.

Vóór publicatie
- Bevestig wie de contractspartijen en privacyverantwoordelijken zijn. Controleer de bedrijfsnaam, rechtsvorm, zakelijke adresgegevens, KVK-nummer en zo nodig het btw-id. Leg bevoegdheden en toestemming vast. Laat de stukken juridisch nakijken.
- Controleer de feitelijke Cloudflare-instellingen voor statistieken, beveiliging en bewaartermijnen, de Gmail- en Formspree-afspraken (waaronder verwerkersvoorwaarden) en internationale doorgifte. Controleer de opslaginstellingen in Formspree en verwijder aanvragen zodra die niet meer nodig zijn. De historie van het gratis abonnement kan beperkt zichtbaar zijn zonder dat oudere inzendingen automatisch zijn verwijderd. Leg toestemming van een ouder of voogd voor het gebruik van Formspree vast als je jonger bent dan 18. Leg de taakverdeling, beperkte toegang en opschoning na zes maanden ook in de praktijk vast. Controleer de privacytekst opnieuw bij elke nieuwe dienst.
- Vervang de conceptvermelding en versiedatum pas na akkoord. Test de ontvanger van een eigen proefmail. Stuur de juiste versie van de voorwaarden als bijlage mee vóór de klant akkoord gaat.
