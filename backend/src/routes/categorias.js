const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/categorias
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT id, nome, descricao FROM categorias ORDER BY id');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
