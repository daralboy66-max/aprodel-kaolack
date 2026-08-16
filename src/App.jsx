import React, { useState, useEffect, useCallback } from "react";
import {
  Home,
  LayoutDashboard,
  MessageCircle,
  MapPin,
  Clock,
  CheckCircle2,
  Circle,
  Send,
  Calendar,
  Megaphone,
  ArrowRight,
  Lock,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { getValue, setValue } from "./lib/supabaseClient";

// ---------- Config à personnaliser ----------
const WHATSAPP_NUMERO = "221772706140";
const CODE_ACCES_EQUIPE = "APRODEL2027"; // ⚠️ à changer — protection légère, pas une vraie sécurité
const LOGO_APRODEL = "https://aprodel.net/wp-content/uploads/2025/09/logo-aprodel-bon.png";

// Liste officielle des quartiers de la commune de Kaolack, groupés par zone
// Source : Plan d'Action de Réinstallation PROMOVILLES / BAD, commune de Kaolack, 2022
const QUARTIERS = [
  // Zone 1
  "Boustane 1", "Boustane 2", "Sara Ndiougary", "HLM Sara", "Nimzatt",
  // Zone 2
  "Diamaguène", "Parcelles Assainies", "Fass Camp des Gardes", "Darou Salam Diamaguène Ext.",
  // Zone 3
  "Ndargoundaw", "Ndangane", "Abattoirs", "Léona Centre", "Léona Escale", "Darou Salam Ndangane",
  // Zone 4
  "Dialègne 1", "Dialègne 2", "Mbaba 1", "Mbaba 2", "Médina Baye",
  // Zone 5
  "Tabaya", "Tabangoye", "Kassaville", "Ndorong",
  // Zone 6
  "Thioffack", "Gawane", "Sam", "Ngane Saër",
  // Zone 7
  "Sadaga", "Keur Maloum", "Touba Ndorong Extension",
  // Zone 8
  "Bongré", "Peulga", "Kasnack", "Koundam",
  // Zone 9
  "Sing-Sing", "Kabatoki", "Lyndiane",
  // Zone 10
  "Darou Ridwane", "Sama Moussa", "Fass Ridwane", "Ngadé",
  // Hors zonage / non listé
  "Autre",
];
const CATEGORIES = ["Voirie / Routes", "Éclairage public", "Emploi / Formation", "Actes administratifs", "Eau", "Autre"];
const PRIORITES = ["Voirie", "Éclairage", "Eau", "Emploi", "Santé"];

const niveauColor = (n) => (n > 25 ? "#B4432F" : n > 10 ? "#C97A2B" : "#2F6B4F");

function Cachet({ className = "" }) {
  return (
    <div
      className={`select-none pointer-events-none flex items-center justify-center rounded-full border-2 text-center leading-none ${className}`}
      style={{ borderColor: "#2F6B4F", color: "#2F6B4F", transform: "rotate(-9deg)", fontFamily: "'Space Grotesk', sans-serif" }}
    >
      <span>
        <span className="block text-[9px] tracking-[0.2em] font-semibold">MVP RÉEL</span>
        <span className="block text-[7px] tracking-[0.15em] mt-0.5">KAOLACK · 2027</span>
      </span>
    </div>
  );
}

// ---------- SITE PUBLIC ----------
function SitePublic({ votes, addVote, signalements, addSignalement, loading }) {
  const [stage, setStage] = useState("categorie"); // categorie | quartier | details | envoi | fini
  const [categorie, setCategorie] = useState(null);
  const [quartier, setQuartier] = useState(null);
  const [texte, setTexte] = useState("");
  const [nom, setNom] = useState("");
  const [ref, setRef] = useState("");
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [voted, setVoted] = useState([]);

  const reset = () => {
    setStage("categorie");
    setCategorie(null);
    setQuartier(null);
    setTexte("");
    setNom("");
    setRef("");
  };

  const soumettre = async () => {
    if (!texte.trim()) return;
    setEnvoiEnCours(true);
    const n = String(Date.now()).slice(-4);
    await addSignalement({ categorie, quartier, texte: texte.trim(), nom: nom.trim() || "Anonyme", ref: n });
    setRef(n);
    setStage("fini");
    setEnvoiEnCours(false);
  };

  const vote = async (p) => {
    if (voted.includes(p)) return;
    setVoted((v) => [...v, p]);
    await addVote(p);
  };

  return (
    <div className="max-w-3xl mx-auto px-5 py-10 md:py-14">
      <div className="mb-2 text-xs tracking-[0.25em] font-semibold" style={{ color: "#C97A2B" }}>
        APRODEL · CANDIDAT À LA MAIRIE 2027
      </div>
      <h1 className="text-4xl md:text-5xl font-semibold leading-[1.05] mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#1B2A6B" }}>
        Kaolack, ville de demain.
      </h1>
      <p className="text-sm font-medium mb-5 italic" style={{ fontFamily: "'Source Serif 4', serif", color: "#C97A2B" }}>
        « Une vision du développement endogène »
      </p>
      <p className="text-lg mb-8 max-w-xl" style={{ fontFamily: "'Source Serif 4', serif", color: "#3A362F" }}>
        Signalez un problème de votre quartier ou donnez votre priorité — c'est transmis en direct à l'équipe de Moussa Fall.
      </p>

      <div className="flex flex-wrap gap-3 mb-10">
        <a
          href={`https://wa.me/${WHATSAPP_NUMERO}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-semibold focus:outline-none focus-visible:ring-2"
          style={{ background: "#2F6B4F", color: "#fff" }}
        >
          <MessageCircle size={16} /> Discuter sur WhatsApp
        </a>
        <div className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm" style={{ background: "#F1EBDD", color: "#8A8375" }}>
          <Calendar size={16} /> Prochaine rencontre : Sam. 21 août, marché de Léona
        </div>
      </div>

      {/* Priorités */}
      <div className="rounded-lg p-5 mb-6" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
        <div className="flex items-center gap-2 mb-3">
          <Megaphone size={18} color="#1B2A6B" />
          <div className="font-semibold" style={{ color: "#1B2A6B" }}>Votre priorité pour Kaolack</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {PRIORITES.map((p) => {
            const on = voted.includes(p);
            const count = votes[p] || 0;
            return (
              <button
                key={p}
                onClick={() => vote(p)}
                disabled={on}
                className="px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 disabled:cursor-default"
                style={on ? { background: "#2F6B4F", color: "#fff" } : { background: "#FAF7F1", color: "#3A362F", border: "1px solid #D8D1C2" }}
              >
                {p} <span style={{ opacity: 0.7 }}>({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Signalement — mini widget conversationnel */}
      <div className="rounded-lg overflow-hidden" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
        <div className="px-4 py-3" style={{ background: "#1B2A6B" }}>
          <div className="text-sm font-semibold text-white">Signaler un problème</div>
        </div>
        <div className="p-4">
          {stage === "categorie" && (
            <>
              <p className="text-sm mb-3" style={{ color: "#5A554A" }}>De quoi s'agit-il ?</p>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => { setCategorie(c); setStage("quartier"); }}
                    className="text-left text-sm rounded-lg px-3 py-2 focus:outline-none focus-visible:ring-2"
                    style={{ background: "#FAF7F1", border: "1px solid #E7E1D5", color: "#201E1B" }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </>
          )}

          {stage === "quartier" && (
            <>
              <p className="text-sm mb-3" style={{ color: "#5A554A" }}>Dans quel quartier ?</p>
              <div className="relative">
                <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#C97A2B" }} />
                <select
                  defaultValue=""
                  onChange={(e) => { if (e.target.value) { setQuartier(e.target.value); setStage("details"); } }}
                  className="w-full text-sm pl-9 pr-3 py-2.5 rounded-md outline-none appearance-none"
                  style={{ background: "#FAF7F1", border: "1px solid #E7E1D5", color: "#201E1B" }}
                >
                  <option value="" disabled>Choisir un quartier…</option>
                  {QUARTIERS.map((q) => (
                    <option key={q} value={q}>{q}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {stage === "details" && (
            <div className="space-y-2.5">
              <p className="text-sm" style={{ color: "#5A554A" }}>
                {categorie} · {quartier} — décris le problème :
              </p>
              <textarea
                value={texte}
                onChange={(e) => setTexte(e.target.value)}
                rows={3}
                placeholder="Ex : trou important devant l'école..."
                className="w-full text-sm px-3 py-2 rounded-md outline-none resize-none"
                style={{ background: "#FAF7F1", border: "1px solid #E7E1D5", color: "#201E1B" }}
              />
              <input
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Ton nom (optionnel)"
                className="w-full text-sm px-3 py-2 rounded-md outline-none"
                style={{ background: "#FAF7F1", border: "1px solid #E7E1D5", color: "#201E1B" }}
              />
              <button
                onClick={soumettre}
                disabled={!texte.trim() || envoiEnCours}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold text-white disabled:opacity-50 focus:outline-none focus-visible:ring-2"
                style={{ background: "#2F6B4F" }}
              >
                {envoiEnCours ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                Envoyer le signalement
              </button>
            </div>
          )}

          {stage === "fini" && (
            <div className="text-sm space-y-2">
              <div className="flex items-center gap-1.5" style={{ color: "#2F6B4F" }}>
                <CheckCircle2 size={16} /> Signalement enregistré — Réf #KAO-{ref}
              </div>
              <p style={{ color: "#8A8375" }}>L'équipe de Moussa Fall y répondra sous 4h.</p>
              <button onClick={reset} className="text-xs font-medium underline" style={{ color: "#1B2A6B" }}>
                Faire un nouveau signalement
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-10 pt-6 flex flex-wrap items-center justify-between gap-3" style={{ borderTop: "1px solid #E7E1D5" }}>
        <a href="https://aprodel.net" target="_blank" rel="noopener noreferrer" className="text-xs font-medium" style={{ color: "#1B2A6B" }}>
          aprodel.net
        </a>
        <div className="flex items-center gap-4 text-xs" style={{ color: "#8A8375" }}>
          <a href="https://www.facebook.com/profile.php?id=100044647404046" target="_blank" rel="noopener noreferrer" className="hover:underline">Facebook</a>
          <a href="https://www.youtube.com/@prodel1902" target="_blank" rel="noopener noreferrer" className="hover:underline">YouTube</a>
          <a href="https://www.tiktok.com/@aprodel.digital" target="_blank" rel="noopener noreferrer" className="hover:underline">TikTok</a>
        </div>
      </div>
    </div>
  );
}

// ---------- TABLEAU DE BORD ----------
function TableauDeBord({ signalements, votes, toggleTraite, loading, refresh }) {
  const [debloque, setDebloque] = useState(false);
  const [code, setCode] = useState("");
  const [erreur, setErreur] = useState(false);

  if (!debloque) {
    return (
      <div className="max-w-sm mx-auto px-5 py-16 text-center">
        <Lock size={22} color="#1B2A6B" className="mx-auto mb-3" />
        <div className="font-semibold mb-1" style={{ color: "#1B2A6B" }}>Accès équipe</div>
        <p className="text-xs mb-4" style={{ color: "#8A8375" }}>
          Réservé à l'équipe de campagne — code fourni séparément.
        </p>
        <input
          value={code}
          onChange={(e) => { setCode(e.target.value); setErreur(false); }}
          onKeyDown={(e) => e.key === "Enter" && (code === CODE_ACCES_EQUIPE ? setDebloque(true) : setErreur(true))}
          placeholder="Code d'accès"
          className="w-full text-sm px-3 py-2 rounded-md outline-none text-center mb-2"
          style={{ background: "#fff", border: `1px solid ${erreur ? "#B4432F" : "#E7E1D5"}`, color: "#201E1B" }}
        />
        {erreur && <p className="text-xs mb-2" style={{ color: "#B4432F" }}>Code incorrect.</p>}
        <button
          onClick={() => (code === CODE_ACCES_EQUIPE ? setDebloque(true) : setErreur(true))}
          className="px-4 py-2 rounded-md text-sm font-semibold text-white"
          style={{ background: "#1B2A6B" }}
        >
          Entrer
        </button>
      </div>
    );
  }

  const parQuartier = QUARTIERS.map((q) => ({
    nom: q,
    total: signalements.filter((s) => s.quartier === q).length,
  })).filter((q) => q.total > 0);

  const nonTraites = signalements.filter((s) => !s.traite).length;

  return (
    <div className="max-w-5xl mx-auto px-5 py-8 md:py-10">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <div>
          <div className="text-xs tracking-[0.25em] font-semibold" style={{ color: "#C97A2B" }}>DONNÉES EN DIRECT</div>
          <h2 className="text-2xl font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#1B2A6B" }}>
            Tableau de bord
          </h2>
        </div>
        <button onClick={refresh} className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md" style={{ color: "#5A554A", border: "1px solid #E7E1D5" }}>
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Actualiser
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="rounded-lg p-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="text-xs font-medium mb-1" style={{ color: "#5A554A" }}>Signalements totaux</div>
          <div className="text-xl font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{signalements.length}</div>
        </div>
        <div className="rounded-lg p-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="text-xs font-medium mb-1" style={{ color: "#5A554A" }}>Non traités</div>
          <div className="text-xl font-semibold" style={{ color: nonTraites > 0 ? "#B4432F" : "#2F6B4F", fontFamily: "'Space Grotesk', sans-serif" }}>{nonTraites}</div>
        </div>
        <div className="rounded-lg p-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="text-xs font-medium mb-1" style={{ color: "#5A554A" }}>Priorité en tête</div>
          <div className="text-xl font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            {Object.entries(votes).sort((a, b) => b[1] - a[1])[0]?.[0] || "—"}
          </div>
        </div>
        <div className="rounded-lg p-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="text-xs font-medium mb-1" style={{ color: "#5A554A" }}>Votes priorités</div>
          <div className="text-xl font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            {Object.values(votes).reduce((a, b) => a + b, 0)}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-lg p-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="text-sm font-semibold mb-3" style={{ color: "#1B2A6B" }}>Signalements par quartier</div>
          {parQuartier.length === 0 ? (
            <p className="text-sm" style={{ color: "#8A8375" }}>Aucun signalement pour l'instant.</p>
          ) : (
            <div style={{ width: "100%", height: 200 }}>
              <ResponsiveContainer>
                <BarChart data={parQuartier} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE0" vertical={false} />
                  <XAxis dataKey="nom" tick={{ fontSize: 12, fill: "#5A554A" }} axisLine={{ stroke: "#E7E1D5" }} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#5A554A" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                    {parQuartier.map((q, i) => <Cell key={i} fill={niveauColor(q.total)} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-lg p-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="text-sm font-semibold mb-3" style={{ color: "#1B2A6B" }}>Signalements récents</div>
          {signalements.length === 0 ? (
            <p className="text-sm" style={{ color: "#8A8375" }}>Rien pour l'instant — les signalements du site apparaîtront ici.</p>
          ) : (
            <ul className="space-y-2.5 max-h-64 overflow-y-auto">
              {[...signalements].reverse().map((s) => (
                <li key={s.ref} className="flex items-start gap-2.5 text-sm pb-2.5" style={{ borderBottom: "1px solid #F1EBDD", opacity: s.traite ? 0.5 : 1 }}>
                  <button onClick={() => toggleTraite(s.ref)} className="mt-0.5 shrink-0 focus:outline-none" aria-label="Marquer comme traité">
                    {s.traite ? <CheckCircle2 size={17} color="#2F6B4F" /> : <Circle size={17} color="#C97A2B" />}
                  </button>
                  <div className={s.traite ? "line-through" : ""}>
                    <span className="font-medium" style={{ color: "#201E1B" }}>{s.nom}</span>
                    <span style={{ color: "#8A8375" }}> · {s.quartier} · {s.categorie}</span>
                    <div style={{ color: "#5A554A" }}>{s.texte}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="mt-3 text-xs flex items-center gap-1.5" style={{ color: "#8A8375" }}>
        <Clock size={12} /> Données stockées en temps réel — partagées avec toute personne ayant ce lien.
      </div>
    </div>
  );
}

// ---------- APP ----------
export default function App() {
  const [tab, setTab] = useState("site");
  const [signalements, setSignalements] = useState([]);
  const [votes, setVotes] = useState({});
  const [loading, setLoading] = useState(true);

  const charger = useCallback(async () => {
    setLoading(true);
    try {
      const s = await getValue("signalements");
      setSignalements(s || []);
    } catch (e) {
      console.error("Erreur de chargement", e);
      setSignalements([]);
    }
    try {
      const v = await getValue("votes-priorites");
      setVotes(v || {});
    } catch (e) {
      console.error("Erreur de chargement", e);
      setVotes({});
    }
    setLoading(false);
  }, []);

  useEffect(() => { charger(); }, [charger]);

  const addSignalement = async ({ categorie, quartier, texte, nom, ref }) => {
    const nouveau = { categorie, quartier, texte, nom, ref, traite: false, date: new Date().toISOString() };
    const maj = [...signalements, nouveau];
    setSignalements(maj);
    try {
      await setValue("signalements", maj);
    } catch (e) {
      console.error("Erreur de sauvegarde", e);
    }
  };

  const toggleTraite = async (ref) => {
    const maj = signalements.map((s) => (s.ref === ref ? { ...s, traite: !s.traite } : s));
    setSignalements(maj);
    try {
      await setValue("signalements", maj);
    } catch (e) {
      console.error("Erreur de sauvegarde", e);
    }
  };

  const addVote = async (priorite) => {
    const maj = { ...votes, [priorite]: (votes[priorite] || 0) + 1 };
    setVotes(maj);
    try {
      await setValue("votes-priorites", maj);
    } catch (e) {
      console.error("Erreur de sauvegarde", e);
    }
  };

  const tabs = [
    { id: "site", label: "Site public", icon: Home },
    { id: "dashboard", label: "Équipe", icon: LayoutDashboard },
  ];

  return (
    <div style={{ background: "#FAF7F1", minHeight: "100vh" }}>
      <header className="sticky top-0 z-10 px-5 py-3 flex items-center justify-between flex-wrap gap-3" style={{ background: "#FAF7F1", borderBottom: "1px solid #E7E1D5" }}>
        <div className="flex items-center gap-2.5">
          <img
            src="https://aprodel.net/wp-content/uploads/2025/09/logo-aprodel-bon.png"
            alt="APRODEL"
            className="h-9 w-auto"
          />
          <div className="text-sm font-semibold tracking-tight leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#1B2A6B" }}>
            MOUSSA FALL <span style={{ color: "#C97A2B" }}>·</span> KAOLACK 2027
            <div className="text-[10px] font-normal tracking-normal" style={{ color: "#8A8375" }}>APRODEL — Développement local</div>
          </div>
        </div>
        <nav className="flex gap-1 rounded-full p-1" style={{ background: "#F1EBDD" }}>
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="flex items-center gap-1.5 text-xs md:text-sm font-medium px-3 py-1.5 rounded-full transition-colors focus:outline-none focus-visible:ring-2"
                style={active ? { background: "#1B2A6B", color: "#fff" } : { color: "#5A554A" }}
              >
                <Icon size={14} /> {t.label}
              </button>
            );
          })}
        </nav>
      </header>

      <Cachet className="hidden md:flex w-24 h-24 fixed top-20 right-6 z-10" />

      <main>
        {tab === "site" && (
          <SitePublic votes={votes} addVote={addVote} signalements={signalements} addSignalement={addSignalement} loading={loading} />
        )}
        {tab === "dashboard" && (
          <TableauDeBord signalements={signalements} votes={votes} toggleTraite={toggleTraite} loading={loading} refresh={charger} />
        )}
      </main>
    </div>
  );
}
