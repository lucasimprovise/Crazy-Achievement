/**
 * Community guides — CRUD complet
 * Tous les endpoints nécessitent un JWT valide
 */
import express from "express";
import db from "../database.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const VALID_TAGS = ["missable", "online", "speedrun", "glitché", "new game+", "multijoueur", "grind", "bugged"];
const VALID_DIFF = ["Très facile", "Facile", "Moyen", "Difficile", "Très difficile"];

// ── GET /api/guides/:appid ────────────────────────────────────────────────────
// Tous les guides pour un jeu, groupés par achievement
router.get("/:appid", requireAuth, (req, res) => {
  const { appid } = req.params;
  const { steamId } = req.user;

  const guides = db.prepare(`
    SELECT g.*,
      COALESCE((SELECT value FROM guide_votes WHERE guide_id = g.id AND steam_id = ?), 0) as user_vote
    FROM guides g
    WHERE g.appid = ?
    ORDER BY g.votes DESC, g.created_at DESC
  `).all(steamId, appid);

  // Groupe par achievement
  const grouped = {};
  for (const g of guides) {
    const key = g.achievement;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push({ ...g, tags: JSON.parse(g.tags || "[]") });
  }

  res.json({ guides: grouped });
});

// ── GET /api/guides/:appid/:achievement ───────────────────────────────────────
// Guides pour un succès spécifique
router.get("/:appid/:achievement", requireAuth, (req, res) => {
  const { appid, achievement } = req.params;
  const { steamId } = req.user;

  const guides = db.prepare(`
    SELECT g.*,
      COALESCE((SELECT value FROM guide_votes WHERE guide_id = g.id AND steam_id = ?), 0) as user_vote
    FROM guides g
    WHERE g.appid = ? AND g.achievement = ?
    ORDER BY g.votes DESC, g.created_at DESC
  `).all(steamId, appid, achievement);

  res.json({ guides: guides.map(g => ({ ...g, tags: JSON.parse(g.tags || "[]") })) });
});

// ── POST /api/guides ──────────────────────────────────────────────────────────
// Créer un guide
router.post("/", requireAuth, (req, res) => {
  const { steamId, personaname } = req.user;
  const { appid, achievement, link, note, difficulty, tags = [] } = req.body;

  if (!appid || !achievement) {
    return res.status(400).json({ error: "appid et achievement sont requis" });
  }
  if (!link && !note) {
    return res.status(400).json({ error: "Un lien ou une note est requis" });
  }
  if (difficulty && !VALID_DIFF.includes(difficulty)) {
    return res.status(400).json({ error: "Difficulté invalide" });
  }
  const cleanTags = tags.filter(t => VALID_TAGS.includes(t));

  // Un user = 1 guide par succès
  const existing = db.prepare(
    "SELECT id FROM guides WHERE appid = ? AND achievement = ? AND steam_id = ?"
  ).get(appid, achievement, steamId);

  if (existing) {
    return res.status(409).json({ error: "Tu as déjà soumis un guide pour ce succès. Modifie-le plutôt." });
  }

  const result = db.prepare(`
    INSERT INTO guides (appid, achievement, steam_id, author_name, link, note, difficulty, tags)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(appid, achievement, steamId, personaname, link || null, note || null, difficulty || null, JSON.stringify(cleanTags));

  const guide = db.prepare("SELECT * FROM guides WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json({ guide: { ...guide, tags: JSON.parse(guide.tags) } });
});

// ── PUT /api/guides/:id ───────────────────────────────────────────────────────
// Modifier son propre guide
router.put("/:id", requireAuth, (req, res) => {
  const { id } = req.params;
  const { steamId } = req.user;
  const { link, note, difficulty, tags = [] } = req.body;

  const guide = db.prepare("SELECT * FROM guides WHERE id = ?").get(id);
  if (!guide)                   return res.status(404).json({ error: "Guide introuvable" });
  if (guide.steam_id !== steamId) return res.status(403).json({ error: "Tu ne peux modifier que tes propres guides" });

  const cleanTags = tags.filter(t => VALID_TAGS.includes(t));

  db.prepare(`
    UPDATE guides SET link=?, note=?, difficulty=?, tags=?, updated_at=datetime('now') WHERE id=?
  `).run(link || null, note || null, difficulty || null, JSON.stringify(cleanTags), id);

  const updated = db.prepare("SELECT * FROM guides WHERE id = ?").get(id);
  res.json({ guide: { ...updated, tags: JSON.parse(updated.tags) } });
});

// ── DELETE /api/guides/:id ────────────────────────────────────────────────────
router.delete("/:id", requireAuth, (req, res) => {
  const { id } = req.params;
  const { steamId } = req.user;

  const guide = db.prepare("SELECT * FROM guides WHERE id = ?").get(id);
  if (!guide)                   return res.status(404).json({ error: "Guide introuvable" });
  if (guide.steam_id !== steamId) return res.status(403).json({ error: "Tu ne peux supprimer que tes propres guides" });

  db.prepare("DELETE FROM guides WHERE id = ?").run(id);
  res.json({ success: true });
});

// ── POST /api/guides/:id/vote ─────────────────────────────────────────────────
// Voter pour un guide (+1 ou -1)
router.post("/:id/vote", requireAuth, (req, res) => {
  const { id } = req.params;
  const { steamId } = req.user;
  const { value } = req.body; // 1 ou -1

  if (![1, -1].includes(value)) return res.status(400).json({ error: "Vote invalide" });

  const guide = db.prepare("SELECT * FROM guides WHERE id = ?").get(id);
  if (!guide) return res.status(404).json({ error: "Guide introuvable" });
  if (guide.steam_id === steamId) return res.status(403).json({ error: "Tu ne peux pas voter pour ton propre guide" });

  const existing = db.prepare("SELECT * FROM guide_votes WHERE guide_id = ? AND steam_id = ?").get(id, steamId);

  if (existing) {
    if (existing.value === value) {
      // Annule le vote
      db.prepare("DELETE FROM guide_votes WHERE guide_id = ? AND steam_id = ?").run(id, steamId);
      db.prepare("UPDATE guides SET votes = votes - ? WHERE id = ?").run(value, id);
    } else {
      // Change le vote
      db.prepare("UPDATE guide_votes SET value = ? WHERE guide_id = ? AND steam_id = ?").run(value, id, steamId);
      db.prepare("UPDATE guides SET votes = votes + ? WHERE id = ?").run(value * 2, id);
    }
  } else {
    db.prepare("INSERT INTO guide_votes (guide_id, steam_id, value) VALUES (?, ?, ?)").run(id, steamId, value);
    db.prepare("UPDATE guides SET votes = votes + ? WHERE id = ?").run(value, id);
  }

  const updated = db.prepare("SELECT * FROM guides WHERE id = ?").get(id);
  res.json({ votes: updated.votes });
});

export default router;
