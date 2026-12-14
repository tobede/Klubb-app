# VeloMates

*Starkare tillsammans.*

En enkel klubbapp (PWA) för pass, anmälningar, nyheter och medlemmar. Byggd med React + Vite och Supabase.
Installeras från webbläsaren: "Lägg till på hemskärmen" i Safari eller Chrome.

## Vad som finns

- Registrering och inloggning med e-post och lösenord direkt i appen
- Hem: nästa pass, kommande pass och "Mina pass", senaste nyheterna
- Kalender med veckoremsa och filter på typ
- Pass: plats som öppnas i Google Maps, rutt från klubbens ruttlista, "Mer info", Kommer / Kommer inte, tempogrupper, lista över vilka som kommer
- Ledare kan skapa, ändra och ta bort pass och skriva nyheter i appen
- Medlemslista, admin kan göra någon till ledare
- Profil med egen bild (standardbild annars), namn och vanlig tempogrupp
- Ljust och mörkt läge

Roller: den **första** som loggar in blir admin. Alla andra blir medlemmar tills en admin ändrar dem under Medlemmar.

## 1. Sätt upp Supabase (en gång)

1. Skapa ett gratis konto på https://supabase.com och ett nytt projekt (region: Stockholm/eu-north-1 om det finns).
2. Gå till **SQL Editor -> New query**, klistra in hela `supabase/migrations/0001_init.sql` och tryck **Run**.
3. Kör `supabase/migrations/0002_grants.sql` på samma sätt.
4. (Valfritt) Kör `supabase/seed_rundor.sql` på samma sätt för att lägga in klubbens 130 rutter.
5. Gå till **Authentication -> URL Configuration**:
   - *Site URL*: adressen där appen ligger, t.ex. `https://klubbapp.vercel.app`
   - *Redirect URLs*: lägg till samma adress och `http://localhost:5173`
6. Hämta **Project URL** och **anon public key** under **Project Settings -> API**.

Obs: gratisprojekt pausas efter 7 dagar utan aktivitet. Logga in i appen ibland, eller väck projektet i Supabase.

## 2. Kör lokalt

```bash
npm install
cp .env.example .env   # fyll i värdena från steg 1.5
npm run dev
```

## 3. Publicera på Vercel (gratis)

1. Logga in på https://vercel.com med GitHub och välj **Add New -> Project -> klubbapp**.
2. Supabase-adressen och den publika nyckeln ligger redan i `.env.production`, så inga miljövariabler behövs.
3. Tryck **Deploy**. Varje push till `main` publiceras automatiskt.
4. Lägg in Vercel-adressen som Site URL i Supabase (steg 1.5).

Alternativ: [Percher](https://percher.app) läser `percher.toml` och bygger appen själv.

I Supabase: stäng av **Authentication -> Sign In / Providers -> Email -> Confirm email**, så kan medlemmar skapa konto direkt utan mejl.

## Senare

- Pushnotiser (på iPhone fungerar de bara när appen är tillagd på hemskärmen, iOS 16.4+)
- Kommentarer på pass
- Import av fler rutter direkt i appen
