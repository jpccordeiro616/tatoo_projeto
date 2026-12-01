// API
const API = 'http://localhost:3000/api';

// Transforma valor em decimal
function preco(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
