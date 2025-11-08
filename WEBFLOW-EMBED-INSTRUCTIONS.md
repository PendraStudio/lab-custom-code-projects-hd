# 📝 Custom Form - Webflow Installatie

## Stap 1: Voeg CSS toe aan je Webflow project

Ga naar **Project Settings → Custom Code → Head Code** en plak:

```html
<link rel="stylesheet" href="http://localhost:3000/customform.css">
```

---

## Stap 2: Voeg JavaScript toe aan je Webflow project

Ga naar **Project Settings → Custom Code → Footer Code** en plak:

```html
<script src="http://localhost:3000/customform.js"></script>
```

---

## Stap 3: Plaats de HTML in een Embed element

1. Sleep een **Embed** element naar je Webflow pagina
2. Plak de volgende HTML code:

```html
<!-- CUSTOM CONTACT FORM -->
<div class="custom-form-wrapper">
  <!-- Form Title -->
  <h2 class="custom-form-title">Neem contact op</h2>
  <p class="custom-form-subtitle">Vul het formulier in en we nemen zo snel mogelijk contact met je op.</p>

  <!-- Form -->
  <form id="customForm" class="custom-form">

    <!-- Naam -->
    <div class="form-field">
      <label for="formName" class="form-label required">Naam</label>
      <input
        type="text"
        id="formName"
        name="name"
        class="form-input"
        placeholder="Jouw naam"
        autocomplete="name"
      >
      <span class="field-error"></span>
    </div>

    <!-- E-mail -->
    <div class="form-field">
      <label for="formEmail" class="form-label required">E-mailadres</label>
      <input
        type="email"
        id="formEmail"
        name="email"
        class="form-input"
        placeholder="jouw@email.com"
        autocomplete="email"
      >
      <span class="field-error"></span>
    </div>

    <!-- Onderwerp -->
    <div class="form-field">
      <label for="formSubject" class="form-label required">Onderwerp</label>
      <select id="formSubject" name="subject" class="form-select">
        <option value="">Selecteer een onderwerp</option>
        <option value="Design">Design</option>
        <option value="Development">Development</option>
        <option value="Other">Anders</option>
      </select>
      <span class="field-error"></span>
    </div>

    <!-- Bericht -->
    <div class="form-field">
      <label for="formMessage" class="form-label required">Bericht</label>
      <textarea
        id="formMessage"
        name="message"
        class="form-textarea"
        placeholder="Vertel ons over je project..."
      ></textarea>
      <span class="field-error"></span>
    </div>

    <!-- Bestand Upload -->
    <div class="form-field">
      <label for="formFile" class="form-label">Bestand uploaden (optioneel)</label>
      <input
        type="file"
        id="formFile"
        name="file"
        class="form-file-input"
        accept="image/jpeg,image/jpg,image/png"
      >
      <span class="file-info">Alleen .jpg en .png bestanden (max 5MB)</span>
      <span class="field-error"></span>
    </div>

    <!-- Submit Button -->
    <button type="submit" id="formSubmit" class="form-submit">
      Verstuur
    </button>

  </form>
</div>
```

---

## Stap 4: Configureer je endpoint

Open `customform.js` en pas de CONFIG aan:

```javascript
const CONFIG = {
  // Vervang met jouw eigen endpoint
  endpoint: 'https://jouwdomain.com/api/contact',

  // Pas e-mailadressen aan
  emailMapping: {
    'Design': 'design@jouwdomain.com',
    'Development': 'dev@jouwdomain.com',
    'Other': 'info@jouwdomain.com'
  },

  // File settings (optioneel aanpassen)
  allowedFileTypes: ['image/jpeg', 'image/jpg', 'image/png'],
  maxFileSize: 5 * 1024 * 1024 // 5MB
};
```

---

## Stap 5: Publish en test!

1. Zorg dat `npm start` draait in je terminal
2. Publish je Webflow site
3. Test het formulier

---

## 📦 Data die naar je endpoint wordt gestuurd

Het formulier stuurt een `FormData` object met:

```javascript
{
  name: "Naam van gebruiker",
  email: "user@email.com",
  subject: "Design",
  message: "Bericht tekst...",
  recipient: "design@mysite.com", // Dynamisch gekozen
  file: [File object] // Optioneel
}
```

---

## ✨ Features

✅ Real-time validatie
✅ Moderne, responsive design
✅ File upload met validatie
✅ Dynamische e-mail routing
✅ Loading states & animaties
✅ Success/Error messages
✅ Auto-reset na verzenden

---

## 🎨 Styling aanpassen

Je kunt de kleuren en styling aanpassen in `customform.css`:

- Primary color: `#667eea` (paars)
- Error color: `#ff4757` (rood)
- Success color: `#155724` (groen)

Zoek naar deze kleuren in de CSS en vervang ze met jouw brand colors!

---

## 🚀 Klaar om te gebruiken!

Je custom form is nu live op je Webflow site met localhost development support!
