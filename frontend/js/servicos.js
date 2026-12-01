// Busca os serviços na API e mostra na página
async function carregarServicos() {
  const lista = document.getElementById('lista');

  try {
    const resposta = await fetch(API + '/servicos');
    const servicos = await resposta.json();

    lista.innerHTML = '';
    for (const s of servicos) {
      const div = document.createElement('div');
      div.className = 'servico';

      const titulo = document.createElement('h3');
      titulo.textContent = s.nome;

      const info = document.createElement('p');
      info.textContent = `${s.categoria} - a partir de ${preco(s.preco_a_partir)} - ${s.duracao_estimada}`;

      const descricao = document.createElement('p');
      descricao.textContent = s.descricao;

      div.append(titulo, info, descricao);
      lista.appendChild(div);
    }

    if (servicos.length === 0) lista.textContent = 'Nenhum serviço cadastrado.';
  } catch (erro) {
    lista.textContent = 'Erro ao carregar os serviços. A API está rodando?';
  }
}

carregarServicos();
