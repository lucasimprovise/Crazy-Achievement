/**
 * Système de badges — définitions et calcul
 */

export const BADGES = [
  // ── Complétion ─────────────────────────────────────────────────────────────
  { id: "first_100",      icon: "🏆", label: "Premier 100%",     desc: "Complète ton premier jeu à 100%",                check: (s) => s.completed_games >= 1    },
  { id: "five_100",       icon: "⭐", label: "Chasseur",          desc: "Complète 5 jeux à 100%",                         check: (s) => s.completed_games >= 5    },
  { id: "ten_100",        icon: "💫", label: "Expert",            desc: "Complète 10 jeux à 100%",                        check: (s) => s.completed_games >= 10   },
  { id: "twenty_five",    icon: "🔥", label: "Perfectionniste",   desc: "Complète 25 jeux à 100%",                        check: (s) => s.completed_games >= 25   },
  { id: "fifty_100",      icon: "👑", label: "Légende",           desc: "Complète 50 jeux à 100%",                        check: (s) => s.completed_games >= 50   },
  { id: "hundred_100",    icon: "💎", label: "Maître Suprême",    desc: "Complète 100 jeux à 100%",                       check: (s) => s.completed_games >= 100  },

  // ── Taux de complétion ──────────────────────────────────────────────────────
  { id: "rate_50",        icon: "📈", label: "À mi-chemin",       desc: "Atteins 50% de taux de complétion global",       check: (s) => s.completion_rate >= 50   },
  { id: "rate_75",        icon: "🎯", label: "Précision",         desc: "Atteins 75% de taux de complétion global",       check: (s) => s.completion_rate >= 75   },
  { id: "rate_90",        icon: "✨", label: "Quasi-parfait",     desc: "Atteins 90% de taux de complétion global",       check: (s) => s.completion_rate >= 90   },

  // ── Succès total ────────────────────────────────────────────────────────────
  { id: "ach_100",        icon: "🎖️",  label: "Centurion",        desc: "Débloque 100 succès au total",                   check: (s) => s.total_achievements >= 100  },
  { id: "ach_500",        icon: "🏅",  label: "Vétéran",          desc: "Débloque 500 succès au total",                   check: (s) => s.total_achievements >= 500  },
  { id: "ach_1000",       icon: "🎗️",  label: "Millénaire",       desc: "Débloque 1000 succès au total",                  check: (s) => s.total_achievements >= 1000 },
  { id: "ach_5000",       icon: "🌟",  label: "Transcendant",     desc: "Débloque 5000 succès au total",                  check: (s) => s.total_achievements >= 5000 },

  // ── Communauté ─────────────────────────────────────────────────────────────
  { id: "first_guide",    icon: "📖", label: "Érudit",            desc: "Soumets ton premier guide communautaire",        check: (s) => s.guides_submitted >= 1   },
  { id: "guide_master",   icon: "📚", label: "Maître des guides", desc: "Soumets 10 guides communautaires",               check: (s) => s.guides_submitted >= 10  },
  { id: "helpful",        icon: "👍", label: "Bienveillant",      desc: "Reçois 10 votes positifs sur tes guides",        check: (s) => s.guide_votes_received >= 10 },
];

/**
 * Calcule les badges gagnés pour un joueur
 * @param {object} stats — {completed_games, total_achievements, completion_rate, guides_submitted, guide_votes_received}
 * @returns {string[]} — liste des badge_id gagnés
 */
export const computeBadges = (stats) =>
  BADGES.filter(b => b.check(stats)).map(b => b.id);
