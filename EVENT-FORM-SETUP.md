# 🎫 Event Formulier - Complete Setup Guide

## 📧 HOE JE FORM DATA ONTVANGT - 3 OPTIES

### **OPTIE 1: FormSubmit.co (GRATIS & MAKKELIJKST)** ⭐ AANGERADEN

FormSubmit stuurt form data direct naar je email, **zonder backend code**.

**Setup:**
1. Open `customform.js`
2. Vervang deze regel:
```javascript
endpoint: 'https://example.com/api/events',
```

Met:
```javascript
endpoint: 'https://formsubmit.co/jouw-email@heerlendoen.com',
```

3. **Eerste keer**: Bij eerste submit krijg je een bevestigingsmail. Klik op de link.
4. **Klaar!** Alle form submissions komen in je inbox.

**Voordelen:**
✅ 100% gratis
✅ Geen code nodig
✅ Direct naar email
✅ Spam bescherming
✅ Bestandsuploads werken

**Nadelen:**
❌ Je ziet FormSubmit URL in network tab
❌ Beperkte customization

**Extra features** (optioneel, voeg toe aan formData):
```javascript
formData.append('_next', 'https://jouwsite.com/bedankt'); // Redirect after submit
formData.append('_captcha', 'false'); // Disable captcha
formData.append('_template', 'table'); // Nice email formatting
```

---

### **OPTIE 2: Zapier/Make (AUTOMATION)** 🔧

Verbind je form met Google Sheets, Airtable, Notion, etc.

**Setup:**
1. Maak een Zapier account (gratis tier beschikbaar)
2. Create een nieuwe Zap:
   - Trigger: **Webhooks by Zapier** → Catch Hook
   - Je krijgt een webhook URL: `https://hooks.zapier.com/hooks/catch/xxxxx/yyyyy/`

3. In `customform.js`:
```javascript
endpoint: 'https://hooks.zapier.com/hooks/catch/xxxxx/yyyyy/',
```

4. Voeg **Actions** toe in Zapier:
   - Stuur email via Gmail
   - Voeg toe aan Google Sheets
   - Notify via Slack
   - etc.

**Voordelen:**
✅ Automatisch opslaan in Google Sheets/Airtable
✅ Email notifications
✅ Kan naar meerdere plekken tegelijk
✅ Workflows en filters

**Nadelen:**
❌ Gratis tier = 100 tasks/maand
❌ Iets complexer om op te zetten

**Alternative:** Make.com (Integromat) - vergelijkbaar maar andere pricing

---

### **OPTIE 3: Eigen Backend** 💻

Als je volledige controle wilt.

**A) Node.js + Nodemailer (Email)**

```javascript
// server.js (voorbeeld)
const express = require('express');
const multer = require('multer');
const nodemailer = require('nodemailer');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.post('/api/events', upload.fields([
  { name: 'mainImage', maxCount: 1 },
  { name: 'extraImage', maxCount: 1 }
]), async (req, res) => {
  const {
    eventName,
    eventDate,
    eventTime,
    location,
    shortDescription,
    ticketInfo,
    category
  } = req.body;

  // Email configuratie
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'jouw-email@gmail.com',
      pass: 'app-specific-password'
    }
  });

  await transporter.sendMail({
    from: 'jouw-email@gmail.com',
    to: 'events@heerlendoen.com',
    subject: `Nieuw evenement: ${eventName}`,
    html: `
      <h2>Nieuw Evenement Inzending</h2>
      <p><strong>Naam:</strong> ${eventName}</p>
      <p><strong>Datum:</strong> ${eventDate}</p>
      <p><strong>Tijd:</strong> ${eventTime}</p>
      <p><strong>Locatie:</strong> ${location}</p>
      <p><strong>Beschrijving:</strong> ${shortDescription}</p>
      <p><strong>Tickets:</strong> ${ticketInfo}</p>
      <p><strong>Categorie:</strong> ${category}</p>
    `,
    attachments: [
      { path: req.files.mainImage[0].path }
    ]
  });

  res.json({ success: true });
});

app.listen(3001);
```

**B) PHP (traditioneel)**

```php
<?php
// events.php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $eventName = $_POST['eventName'];
    $eventDate = $_POST['eventDate'];
    // etc...

    $to = 'events@heerlendoen.com';
    $subject = 'Nieuw evenement: ' . $eventName;

    $message = "
        <h2>Nieuw Evenement</h2>
        <p><strong>Naam:</strong> $eventName</p>
        <p><strong>Datum:</strong> $eventDate</p>
    ";

    $headers = "Content-type: text/html\r\n";

    mail($to, $subject, $message, $headers);

    echo json_encode(['success' => true]);
}
?>
```

In `customform.js`:
```javascript
endpoint: 'https://jouwdomain.com/events.php',
```

**C) Firebase/Supabase (Database)**

```javascript
// In customform.js, vervang de fetch met:
import { initializeApp } from 'firebase/app';
import { getFirestore, addDoc, collection } from 'firebase/firestore';

const db = getFirestore();

await addDoc(collection(db, 'events'), {
  eventName: eventNameInput.value,
  eventDate: eventDateInput.value,
  // ... rest of data
  createdAt: new Date()
});
```

---

## 🎯 WELKE OPTIE KIEZEN?

| Situatie | Beste Keuze |
|----------|------------|
| Je wilt alleen emails ontvangen | **FormSubmit** ⭐ |
| Je wilt opslaan in Google Sheets | **Zapier/Make** |
| Je wilt een eigen dashboard bouwen | **Firebase/Supabase** |
| Je hebt al een backend | **Eigen API** |
| Budget = €0 | **FormSubmit** |

---

## 📝 FORM HTML VOOR WEBFLOW EMBED

Plaats dit in een **Embed element** in Webflow:

```html
<!-- EVENT INZENDING FORMULIER -->
<div class="custom-form-wrapper">
  <h2 class="custom-form-title">Nieuw evenement indienen</h2>
  <p class="custom-form-subtitle">Vul alle velden in om jouw evenement aan te melden voor Heerlen Doen Live.</p>

  <form id="customForm" class="custom-form">

    <!-- Naam evenement -->
    <div class="form-field">
      <label for="eventName" class="form-label required">Naam evenement</label>
      <input
        type="text"
        id="eventName"
        name="eventName"
        class="form-input"
        placeholder="Bijv. Zomerfestival Heerlen 2025"
      >
      <span class="field-error"></span>
    </div>

    <!-- Datum evenement -->
    <div class="form-field">
      <label for="eventDate" class="form-label required">Datum evenement</label>
      <input
        type="date"
        id="eventDate"
        name="eventDate"
        class="form-input"
      >
      <span class="field-error"></span>
    </div>

    <!-- Tijd -->
    <div class="form-field">
      <label for="eventTime" class="form-label required">Start- en eindtijd</label>
      <input
        type="text"
        id="eventTime"
        name="eventTime"
        class="form-input"
        placeholder="Bijv. 19:00 - 23:00"
      >
      <span class="field-error"></span>
    </div>

    <!-- Locatie -->
    <div class="form-field">
      <label for="eventLocation" class="form-label required">Locatie</label>
      <input
        type="text"
        id="eventLocation"
        name="eventLocation"
        class="form-input"
        placeholder="Bijv. Parkstad Limburg Theaters"
      >
      <span class="field-error"></span>
    </div>

    <!-- Hoofdafbeelding -->
    <div class="form-field">
      <label for="mainImage" class="form-label required">Hoofdafbeelding</label>
      <input
        type="file"
        id="mainImage"
        name="mainImage"
        class="form-file-input"
        accept="image/jpeg,image/jpg,image/png,image/webp"
      >
      <span class="file-info">Alleen afbeeldingen (max 5MB)</span>
      <span class="field-error"></span>
    </div>

    <!-- Korte beschrijving -->
    <div class="form-field">
      <label for="shortDesc" class="form-label required">Korte beschrijving</label>
      <textarea
        id="shortDesc"
        name="shortDescription"
        class="form-textarea"
        placeholder="Korte aantrekkelijke beschrijving (max 200 tekens)"
        maxlength="200"
        style="min-height: 80px;"
      ></textarea>
      <span class="field-error"></span>
    </div>

    <!-- Uitgebreide beschrijving -->
    <div class="form-field">
      <label for="longDesc" class="form-label">Uitgebreide beschrijving (optioneel)</label>
      <textarea
        id="longDesc"
        name="longDescription"
        class="form-textarea"
        placeholder="Vertel meer over het evenement, programma, artiesten, etc."
      ></textarea>
      <span class="field-error"></span>
    </div>

    <!-- Ticket informatie -->
    <div class="form-field">
      <label for="ticketInfo" class="form-label required">Ticket informatie</label>
      <input
        type="text"
        id="ticketInfo"
        name="ticketInfo"
        class="form-input"
        placeholder="Bijv. Gratis of €15 via ticketmaster.nl"
      >
      <span class="field-error"></span>
    </div>

    <!-- Categorie -->
    <div class="form-field">
      <label for="category" class="form-label required">Categorie</label>
      <select id="category" name="category" class="form-select">
        <option value="">Selecteer een categorie</option>
        <option value="Muziek">Muziek</option>
        <option value="Festival">Festival</option>
        <option value="Sport">Sport</option>
        <option value="Theater">Theater</option>
        <option value="Cultuur">Cultuur</option>
        <option value="Food & Drinks">Food & Drinks</option>
        <option value="Familie">Familie</option>
        <option value="Anders">Anders</option>
      </select>
      <span class="field-error"></span>
    </div>

    <!-- Extra foto -->
    <div class="form-field">
      <label for="extraImage" class="form-label">Extra foto (optioneel)</label>
      <input
        type="file"
        id="extraImage"
        name="extraImage"
        class="form-file-input"
        accept="image/jpeg,image/jpg,image/png,image/webp"
      >
      <span class="file-info">Alleen afbeeldingen (max 5MB)</span>
      <span class="field-error"></span>
    </div>

    <!-- Instagram link -->
    <div class="form-field">
      <label for="instagram" class="form-label">Instagram link (optioneel)</label>
      <input
        type="url"
        id="instagram"
        name="instagram"
        class="form-input"
        placeholder="https://instagram.com/jouw-event"
      >
      <span class="field-error"></span>
    </div>

    <!-- Website link -->
    <div class="form-field">
      <label for="website" class="form-label">Website link (optioneel)</label>
      <input
        type="url"
        id="website"
        name="website"
        class="form-input"
        placeholder="https://jouw-event.nl"
      >
      <span class="field-error"></span>
    </div>

    <!-- Facebook link -->
    <div class="form-field">
      <label for="facebook" class="form-label">Facebook link (optioneel)</label>
      <input
        type="url"
        id="facebook"
        name="facebook"
        class="form-input"
        placeholder="https://facebook.com/jouw-event"
      >
      <span class="field-error"></span>
    </div>

    <!-- Submit Button -->
    <button type="submit" id="formSubmit" class="form-submit">
      Evenement indienen
    </button>

  </form>
</div>
```

---

## 🚀 SNELLE START (5 MINUTEN)

1. **Voeg CSS toe** (Webflow Project Settings → Custom Code → HEAD):
```html
<link rel="stylesheet" href="http://localhost:3000/customform.css">
```

2. **Voeg JavaScript toe** (Webflow Project Settings → Custom Code → FOOTER):
```html
<script src="http://localhost:3000/customform.js"></script>
```

3. **Pas endpoint aan** in `customform.js`:
```javascript
endpoint: 'https://formsubmit.co/jouw-email@heerlendoen.com',
```

4. **Plaats HTML** in Webflow Embed element (zie boven)

5. **Test!** Eerste submission → bevestig email → klaar!

---

## ✅ Wat je ontvangt per submission:

**Email bevat:**
- Naam evenement
- Datum & Tijd
- Locatie
- Beschrijvingen
- Ticket info
- Categorie
- Social media links
- Afbeeldingen (als attachments)

**FormData fields:**
```
eventName: "Zomerfestival 2025"
eventDate: "2025-07-15"
eventTime: "19:00 - 23:00"
location: "Parkstad Theaters"
shortDescription: "Het grootste zomerfestival van Limburg..."
longDescription: "Uitgebreide tekst..."
ticketInfo: "€25 via ticketmaster.nl"
category: "Muziek"
instagram: "https://instagram.com/..."
website: "https://..."
facebook: "https://..."
mainImage: [File]
extraImage: [File]
```

---

## 🎨 Klaar om te gebruiken!

Je event form is production-ready met:
✅ Volledige validatie
✅ File uploads
✅ Character counter (200 tekens)
✅ Date validation (moet in toekomst zijn)
✅ URL validation
✅ Responsive design
✅ Loading states
✅ Success/error messages

Veel succes! 🚀
