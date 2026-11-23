const express = require('express');
const db = require('../db');

const router = express.Router();

// POST /api/contatos — salva a mensagem do formulário de contato
router.post('/', async (req, res, next) => {
  const nome = String(req.body.nome || '').trim();
  const email = String(req.body.email || '').trim();
  const telefone = String(req.body.telefone || '').trim();
  const mensagem = String(req.body.mensagem || '').trim();
  const servicoId = req.body.servico_id ? Number(req.body.servico_id) : null;

  const erros = [];
  if (!nome) erros.push('Informe seu nome.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) erros.push('E-mail inválido.');
  if (telefone.replace(/\D/g, '').length < 10) erros.push('Informe o telefone com DDD.');
  if (!mensagem) erros.push('Escreva a mensagem.');
  if (erros.length) return res.status(400).json({ erro: erros.join(' ') });

  try {
    const [result] = await db.query(
      'INSERT INTO contatos (nome, email, telefone, servico_id, mensagem) VALUES (?, ?, ?, ?, ?)',
      [nome, email, telefone, servicoId, mensagem]
    );
    res.status(201).json({ id: result.insertId, mensagem: 'Mensagem enviada! Respondemos em até 1 dia útil.' });
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ erro: 'Serviço não existe.' });
    next(err);
  }
});

// GET /api/contatos — lista as mensagens (para o admin)
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT ct.id, ct.nome, ct.email, ct.telefone, ct.mensagem, ct.enviado_em, s.nome AS servico
        FROM contatos ct
        LEFT JOIN servicos s ON s.id = ct.servico_id
       ORDER BY ct.enviado_em DESC`);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
