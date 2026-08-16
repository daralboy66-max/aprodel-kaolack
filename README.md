# Plateforme Moussa Fall — APRODEL — Kaolack 2027

Site public + tableau de bord équipe, avec base de données réelle (Supabase).

## 1. Créer la base de données (Supabase — gratuit)

1. Va sur https://supabase.com → crée un compte → **New project**.
2. Une fois le projet créé, ouvre l'onglet **SQL Editor** et exécute :

```sql
create table campaign_data (
  key text primary key,
  value jsonb,
  updated_at timestamptz default now()
);

alter table campaign_data enable row level security;

create policy "public read" on campaign_data
  for select using (true);

create policy "public write" on campaign_data
  for insert with check (true);

create policy "public update" on campaign_data
  for update using (true);
```

⚠️ Ces règles rendent la table lisible/modifiable par n'importe qui connaissant l'URL du projet — suffisant pour un MVP à usage restreint, mais à durcir avant une diffusion massive (voir section 4).

3. Va dans **Project Settings → API** : note l'**URL** du projet et la clé **anon public**.

## 2. Configurer le projet en local

```bash
npm install
cp .env.example .env
```

Édite `.env` et colle ton URL et ta clé Supabase.

```bash
npm run dev
```

Le site s'ouvre sur `http://localhost:5173`.

## 3. Déployer sur Vercel

1. Pousse ce projet sur un dépôt GitHub (crée un dépôt vide sur GitHub, puis :
   ```bash
   git init
   git add .
   git commit -m "Plateforme Moussa Fall - APRODEL - Kaolack 2027"
   git branch -M main
   git remote add origin <URL_DE_TON_DEPOT>
   git push -u origin main
   ```
2. Va sur https://vercel.com → **Add New Project** → importe ton dépôt GitHub.
3. Vercel détecte Vite automatiquement. Avant de cliquer sur "Deploy", ouvre **Environment Variables** et ajoute :
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Clique **Deploy**. En ~1 minute, le site est en ligne sur une URL `*.vercel.app`.
5. (Optionnel) Dans **Settings → Domains**, ajoute ton propre nom de domaine (ex. `moussafall2026.sn`).

## 4. Avant diffusion large — à faire

- **Code d'accès équipe** (`CODE_ACCES_EQUIPE` dans `src/App.jsx`) : change-le, et sache que c'est une protection légère côté navigateur, pas une vraie authentification. Pour une vraie protection, ajouter l'authentification Supabase (email/mot de passe) sur l'onglet Équipe.
- **Numéro WhatsApp** (`WHATSAPP_NUMERO` dans `src/App.jsx`) : déjà configuré avec le numéro de la campagne.
- **Règles Supabase** : si le site prend de l'ampleur, remplacer les policies ouvertes par une vraie authentification pour l'écriture.

## Structure du projet

```
src/
  App.jsx              → toute l'interface (site public + tableau de bord)
  lib/supabaseClient.js → connexion à la base de données
  main.jsx, index.css   → point d'entrée
```
