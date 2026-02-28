/**
 * Steam OpenID 2.0 — implémentation manuelle sans dépendance externe
 * Plus fiable que le package "openid"
 */
import express from "express";
import jwt from "jsonwebtoken";
import fetch from "node-fetch";

const router = express.Router();

const SERVER_URL = process.env.SERVER_URL || "http://localhost:3001";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
const RETURN_URL  = `${SERVER_URL}/auth/steam/callback`;
const STEAM_LOGIN = "https://steamcommunity.com/openid/login";

// ── Étape 1 : Redirige vers Steam ──────────────────────────────────────────
router.get("/steam", (_req, res) => {
  const params = new URLSearchParams({
    "openid.ns":         "http://specs.openid.net/auth/2.0",
    "openid.mode":       "checkid_setup",
    "openid.return_to":  RETURN_URL,
    "openid.realm":      SERVER_URL,
    "openid.identity":   "http://specs.openid.net/auth/2.0/identifier_select",
    "openid.claimed_id": "http://specs.openid.net/auth/2.0/identifier_select",
  });
  res.redirect(`${STEAM_LOGIN}?${params.toString()}`);
});

// ── Étape 2 : Callback Steam ───────────────────────────────────────────────
router.get("/steam/callback", async (req, res) => {
  const query = req.query;

  // Vérification basique
  if (query["openid.mode"] !== "id_res") {
    return res.redirect(`${CLIENT_URL}?auth_error=cancelled`);
  }

  // Extrait le SteamID depuis claimed_id
  // Format : https://steamcommunity.com/openid/id/76561198XXXXXXXXX
  const claimedId = query["openid.claimed_id"] || "";
  const steamId   = claimedId.split("/").pop();

  if (!steamId || !/^\d{17}$/.test(steamId)) {
    return res.redirect(`${CLIENT_URL}?auth_error=invalid_steamid`);
  }

  // Vérifie la réponse auprès de Steam (validation côté serveur)
  try {
    const verifyParams = new URLSearchParams({ ...query, "openid.mode": "check_authentication" });
    const verifyRes = await fetch(STEAM_LOGIN, {
      method:  "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body:    verifyParams.toString(),
    });
    const verifyText = await verifyRes.text();
    if (!verifyText.includes("is_valid:true")) {
      return res.redirect(`${CLIENT_URL}?auth_error=invalid_assertion`);
    }
  } catch {
    return res.redirect(`${CLIENT_URL}?auth_error=verification_failed`);
  }

  // Récupère le profil Steam
  try {
    const profileRes = await fetch(
      `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${process.env.STEAM_API_KEY}&steamids=${steamId}`
    );
    const { response: { players: [player = {}] = [] } = {} } = await profileRes.json();

    const token = jwt.sign(
      {
        steamId,
        personaname: player.personaname || "Joueur",
        avatar:      player.avatarmedium || player.avatar || "",
        profileurl:  player.profileurl   || "",
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.redirect(`${CLIENT_URL}?token=${token}`);
  } catch {
    res.redirect(`${CLIENT_URL}?auth_error=profile_fetch_failed`);
  }
});

// ── GET /auth/me ───────────────────────────────────────────────────────────
router.get("/me", (req, res) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ error: "Non authentifié" });
  try {
    const user = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    res.json({ user });
  } catch {
    res.status(401).json({ error: "Token invalide" });
  }
});

export default router;
