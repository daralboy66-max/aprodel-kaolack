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
  Target,
  Users,
  Quote,
  BarChart3,
  Sparkles,
  ThumbsUp,
  Mic,
  Play,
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
import { getValue, setValue, uploadMediaFile, supprimerMediaFile } from "./lib/supabaseClient";

// ---------- Config à personnaliser ----------
const WHATSAPP_NUMERO = "221772706140";
const CODE_ACCES_EQUIPE = "APRODEL2027"; // ⚠️ à changer — protection légère, pas une vraie sécurité
const LOGO_APRODEL = "https://aprodel.net/wp-content/uploads/2025/09/logo-aprodel-bon.png";
const PHOTO_LEADER = "https://aprodel.net/wp-content/uploads/2025/09/moussa-fall-1.png";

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

// ⚠️ Contenu d'exemple à remplacer par les vrais engagements de campagne (demande-moi de les mettre à jour)
const ENGAGEMENTS = [
  { titre: "Réhabiliter les principaux axes de voirie dégradés", statut: "en_cours" },
  { titre: "Créer un centre de formation professionnelle pour les jeunes", statut: "a_venir" },
  { titre: "Moderniser l'éclairage public dans 10 quartiers prioritaires", statut: "a_venir" },
  { titre: "Mettre en place cette plateforme de proximité citoyenne", statut: "tenu" },
];
const STATUT_STYLE = {
  tenu: { label: "Tenu", bg: "#E7F2EC", fg: "#2F6B4F" },
  en_cours: { label: "En cours", bg: "#FBEDE0", fg: "#C97A2B" },
  a_venir: { label: "À venir", bg: "#EEF0F8", fg: "#1B2A6B" },
};

// ⚠️ Sondage d'exemple — demande-moi de changer la question à tout moment
const SONDAGE_QUESTION = "Quel équipement public faut-il prioriser à Kaolack ?";
const SONDAGE_OPTIONS = ["Marché couvert", "Centre de santé", "Terrain de sport", "Éclairage public"];

// Les panels/podcasts sont gérés dynamiquement depuis l'onglet Équipe → Médias (upload direct).
const REALISATIONS = [
  { titre: "Distribution de kits scolaires", description: "500 kits remis aux familles de Léona et Médina Baye avant la rentrée.", date: "Sept. 2025" },
  { titre: "Nettoiement citoyen du marché central", description: "Mobilisation de 80 volontaires pour l'assainissement du grand marché.", date: "Mars 2026" },
];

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

// Convertit un lien YouTube/Facebook en URL de lecteur intégré (embed).
function infosDirect(lien) {
  if (!lien) return null;
  try {
    const u = new URL(lien);
    if (u.hostname.includes("youtu")) {
      let id = u.searchParams.get("v");
      if (!id && u.hostname.includes("youtu.be")) id = u.pathname.slice(1);
      if (!id && u.pathname.includes("/live/")) id = u.pathname.split("/live/")[1];
      if (id) return { type: "youtube", embed: `https://www.youtube.com/embed/${id}?autoplay=0` };
    }
    if (u.hostname.includes("facebook.com")) {
      return { type: "facebook", embed: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(lien)}&show_text=0` };
    }
  } catch {}
  return { type: "autre", embed: null };
}

function WaxPattern({ opacity = 0.1 }) {
  return (
    <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="waxKaolack" width="72" height="72" patternUnits="userSpaceOnUse">
          <circle cx="36" cy="36" r="1.6" fill="#E3A667" />
          <path d="M36 10 L46 36 L36 62 L26 36 Z" fill="none" stroke="#E3A667" strokeWidth="0.8" opacity="0.6" />
          <circle cx="0" cy="0" r="14" fill="none" stroke="#E3A667" strokeWidth="0.6" opacity="0.5" />
          <circle cx="72" cy="72" r="14" fill="none" stroke="#E3A667" strokeWidth="0.6" opacity="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#waxKaolack)" opacity={opacity} />
    </svg>
  );
}

function StepDots({ stage }) {
  const order = ["categorie", "quartier", "details", "fini"];
  const idx = order.indexOf(stage);
  return (
    <div className="flex items-center gap-1.5 mb-5">
      {order.map((s, i) => (
        <React.Fragment key={s}>
          <div
            className="w-2 h-2 rounded-full transition-all"
            style={{ background: i <= idx ? "#E3A667" : "rgba(255,255,255,0.25)", transform: i === idx ? "scale(1.4)" : "scale(1)" }}
          />
          {i < order.length - 1 && <div className="flex-1 h-px" style={{ background: i < idx ? "#E3A667" : "rgba(255,255,255,0.15)" }} />}
        </React.Fragment>
      ))}
    </div>
  );
}

// ---------- SITE PUBLIC ----------
function SitePublic({ votes, addVote, signalements, addSignalement, loading, sondage, voteSondage, benevoles, addBenevole, temoignages, addTemoignage, medias, direct }) {
  const [stage, setStage] = useState("categorie"); // categorie | quartier | details | envoi | fini
  const [categorie, setCategorie] = useState(null);
  const [quartier, setQuartier] = useState(null);
  const [texte, setTexte] = useState("");
  const [nom, setNom] = useState("");
  const [ref, setRef] = useState("");
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [voted, setVoted] = useState([]);

  const [sondageVoteFait, setSondageVoteFait] = useState(false);
  const [benevNom, setBenevNom] = useState("");
  const [benevTel, setBenevTel] = useState("");
  const [benevQuartier, setBenevQuartier] = useState("");
  const [benevEnvoye, setBenevEnvoye] = useState(false);
  const [temoNom, setTemoNom] = useState("");
  const [temoTexte, setTemoTexte] = useState("");
  const [temoEnvoye, setTemoEnvoye] = useState(false);

  useEffect(() => {
    try {
      setSondageVoteFait(localStorage.getItem("kaolack_sondage_vote") === "1");
    } catch {}
  }, []);

  const voterSondage = async (option) => {
    if (sondageVoteFait) return;
    setSondageVoteFait(true);
    try { localStorage.setItem("kaolack_sondage_vote", "1"); } catch {}
    await voteSondage(option);
  };

  const soumettreBenevole = async () => {
    if (!benevNom.trim() || !benevTel.trim()) return;
    await addBenevole({ nom: benevNom.trim(), telephone: benevTel.trim(), quartier: benevQuartier });
    setBenevEnvoye(true);
  };

  const soumettreTemoignage = async () => {
    if (!temoTexte.trim()) return;
    await addTemoignage({ nom: temoNom.trim() || "Anonyme", texte: temoTexte.trim() });
    setTemoTexte("");
    setTemoNom("");
    setTemoEnvoye(true);
    setTimeout(() => setTemoEnvoye(false), 4000);
  };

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

  const totalVotes = Object.values(votes).reduce((a, b) => a + b, 0);
  const totalSondage = Object.values(sondage).reduce((a, b) => a + b, 0);
  const temoignagesApprouves = temoignages.filter((t) => t.approuve);

  const SOUS_NAV = [
    { id: "direct", label: direct?.actif ? "🔴 En direct" : "Direct" },
    { id: "realisations", label: "Réalisations" },
    { id: "medias", label: "Médias" },
    { id: "engagements", label: "Engagements" },
    { id: "sondage", label: "Sondage" },
    { id: "signaler", label: "Signaler" },
    { id: "rejoindre", label: "Rejoindre" },
  ];
  const allerA = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div>
      {/* ---------- HERO ---------- */}
      <div id="accueil" className="relative overflow-hidden" style={{ background: "linear-gradient(160deg, #1B2A6B 0%, #142057 55%, #0E1638 100%)" }}>
        <WaxPattern />
        <div
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(227,166,103,0.18) 0%, transparent 70%)" }}
        />
        {/* Photo du leader — côté gauche */}
        <img
          src={PHOTO_LEADER}
          alt="Moussa Fall"
          className="hidden lg:block absolute left-0 bottom-0 h-[92%] w-auto object-cover object-top"
          style={{ maskImage: "linear-gradient(to right, black 55%, transparent 96%), linear-gradient(to top, transparent 0%, black 12%)", maskComposite: "intersect", WebkitMaskImage: "linear-gradient(to right, black 55%, transparent 96%), linear-gradient(to top, transparent 0%, black 12%)", WebkitMaskComposite: "source-in", opacity: 0.92 }}
        />
        {/* Photo du leader — côté droit (miroir) */}
        <img
          src={PHOTO_LEADER}
          alt=""
          aria-hidden="true"
          className="hidden lg:block absolute right-0 bottom-0 h-[92%] w-auto object-cover object-top"
          style={{ transform: "scaleX(-1)", maskImage: "linear-gradient(to right, black 55%, transparent 96%), linear-gradient(to top, transparent 0%, black 12%)", maskComposite: "intersect", WebkitMaskImage: "linear-gradient(to right, black 55%, transparent 96%), linear-gradient(to top, transparent 0%, black 12%)", WebkitMaskComposite: "source-in", opacity: 0.92 }}
        />
        <div className="relative max-w-3xl mx-auto px-6 pt-14 pb-16 md:pt-20 md:pb-20 text-center">
          <img src={LOGO_APRODEL} alt="APRODEL" className="mx-auto h-28 md:h-40 w-auto mb-7 drop-shadow-[0_4px_24px_rgba(0,0,0,0.35)]" />
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] md:text-[11px] tracking-[0.25em] font-semibold mb-6"
            style={{ background: "rgba(227,166,103,0.14)", color: "#E3A667", border: "1px solid rgba(227,166,103,0.35)" }}
          >
            APRODEL · CANDIDAT À LA MAIRIE 2027
          </div>
          <h1
            className="text-4xl md:text-6xl font-semibold leading-[1.05] mb-4 text-white"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Kaolack, <span style={{ color: "#E3A667" }}>ville de demain.</span>
          </h1>
          <p className="text-lg md:text-xl italic mb-3" style={{ fontFamily: "'Source Serif 4', serif", color: "rgba(255,255,255,0.85)" }}>
            « Une vision du développement endogène »
          </p>
          <p className="max-w-lg mx-auto text-sm md:text-base mb-9" style={{ color: "rgba(255,255,255,0.6)" }}>
            Signalez un problème de votre quartier ou donnez votre priorité — transmis en direct à l'équipe de Moussa Fall.
          </p>
          <div className="flex flex-wrap gap-3 justify-center mb-8">
            <a
              href={`https://wa.me/${WHATSAPP_NUMERO}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold shadow-lg transition-transform hover:scale-[1.03] focus:outline-none focus-visible:ring-2"
              style={{ background: "#2F6B4F", color: "#fff" }}
            >
              <MessageCircle size={16} /> Discuter sur WhatsApp
            </a>
            <div
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm"
              style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.8)", border: "1px solid rgba(255,255,255,0.15)" }}
            >
              <Calendar size={16} /> Sam. 21 août — marché de Léona
            </div>
          </div>
          {/* Sous-navigation */}
          <div className="flex flex-wrap gap-2 justify-center">
            {SOUS_NAV.map((s) => (
              <button
                key={s.id}
                onClick={() => allerA(s.id)}
                className={`text-xs font-medium px-3.5 py-1.5 rounded-full transition-colors focus:outline-none focus-visible:ring-2 ${s.id === "direct" && direct?.actif ? "animate-pulse" : ""}`}
                style={
                  s.id === "direct" && direct?.actif
                    ? { background: "#B4432F", color: "#fff", border: "1px solid #B4432F" }
                    : { background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.75)", border: "1px solid rgba(255,255,255,0.15)" }
                }
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        {/* Vague de transition */}
        <svg className="absolute bottom-0 left-0 w-full" viewBox="0 0 1440 60" preserveAspectRatio="none" style={{ height: 40 }}>
          <path d="M0,32 C240,64 480,0 720,16 C960,32 1200,60 1440,24 L1440,60 L0,60 Z" fill="#FAF7F1" />
        </svg>
      </div>

      {/* ---------- CONTENU (cartes flottantes) ---------- */}
      <div className="max-w-3xl mx-auto px-5 -mt-6 md:-mt-8 relative z-10 pb-14">

        {/* En direct */}
        <div id="direct" className="rounded-2xl overflow-hidden mb-5 shadow-xl scroll-mt-4" style={{ background: "#0E1638" }}>
          {direct?.actif && direct?.lien ? (
            <>
              <div className="px-5 pt-4 pb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#B4432F" }} />
                <span className="text-xs font-semibold tracking-wide text-white">EN DIRECT</span>
                {direct.titre && <span className="text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>— {direct.titre}</span>}
              </div>
              {(() => {
                const info = infosDirect(direct.lien);
                return info?.embed ? (
                  <iframe
                    src={info.embed}
                    className="w-full aspect-video"
                    style={{ border: 0 }}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                    title="Direct"
                  />
                ) : (
                  <div className="p-6 text-center">
                    <a href={direct.lien} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold" style={{ background: "#B4432F", color: "#fff" }}>
                      <Play size={15} /> Regarder le direct
                    </a>
                  </div>
                );
              })()}
            </>
          ) : (
            <div className="px-6 py-10 text-center">
              <div className="w-11 h-11 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: "rgba(255,255,255,0.08)" }}>
                <Play size={18} color="rgba(255,255,255,0.5)" />
              </div>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.65)" }}>Aucun direct en cours pour le moment.</p>
              <a
                href={`https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent("Préviens-moi du prochain direct de Moussa Fall")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-3 text-xs font-medium underline"
                style={{ color: "#E3A667" }}
              >
                Être prévenu(e) du prochain direct
              </a>
            </div>
          )}
        </div>

        {/* Réalisations + témoignages */}
        <div id="realisations" className="rounded-2xl p-6 mb-5 shadow-xl scroll-mt-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={18} color="#1B2A6B" />
            <div className="font-semibold" style={{ color: "#1B2A6B" }}>Ce qu'on a déjà fait ensemble</div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 mb-5">
            {REALISATIONS.map((r, i) => (
              <div key={i} className="rounded-xl p-4" style={{ background: "#FAF7F1", border: "1px solid #E7E1D5" }}>
                <div className="text-[10px] font-semibold tracking-wide mb-1" style={{ color: "#C97A2B" }}>{r.date}</div>
                <div className="text-sm font-semibold mb-1" style={{ color: "#201E1B" }}>{r.titre}</div>
                <div className="text-xs" style={{ color: "#5A554A" }}>{r.description}</div>
              </div>
            ))}
          </div>

          {temoignagesApprouves.length > 0 && (
            <div className="space-y-2 mb-5">
              {temoignagesApprouves.slice(-3).reverse().map((t, i) => (
                <div key={i} className="flex gap-2.5 text-sm rounded-xl p-3" style={{ background: "#F1EBDD" }}>
                  <Quote size={14} className="shrink-0 mt-0.5" color="#C97A2B" />
                  <div>
                    <div style={{ color: "#3A362F" }}>{t.texte}</div>
                    <div className="text-xs mt-1 font-medium" style={{ color: "#8A8375" }}>— {t.nom}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3" style={{ borderTop: "1px solid #F1EBDD" }}>
            {temoEnvoye ? (
              <p className="text-sm flex items-center gap-1.5" style={{ color: "#2F6B4F" }}>
                <CheckCircle2 size={14} /> Merci, ton témoignage sera publié après vérification.
              </p>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2">
                <input value={temoNom} onChange={(e) => setTemoNom(e.target.value)} placeholder="Ton nom" className="text-sm px-3 py-2 rounded-lg outline-none sm:w-32" style={{ background: "#FAF7F1", border: "1px solid #E7E1D5" }} />
                <input value={temoTexte} onChange={(e) => setTemoTexte(e.target.value)} placeholder="Partage ton avis ou ton expérience…" className="flex-1 text-sm px-3 py-2 rounded-lg outline-none" style={{ background: "#FAF7F1", border: "1px solid #E7E1D5" }} />
                <button onClick={soumettreTemoignage} disabled={!temoTexte.trim()} className="text-sm font-semibold px-4 py-2 rounded-lg text-white disabled:opacity-40" style={{ background: "#1B2A6B" }}>
                  Envoyer
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Médias — panels & podcasts */}
        <div id="medias" className="rounded-2xl p-6 mb-5 shadow-xl scroll-mt-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="flex items-center gap-2 mb-4">
            <Mic size={18} color="#1B2A6B" />
            <div className="font-semibold" style={{ color: "#1B2A6B" }}>Panels & podcasts</div>
          </div>
          {medias.length === 0 ? (
            <p className="text-sm" style={{ color: "#8A8375" }}>Aucun contenu pour l'instant — les panels et podcasts publiés apparaîtront ici.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {[...medias].reverse().map((m, i) => (
                <div key={i} className="rounded-xl overflow-hidden" style={{ background: "#FAF7F1", border: "1px solid #E7E1D5" }}>
                  {m.type === "video" ? (
                    <video src={m.url} controls className="w-full aspect-video bg-black" />
                  ) : (
                    <div className="p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: "#1B2A6B" }}>
                        <Mic size={15} color="#fff" />
                      </div>
                      <audio src={m.url} controls className="w-full" />
                    </div>
                  )}
                  <div className="px-3.5 py-2.5 text-sm font-medium" style={{ color: "#201E1B" }}>{m.titre}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Engagements */}
        <div id="engagements" className="rounded-2xl p-6 mb-5 shadow-xl scroll-mt-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="flex items-center gap-2 mb-4">
            <Target size={18} color="#1B2A6B" />
            <div className="font-semibold" style={{ color: "#1B2A6B" }}>Nos engagements — suivis publiquement</div>
          </div>
          <div className="space-y-2">
            {ENGAGEMENTS.map((e, i) => {
              const st = STATUT_STYLE[e.statut];
              return (
                <div key={i} className="flex items-center justify-between gap-3 text-sm rounded-lg px-3.5 py-2.5" style={{ background: "#FAF7F1" }}>
                  <span style={{ color: "#201E1B" }}>{e.titre}</span>
                  <span className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ background: st.bg, color: st.fg }}>{st.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sondage */}
        <div id="sondage" className="rounded-2xl p-6 mb-5 shadow-xl scroll-mt-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 size={18} color="#1B2A6B" />
            <div className="font-semibold" style={{ color: "#1B2A6B" }}>Sondage du moment</div>
          </div>
          <p className="text-sm mb-4" style={{ color: "#5A554A" }}>{SONDAGE_QUESTION}</p>
          <div className="space-y-2.5">
            {SONDAGE_OPTIONS.map((o) => {
              const count = sondage[o] || 0;
              const pct = totalSondage > 0 ? Math.max((count / totalSondage) * 100, count > 0 ? 6 : 0) : 0;
              return (
                <button key={o} onClick={() => voterSondage(o)} disabled={sondageVoteFait} className="w-full text-left focus:outline-none disabled:cursor-default">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium" style={{ color: "#201E1B" }}>{o}</span>
                    <span style={{ color: "#8A8375" }}>{count}</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: "#F1EBDD" }}>
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: "#1B2A6B" }} />
                  </div>
                </button>
              );
            })}
          </div>
          {sondageVoteFait && (
            <p className="text-xs mt-3 flex items-center gap-1.5" style={{ color: "#2F6B4F" }}>
              <ThumbsUp size={12} /> Merci d'avoir voté !
            </p>
          )}
        </div>

        {/* Priorités */}
        <div className="rounded-2xl p-6 mb-5 shadow-xl" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="flex items-center gap-2 mb-4">
            <Megaphone size={18} color="#1B2A6B" />
            <div className="font-semibold" style={{ color: "#1B2A6B" }}>Votre priorité pour Kaolack</div>
          </div>
          <div className="space-y-2.5">
            {PRIORITES.map((p) => {
              const on = voted.includes(p);
              const count = votes[p] || 0;
              const pct = totalVotes > 0 ? Math.max((count / totalVotes) * 100, count > 0 ? 6 : 0) : 0;
              return (
                <button
                  key={p}
                  onClick={() => vote(p)}
                  disabled={on}
                  className="w-full text-left group focus:outline-none disabled:cursor-default"
                >
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium flex items-center gap-1.5" style={{ color: on ? "#2F6B4F" : "#201E1B" }}>
                      {on && <CheckCircle2 size={13} />} {p}
                    </span>
                    <span style={{ color: "#8A8375" }}>{count}</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: "#F1EBDD" }}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, background: on ? "#2F6B4F" : "#C97A2B" }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Signalement — mini widget conversationnel */}
        <div id="signaler" className="rounded-2xl overflow-hidden shadow-xl scroll-mt-4" style={{ background: "#1B2A6B" }}>
          <div className="px-6 pt-5 pb-1">
            <div className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs" style={{ background: "#E3A667", color: "#1B2A6B" }}>!</span>
              Signaler un problème
            </div>
            <StepDots stage={stage} />
          </div>
          <div className="p-6 pt-2 rounded-t-2xl" style={{ background: "#fff" }}>
            {stage === "categorie" && (
              <>
                <p className="text-sm mb-3" style={{ color: "#5A554A" }}>De quoi s'agit-il ?</p>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      onClick={() => { setCategorie(c); setStage("quartier"); }}
                      className="text-left text-sm rounded-xl px-3.5 py-2.5 transition-all hover:shadow-md focus:outline-none focus-visible:ring-2"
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
                    className="w-full text-sm pl-9 pr-3 py-3 rounded-xl outline-none appearance-none"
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
                  <span className="font-medium" style={{ color: "#1B2A6B" }}>{categorie}</span> · {quartier} — décris le problème :
                </p>
                <textarea
                  value={texte}
                  onChange={(e) => setTexte(e.target.value)}
                  rows={3}
                  placeholder="Ex : trou important devant l'école..."
                  className="w-full text-sm px-3.5 py-3 rounded-xl outline-none resize-none"
                  style={{ background: "#FAF7F1", border: "1px solid #E7E1D5", color: "#201E1B" }}
                />
                <input
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Ton nom (optionnel)"
                  className="w-full text-sm px-3.5 py-3 rounded-xl outline-none"
                  style={{ background: "#FAF7F1", border: "1px solid #E7E1D5", color: "#201E1B" }}
                />
                <button
                  onClick={soumettre}
                  disabled={!texte.trim() || envoiEnCours}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white disabled:opacity-50 transition-transform hover:scale-[1.02] focus:outline-none focus-visible:ring-2"
                  style={{ background: "#2F6B4F" }}
                >
                  {envoiEnCours ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  Envoyer le signalement
                </button>
              </div>
            )}

            {stage === "fini" && (
              <div className="text-sm space-y-3 py-2">
                <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: "#E7F2EC" }}>
                  <CheckCircle2 size={22} color="#2F6B4F" />
                </div>
                <div>
                  <div className="font-semibold mb-1" style={{ color: "#201E1B" }}>Signalement enregistré</div>
                  <div style={{ color: "#8A8375" }}>Réf #KAO-{ref} — réponse sous 4h.</div>
                </div>
                <button onClick={reset} className="text-xs font-medium underline" style={{ color: "#1B2A6B" }}>
                  Faire un nouveau signalement
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Rejoindre l'équipe */}
        <div id="rejoindre" className="rounded-2xl p-6 mt-5 shadow-xl scroll-mt-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="flex items-center gap-2 mb-1">
            <Users size={18} color="#1B2A6B" />
            <div className="font-semibold" style={{ color: "#1B2A6B" }}>Rejoindre l'équipe de campagne</div>
          </div>
          <p className="text-sm mb-4" style={{ color: "#5A554A" }}>
            Bénévole, relais de quartier, militant — laisse tes coordonnées, l'équipe te recontacte.
          </p>
          {benevEnvoye ? (
            <p className="text-sm flex items-center gap-1.5" style={{ color: "#2F6B4F" }}>
              <CheckCircle2 size={15} /> Merci ! L'équipe te recontacte très vite.
            </p>
          ) : (
            <div className="space-y-2.5">
              <input value={benevNom} onChange={(e) => setBenevNom(e.target.value)} placeholder="Ton nom" className="w-full text-sm px-3.5 py-3 rounded-xl outline-none" style={{ background: "#FAF7F1", border: "1px solid #E7E1D5" }} />
              <input value={benevTel} onChange={(e) => setBenevTel(e.target.value)} placeholder="Numéro WhatsApp" className="w-full text-sm px-3.5 py-3 rounded-xl outline-none" style={{ background: "#FAF7F1", border: "1px solid #E7E1D5" }} />
              <div className="relative">
                <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#C97A2B" }} />
                <select value={benevQuartier} onChange={(e) => setBenevQuartier(e.target.value)} className="w-full text-sm pl-9 pr-3 py-3 rounded-xl outline-none appearance-none" style={{ background: "#FAF7F1", border: "1px solid #E7E1D5", color: "#201E1B" }}>
                  <option value="">Ton quartier (optionnel)</option>
                  {QUARTIERS.map((q) => <option key={q} value={q}>{q}</option>)}
                </select>
              </div>
              <button
                onClick={soumettreBenevole}
                disabled={!benevNom.trim() || !benevTel.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white disabled:opacity-50 transition-transform hover:scale-[1.02]"
                style={{ background: "#1B2A6B" }}
              >
                <Users size={15} /> Rejoindre
              </button>
            </div>
          )}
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
    </div>
  );
}

// ---------- TABLEAU DE BORD ----------
function TableauDeBord({ signalements, votes, toggleTraite, loading, refresh, sondage, benevoles, temoignages, approuverTemoignage, medias, addMedia, retirerMedia, direct, majDirect }) {
  const [uploadTitre, setUploadTitre] = useState("");
  const [uploadFichier, setUploadFichier] = useState(null);
  const [uploadEnCours, setUploadEnCours] = useState(false);
  const [uploadErreur, setUploadErreur] = useState("");

  const [directTitre, setDirectTitre] = useState(direct?.titre || "");
  const [directLien, setDirectLien] = useState(direct?.lien || "");

  const lancerUpload = async () => {
    if (!uploadTitre.trim() || !uploadFichier) return;
    setUploadEnCours(true);
    setUploadErreur("");
    try {
      await addMedia(uploadTitre.trim(), uploadFichier);
      setUploadTitre("");
      setUploadFichier(null);
      document.getElementById("champ-fichier-media").value = "";
    } catch (e) {
      console.error(e);
      setUploadErreur("Échec de l'envoi — vérifie que le bucket \"medias\" existe sur Supabase (voir README).");
    }
    setUploadEnCours(false);
  };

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
  const totalSondage = Object.values(sondage).reduce((a, b) => a + b, 0);
  const temoignagesEnAttente = temoignages.filter((t) => !t.approuve);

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

      <div className="rounded-lg p-4 mb-4" style={{ background: direct?.actif ? "#FBEDE0" : "#fff", border: `1px solid ${direct?.actif ? "#E3A667" : "#E7E1D5"}` }}>
        <div className="flex items-center gap-2 mb-3">
          {direct?.actif && <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#B4432F" }} />}
          <div className="text-sm font-semibold" style={{ color: "#1B2A6B" }}>Diffusion en direct</div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 mb-3">
          <input
            value={directTitre}
            onChange={(e) => setDirectTitre(e.target.value)}
            placeholder="Titre (ex. Meeting place Léona)"
            className="text-sm px-3 py-2 rounded-md outline-none flex-1"
            style={{ background: "#fff", border: "1px solid #E7E1D5" }}
          />
          <input
            value={directLien}
            onChange={(e) => setDirectLien(e.target.value)}
            placeholder="Lien YouTube Live ou Facebook Live"
            className="text-sm px-3 py-2 rounded-md outline-none flex-1"
            style={{ background: "#fff", border: "1px solid #E7E1D5" }}
          />
        </div>
        <div className="flex gap-2">
          {!direct?.actif ? (
            <button
              onClick={() => majDirect({ actif: true, titre: directTitre.trim(), lien: directLien.trim() })}
              disabled={!directLien.trim()}
              className="text-sm font-semibold px-4 py-2 rounded-md text-white disabled:opacity-40"
              style={{ background: "#B4432F" }}
            >
              Démarrer le direct
            </button>
          ) : (
            <button
              onClick={() => majDirect({ actif: false, titre: directTitre.trim(), lien: directLien.trim() })}
              className="text-sm font-semibold px-4 py-2 rounded-md text-white"
              style={{ background: "#5A554A" }}
            >
              Arrêter le direct
            </button>
          )}
        </div>
        <p className="text-xs mt-2" style={{ color: "#8A8375" }}>
          Colle le lien de ton live YouTube ou Facebook, puis "Démarrer le direct" — il apparaît immédiatement sur le site public.
        </p>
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
          <div className="text-xs font-medium mb-1" style={{ color: "#5A554A" }}>Bénévoles inscrits</div>
          <div className="text-xl font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{benevoles.length}</div>
        </div>
        <div className="rounded-lg p-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="text-xs font-medium mb-1" style={{ color: "#5A554A" }}>Témoignages à valider</div>
          <div className="text-xl font-semibold" style={{ color: temoignagesEnAttente.length > 0 ? "#C97A2B" : "#2F6B4F", fontFamily: "'Space Grotesk', sans-serif" }}>{temoignagesEnAttente.length}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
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

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="rounded-lg p-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="text-sm font-semibold mb-3" style={{ color: "#1B2A6B" }}>Résultats du sondage</div>
          {totalSondage === 0 ? (
            <p className="text-sm" style={{ color: "#8A8375" }}>Aucun vote pour l'instant.</p>
          ) : (
            <div className="space-y-2">
              {SONDAGE_OPTIONS.map((o) => {
                const count = sondage[o] || 0;
                const pct = totalSondage > 0 ? Math.round((count / totalSondage) * 100) : 0;
                return (
                  <div key={o} className="text-sm">
                    <div className="flex justify-between mb-1"><span>{o}</span><span style={{ color: "#8A8375" }}>{count} ({pct}%)</span></div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "#F1EBDD" }}>
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "#1B2A6B" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-lg p-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
          <div className="text-sm font-semibold mb-3" style={{ color: "#1B2A6B" }}>Bénévoles inscrits</div>
          {benevoles.length === 0 ? (
            <p className="text-sm" style={{ color: "#8A8375" }}>Aucune inscription pour l'instant.</p>
          ) : (
            <ul className="space-y-2 max-h-48 overflow-y-auto text-sm">
              {[...benevoles].reverse().map((b, i) => (
                <li key={i} className="pb-2" style={{ borderBottom: "1px solid #F1EBDD" }}>
                  <span className="font-medium" style={{ color: "#201E1B" }}>{b.nom}</span>
                  <span style={{ color: "#8A8375" }}> · {b.telephone}{b.quartier ? ` · ${b.quartier}` : ""}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-lg p-4 mb-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
        <div className="text-sm font-semibold mb-3" style={{ color: "#1B2A6B" }}>Médias — panels & podcasts</div>
        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <input
            value={uploadTitre}
            onChange={(e) => setUploadTitre(e.target.value)}
            placeholder="Titre (ex. Panel — Vision pour Kaolack)"
            className="text-sm px-3 py-2 rounded-md outline-none flex-1"
            style={{ background: "#FAF7F1", border: "1px solid #E7E1D5" }}
          />
          <input
            id="champ-fichier-media"
            type="file"
            accept="video/*,audio/*"
            onChange={(e) => setUploadFichier(e.target.files?.[0] || null)}
            className="text-sm"
          />
          <button
            onClick={lancerUpload}
            disabled={!uploadTitre.trim() || !uploadFichier || uploadEnCours}
            className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-md text-white disabled:opacity-40 shrink-0"
            style={{ background: "#1B2A6B" }}
          >
            {uploadEnCours ? <Loader2 size={14} className="animate-spin" /> : null}
            Envoyer
          </button>
        </div>
        {uploadErreur && <p className="text-xs mb-3" style={{ color: "#B4432F" }}>{uploadErreur}</p>}
        {medias.length === 0 ? (
          <p className="text-sm" style={{ color: "#8A8375" }}>Aucun fichier envoyé pour l'instant.</p>
        ) : (
          <ul className="space-y-2">
            {[...medias].reverse().map((m, i) => (
              <li key={i} className="flex items-center justify-between gap-3 text-sm pb-2" style={{ borderBottom: "1px solid #F1EBDD" }}>
                <span style={{ color: "#201E1B" }}>{m.titre} <span style={{ color: "#8A8375" }}>({m.type})</span></span>
                <button onClick={() => retirerMedia(m)} className="shrink-0 text-xs font-medium" style={{ color: "#B4432F" }}>
                  Retirer
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-lg p-4 mb-4" style={{ background: "#fff", border: "1px solid #E7E1D5" }}>
        <div className="text-sm font-semibold mb-3" style={{ color: "#1B2A6B" }}>Témoignages à valider</div>
        {temoignagesEnAttente.length === 0 ? (
          <p className="text-sm" style={{ color: "#8A8375" }}>Rien en attente.</p>
        ) : (
          <ul className="space-y-2.5">
            {temoignagesEnAttente.map((t, i) => (
              <li key={i} className="flex items-start justify-between gap-3 text-sm pb-2.5" style={{ borderBottom: "1px solid #F1EBDD" }}>
                <div>
                  <span className="font-medium" style={{ color: "#201E1B" }}>{t.nom}</span>
                  <div style={{ color: "#5A554A" }}>{t.texte}</div>
                </div>
                <button onClick={() => approuverTemoignage(t)} className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full text-white" style={{ background: "#2F6B4F" }}>
                  Publier
                </button>
              </li>
            ))}
          </ul>
        )}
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
  const [sondage, setSondage] = useState({});
  const [benevoles, setBenevoles] = useState([]);
  const [temoignages, setTemoignages] = useState([]);
  const [medias, setMedias] = useState([]);
  const [direct, setDirect] = useState({ actif: false, titre: "", lien: "" });
  const [loading, setLoading] = useState(true);

  const charger = useCallback(async () => {
    setLoading(true);
    const paires = [
      ["signalements", setSignalements, []],
      ["votes-priorites", setVotes, {}],
      ["sondage-votes", setSondage, {}],
      ["benevoles", setBenevoles, []],
      ["temoignages", setTemoignages, []],
      ["medias-list", setMedias, []],
      ["direct", setDirect, { actif: false, titre: "", lien: "" }],
    ];
    for (const [cle, setter, defaut] of paires) {
      try {
        const v = await getValue(cle);
        setter(v || defaut);
      } catch (e) {
        console.error("Erreur de chargement", cle, e);
        setter(defaut);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => { charger(); }, [charger]);

  // Prise en charge des liens directs (puces NFC, QR codes) : ?vue=rejoindre par ex.
  useEffect(() => {
    if (loading) return;
    const params = new URLSearchParams(window.location.search);
    const vue = params.get("vue");
    if (!vue) return;
    setTab("site");
    setTimeout(() => {
      document.getElementById(vue)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }, [loading]);

  const addSignalement = async ({ categorie, quartier, texte, nom, ref }) => {
    const nouveau = { categorie, quartier, texte, nom, ref, traite: false, date: new Date().toISOString() };
    const maj = [...signalements, nouveau];
    setSignalements(maj);
    try { await setValue("signalements", maj); } catch (e) { console.error("Erreur de sauvegarde", e); }
  };

  const toggleTraite = async (ref) => {
    const maj = signalements.map((s) => (s.ref === ref ? { ...s, traite: !s.traite } : s));
    setSignalements(maj);
    try { await setValue("signalements", maj); } catch (e) { console.error("Erreur de sauvegarde", e); }
  };

  const addVote = async (priorite) => {
    const maj = { ...votes, [priorite]: (votes[priorite] || 0) + 1 };
    setVotes(maj);
    try { await setValue("votes-priorites", maj); } catch (e) { console.error("Erreur de sauvegarde", e); }
  };

  const voteSondage = async (option) => {
    const maj = { ...sondage, [option]: (sondage[option] || 0) + 1 };
    setSondage(maj);
    try { await setValue("sondage-votes", maj); } catch (e) { console.error("Erreur de sauvegarde", e); }
  };

  const addBenevole = async ({ nom, telephone, quartier }) => {
    const maj = [...benevoles, { nom, telephone, quartier, date: new Date().toISOString() }];
    setBenevoles(maj);
    try { await setValue("benevoles", maj); } catch (e) { console.error("Erreur de sauvegarde", e); }
  };

  const addTemoignage = async ({ nom, texte }) => {
    const maj = [...temoignages, { nom, texte, approuve: false, date: new Date().toISOString() }];
    setTemoignages(maj);
    try { await setValue("temoignages", maj); } catch (e) { console.error("Erreur de sauvegarde", e); }
  };

  const approuverTemoignage = async (cible) => {
    const maj = temoignages.map((t) => (t === cible ? { ...t, approuve: true } : t));
    setTemoignages(maj);
    try { await setValue("temoignages", maj); } catch (e) { console.error("Erreur de sauvegarde", e); }
  };

  const addMedia = async (titre, fichier) => {
    const { url, chemin } = await uploadMediaFile(fichier);
    const type = fichier.type.startsWith("audio") ? "audio" : "video";
    const maj = [...medias, { titre, url, chemin, type, date: new Date().toISOString() }];
    setMedias(maj);
    await setValue("medias-list", maj);
  };

  const retirerMedia = async (cible) => {
    const maj = medias.filter((m) => m !== cible);
    setMedias(maj);
    try { await setValue("medias-list", maj); } catch (e) { console.error("Erreur de sauvegarde", e); }
    try { await supprimerMediaFile(cible.chemin); } catch (e) { console.error("Erreur de suppression fichier", e); }
  };

  const majDirect = async (nouveauDirect) => {
    setDirect(nouveauDirect);
    try { await setValue("direct", nouveauDirect); } catch (e) { console.error("Erreur de sauvegarde", e); }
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
            className="h-14 w-auto"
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
          <SitePublic
            votes={votes} addVote={addVote}
            signalements={signalements} addSignalement={addSignalement}
            loading={loading}
            sondage={sondage} voteSondage={voteSondage}
            benevoles={benevoles} addBenevole={addBenevole}
            temoignages={temoignages} addTemoignage={addTemoignage}
            medias={medias}
            direct={direct}
          />
        )}
        {tab === "dashboard" && (
          <TableauDeBord
            signalements={signalements} votes={votes} toggleTraite={toggleTraite} loading={loading} refresh={charger}
            sondage={sondage} benevoles={benevoles} temoignages={temoignages} approuverTemoignage={approuverTemoignage}
            medias={medias} addMedia={addMedia} retirerMedia={retirerMedia}
            direct={direct} majDirect={majDirect}
          />
        )}
      </main>
    </div>
  );
}
