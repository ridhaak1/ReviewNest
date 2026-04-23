<div align="center">
  <img src="public/mainlogo.png" alt="ReviewNest Logo" width="180" />
  <h1>ReviewNest</h1>
  <p>Beheer al je online reviews op één plek — dashboard, alerts en rapporten voor lokale ondernemers.</p>

![React](https://img.shields.io/badge/React_19-61DAFB?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)

</div>

---

## Schermafbeeldingen

### Landingspagina

![Home](src/assets/homeScreen.png)

### Dashboard

![Dashboard](src/assets/dashboardScreen.png)

### Reviews beheren

![Reviews](src/assets/reviewsScreen.png)

---

## Wat is ReviewNest?

ReviewNest is een **full-stack SaaS-platform** waarmee restauranthouders, hoteliers en lokale ondernemers hun online reviews van meerdere platforms (Google, Facebook, …) op één centrale plek kunnen beheren. Het systeem detecteert automatisch negatieve beoordelingen, stuurt e-mailmeldingen en genereert wekelijkse en maandelijkse reputatierapporten.

---

## Functies

| Functie                    | Beschrijving                                                                       |
| -------------------------- | ---------------------------------------------------------------------------------- |
| **Reviewbeheer**           | Filteren, sorteren en zoeken op platform, rating, datum en antwoordstatus          |
| **Analytics dashboard**    | Gemiddelde rating, sentimentverdeling, platform-breakdown en dagelijkse activiteit |
| **Negatieve review alert** | Automatische e-mail bij rating ≤ 2                                                 |
| **Geplande rapporten**     | Wekelijkse en maandelijkse reputatierapporten via e-mail                           |
| **Reageren op reviews**    | Antwoord schrijven vanuit het platform                                             |
| **Google OAuth**           | Koppel je Google Business-profiel via OAuth 2.0                                    |
| **Plansysteem**            | 3 plannen (Starter / Growth / Pro) met server-side afgedwongen limieten            |
| **Reviewsimulator**        | Testomgeving voor het aanmaken van nep-reviews                                     |
| **Responsief design**      | Werkt op desktop en mobiel                                                         |
| **Meertalig**              | Nederlands, Frans en Engels                                                        |

---

## Tech stack

**Frontend**

- React 19 + TypeScript + Vite
- TailwindCSS
- React Router v7
- Axios + i18next

**Backend**

- Node.js + Express 5 + TypeScript
- MongoDB + Mongoose
- JWT-authenticatie via httpOnly cookies
- bcryptjs, express-rate-limit, node-cron, Nodemailer

**Externe integraties**

- Google Business Profile API (OAuth 2.0)

---

## Projectstructuur

```
ReviewNest/
├── src/                        # Frontend (React + TypeScript)
│   ├── pages/                  # Dashboard, Reviews, Analytics, Settings, …
│   ├── components/             # Herbruikbare UI-componenten
│   ├── context/                # Auth context
│   └── lib/                    # Axios instance
│
└── backend/
    └── src/
        ├── routes/             # API-endpoints
        ├── models/             # MongoDB-schema's
        ├── services/           # Businesslogica (alerts, e-mail, scheduler)
        ├── middleware/         # Auth, errorHandler
        ├── jobs/               # Achtergrondtaak review-synchronisatie
        └── controllers/        # Google OAuth controller
```

---

## Lokaal opstarten

### Vereisten

- Node.js ≥ 18
- MongoDB (lokaal of Atlas)

### 1. Clone de repository

```bash
git clone https://github.com/ridhaak1/ReviewNest.git
cd ReviewNest
```

### 2. Frontend installeren

```bash
npm install
```

Maak een `.env` bestand aan in de root:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Backend installeren

```bash
cd backend
npm install
```

Maak een `backend/.env` bestand aan:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/reviewnest
JWT_SECRET=jouw_geheime_sleutel
CLIENT_URL=http://localhost:5173

EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=jouw@email.com
EMAIL_PASS=jouw_wachtwoord

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:5000/api/google/callback
```

### 4. Starten

```bash
# Backend (vanuit /backend)
npm run dev

# Frontend (vanuit root)
npm run dev
```

De app is beschikbaar op `http://localhost:5173`.

---

## Beveiliging

- Wachtwoorden gehasht met **bcrypt** via Mongoose pre-save hook
- JWT opgeslagen in **httpOnly cookies** (niet toegankelijk via JavaScript)
- **Rate limiting**: 5 loginpogingen/15 min, 5 registraties/uur per IP
- Input-validatie op alle API-endpoints
- CORS geconfigureerd op basis van `CLIENT_URL`

---

## Projectstatus

MVP — volledig functioneel als lokale applicatie. Betalingsverwerking (Stripe) en extra platforms (Yelp, TripAdvisor, Booking.com) zijn gepland voor een volgende fase.
