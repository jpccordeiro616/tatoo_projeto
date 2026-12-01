require('dotenv').config();
const path = require('path');
const express = require('express');
const db = require('./db');

const app = express();
app.use(express.json());

// Frontend
app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

app.get('/api/status', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT COUNT(*) AS total FROM servicos');
    res.json({ api: 'ok', banco: 'ok', servicos: rows[0].total });
  } catch (err) {
    res.status(500).json({ api: 'ok', banco: 'erro', detalhe: err.message });
  }
});

// API
app.use('/api/servicos', require('./routes/servicos'));
app.use('/api/categorias', require('./routes/categorias'));
app.use('/api/contatos', require('./routes/contatos'));

// PRA QUANDO DER ERRO CHAMAR ISSO
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ erro: 'Erro interno no servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API rodando em http://localhost:${PORT}`));
