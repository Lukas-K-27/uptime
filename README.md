# UPTIME

![UPTIME](docs/preview.png)

Browserbasierte Echtzeit-Simulation zur Systemverfügbarkeit. Eingehende Anfragen müssen
klassifiziert werden: schädliche abwehren, legitime durchlassen. Den Abschluss bildet ein
Lastszenario mit gezielten Angriffen.

## Technik

- HTML5 Canvas und JavaScript (ES-Module), ohne Frameworks und ohne Build-Schritt
- Feste Zeichenfläche von 1280 × 720, auflösungsunabhängig skaliert
- Keine externen Anfragen, keine Cookies, kein Tracking; lokal gespeichert wird nur der Bestwert
- Content-Security-Policy, die ausschließlich eigene Ressourcen zulässt

## Aufbau

```
index.html        Seite und Auswertung
style.css         Gestaltung der HTML-Elemente
js/main.js        Initialisierung, Spielschleife, Zustandswechsel
js/level.js       Spiellogik, Kollisionen, Lastszenario
js/entities.js    Darstellung der Spielobjekte
js/scene.js       Animierte Hintergründe
js/screens.js     HUD, Menüs, Übergänge
js/end.js         Auswertung
js/themes.js      Szenarien: Begriffe, Gegner, Hintergrund
```

## Parameter

| Parameter | Bedeutung | Beispiel |
|---|---|---|
| `firma` | Angezeigter Name | `?firma=Beispiel+GmbH` |
| `thema` | Szenario, siehe unten | `&thema=stromnetz` |

Kurzform: `/stromnetz/Beispiel-GmbH` (Weiterleitung in `vercel.json`).

## Szenarien

| Thema | Was geschützt wird | Endgegner |
|---|---|---|
| `it` | Server im Rechenzentrum | Botnet |
| `technik` | Elektrische Anlage | Gewitter |
| `buero` | Büro | Spamwelle |
| `stromnetz` | Umspannwerk | Gewitter |
| `verwaltung` | Fachverfahren einer Verwaltung | Ransomware |
| `telefonnetz` | Netzknoten | Bagger |

## Lokal starten

```
python -m http.server 8000
```

## Lizenz

Code unter MIT-Lizenz. Schriften (Inter, Inter Tight, Press Start 2P) unter der SIL Open Font License, siehe `fonts/`.
