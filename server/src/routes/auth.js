import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { body, validationResult } from "express-validator";
import { query } from "../db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";

export const authRouter = Router();

function signToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

authRouter.post(
  "/register",
  [
    body("name").trim().isLength({ min: 2, max: 120 }).withMessage("Nom invalide."),
    body("email").isEmail().withMessage("Email invalide.").normalizeEmail(),
    body("password").isLength({ min: 8 }).withMessage("Le mot de passe doit contenir au moins 8 caractères."),
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { name, email, password } = req.body;

    const existing = await query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.rowCount > 0) {
      return res.status(409).json({ error: "Un compte existe déjà avec cet email." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, created_at",
      [name, email, passwordHash]
    );
    const user = result.rows[0];

    // Give every new user a starter board so the app isn't empty on first login
    const board = await query(
      "INSERT INTO boards (user_id, name) VALUES ($1, $2) RETURNING id",
      [user.id, "Mon premier tableau"]
    );
    const defaultColumns = ["À faire", "En cours", "Terminé"];
    for (let i = 0; i < defaultColumns.length; i++) {
      await query("INSERT INTO columns (board_id, name, position) VALUES ($1, $2, $3)", [
        board.rows[0].id,
        defaultColumns[i],
        i,
      ]);
    }

    const token = signToken(user.id);
    res.status(201).json({ token, user });
  })
);

authRouter.post(
  "/login",
  [
    body("email").isEmail().withMessage("Email invalide.").normalizeEmail(),
    body("password").notEmpty().withMessage("Mot de passe requis."),
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { email, password } = req.body;
    const result = await query(
      "SELECT id, name, email, password_hash FROM users WHERE email = $1",
      [email]
    );
    const user = result.rows[0];

    const passwordMatches = user ? await bcrypt.compare(password, user.password_hash) : false;
    if (!user || !passwordMatches) {
      return res.status(401).json({ error: "Email ou mot de passe incorrect." });
    }

    const token = signToken(user.id);
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  })
);

authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await query("SELECT id, name, email, created_at FROM users WHERE id = $1", [
      req.userId,
    ]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Utilisateur introuvable." });
    }
    res.json({ user: result.rows[0] });
  })
);
