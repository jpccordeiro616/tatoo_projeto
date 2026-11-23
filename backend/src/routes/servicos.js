const express = require('express');
const db = require('../db');

const router = express.Router();

const SELECT_SERVICOS = `
  SELECT s.id, s.nome, s.descricao, s.preco_a_partir, s.duracao_estimada,
         s.imagem_url, s.destaque, s.categoria_id, c.nome AS categoria
    FROM servicos s
    JOIN categorias c ON c.id = s.categoria_id`;

// Confere os dados enviados e devolve os erros encontrados
function validar(body) {
  const dados = {
    nome: String(body.nome || '').trim(),
    descricao: String(body.descricao || '').trim(),
    duracao_estimada: String(body.duracao_estimada || '').trim(),
    preco_a_partir: Number(body.preco_a_partir),
    categoria_id: Number(body.categoria_id),
    imagem_url: String(body.imagem_url || '').trim() || null,
    destaque: Boolean(body.destaque),
  };

  const erros = [];
  if (!dados.nome) erros.push('Informe o nome.');
  if (!dados.descricao) erros.push('Informe a descrição.');
  if (!dados.duracao_estimada) erros.push('Informe a duração.');
  if (!(dados.preco_a_partir >= 0)) erros.push('Preço inválido.');
  if (!(dados.categoria_id > 0)) erros.push('Escolha uma categoria.');

  return { dados, erros };
}

// GET /api/servicos
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query(`${SELECT_SERVICOS} ORDER BY s.destaque DESC, s.nome`);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/servicos/:id
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query(`${SELECT_SERVICOS} WHERE s.id = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ erro: 'Serviço não encontrado' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/servicos
router.post('/', async (req, res, next) => {
  const { dados, erros } = validar(req.body);
  if (erros.length) return res.status(400).json({ erro: erros.join(' ') });

  try {
    const [result] = await db.query('INSERT INTO servicos SET ?', [dados]);
    res.status(201).json({ id: result.insertId, ...dados });
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ erro: 'Categoria não existe.' });
    next(err);
  }
});

// PUT /api/servicos/:id
router.put('/:id', async (req, res, next) => {
  const { dados, erros } = validar(req.body);
  if (erros.length) return res.status(400).json({ erro: erros.join(' ') });

  try {
    const [result] = await db.query('UPDATE servicos SET ? WHERE id = ?', [dados, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ erro: 'Serviço não encontrado' });
    res.json({ id: Number(req.params.id), ...dados });
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ erro: 'Categoria não existe.' });
    next(err);
  }
});

// DELETE /api/servicos/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM servicos WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ erro: 'Serviço não encontrado' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
