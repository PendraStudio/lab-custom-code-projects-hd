# Webflow Live Editor ⚡

Een visuele HTML/CSS editor die je live in je Webflow site kunt gebruiken om snel te experimenteren en bouwen.

## Features

✨ **Live HTML/CSS Editor** - Schrijf code en zie direct het resultaat
🎨 **Visual Preview** - Real-time preview van je HTML en CSS
💾 **Auto-save** - Je code wordt automatisch opgeslagen in localStorage
🎯 **Draggable & Resizable** - Versleep en verander de grootte van de editor
⌨️ **Keyboard Shortcuts** - `Ctrl+Shift+E` om de editor te openen/sluiten
📱 **Responsive** - Werkt ook op kleinere schermen

## Installatie

1. **Start de localhost server:**

```bash
npm start
```

Je ziet dan:
```
🚀 Webflow Editor Server running at http://localhost:3000
📝 Add this to your Webflow custom code:
   <script src="http://localhost:3000/webflow-editor.js"></script>
```

2. **Voeg toe aan Webflow:**

   - Ga naar je Webflow project
   - Klik op **Project Settings** (⚙️)
   - Ga naar **Custom Code**
   - Plak dit in de **Footer Code** sectie:

   ```html
   <script src="http://localhost:3000/webflow-editor.js"></script>
   ```

3. **Publish en test:**

   - Klik op **Publish** (of preview)
   - De editor verschijnt rechtsonder op je pagina
   - Start met coderen! 🎉

## Gebruik

### Editor Tabs

- **HTML Tab** - Schrijf je HTML code
- **CSS Tab** - Schrijf je CSS styling
- **Preview Tab** - Zie je live resultaat

### Controls

- **Clear** - Wist alle code (met confirmatie)
- **Minimize** - Minimaliseer de editor (−/+)
- **Close** - Sluit de editor (× knop of `Ctrl+Shift+E`)

### Tips

1. **Auto-save**: Je code wordt automatisch opgeslagen, zelfs als je de pagina refresht
2. **Draggable**: Sleep de editor aan de header naar een andere positie
3. **Resizable**: Sleep aan de hoeken om de editor groter/kleiner te maken
4. **Keyboard shortcut**: Druk `Ctrl+Shift+E` (of `Cmd+Shift+E` op Mac) om de editor te togglen

## Voorbeeld Code

Bij het opstarten zie je direct een voorbeeld. Je kunt ook deze code proberen:

### HTML
```html
<div class="card">
  <h2>Mijn Card</h2>
  <p>Dit is een voorbeeld card met gradient</p>
  <button>Click me!</button>
</div>
```

### CSS
```css
.card {
  max-width: 400px;
  padding: 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  color: white;
  box-shadow: 0 10px 40px rgba(0,0,0,0.2);
}

.card h2 {
  margin: 0 0 15px 0;
}

.card button {
  margin-top: 20px;
  padding: 10px 20px;
  background: white;
  color: #667eea;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.card button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0,0,0,0.2);
}
```

## Troubleshooting

### Editor verschijnt niet?

1. Check of de localhost server draait (`npm start`)
2. Check de browser console voor errors
3. Zorg dat je de Webflow site preview bekijkt (niet de designer)

### CORS errors?

De server is al geconfigureerd met CORS headers. Als je toch errors ziet, check of de URL klopt: `http://localhost:3000/webflow-editor.js`

### Code verdwijnt?

De code wordt opgeslagen in localStorage. Als je de browser cache leegt, verdwijnt de code ook. Gebruik de export functie om belangrijke code te bewaren.

## Development

De editor bestaat uit 3 files:

- `server.js` - Localhost server met CORS support
- `webflow-editor.js` - De volledige editor interface
- `package.json` - NPM configuratie

Je kunt de `webflow-editor.js` naar wens aanpassen voor je eigen workflow.

## License

MIT - Gebruik het zoals je wilt! 🚀
