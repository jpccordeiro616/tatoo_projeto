const form = document.getElementById('form-contato');
const aviso = document.getElementById('aviso');

// Coloca os serviços do banco no select
fetch(API + '/servicos')
  .then((resposta) => resposta.json())
  .then((servicos) => {
    for (const s of servicos) {
      form.servico_id.add(new Option(s.nome, s.id));
    }
  })
  .catch(() => {});

// Envia o formulário para a API
form.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const dados = {
    nome: form.nome.value,
    email: form.email.value,
    telefone: form.telefone.value,
    servico_id: form.servico_id.value || null,
    mensagem: form.mensagem.value,
  };

  try {
    const resposta = await fetch(API + '/contatos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    const resultado = await resposta.json();

    if (resposta.ok) {
      aviso.textContent = resultado.mensagem;
      aviso.className = 'sucesso';
      form.reset();
    } else {
      aviso.textContent = 'Erro: ' + resultado.erro;
      aviso.className = 'erro';
    }
  } catch (erro) {
    aviso.textContent = 'Erro: não foi possível conectar à API.';
    aviso.className = 'erro';
  }
});
