const form = document.getElementById('form-servico');
const tabela = document.getElementById('tabela');
const aviso = document.getElementById('aviso');
const tituloForm = document.getElementById('titulo-form');

let servicos = [];

// ---------- Login ----------
const formLogin = document.getElementById('form-login');
const painel = document.getElementById('painel');

function mostrarPainel(logado) {
  formLogin.hidden = logado;
  painel.hidden = !logado;
}

formLogin.addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (formLogin.elements.usuario.value === 'admin' && formLogin.elements.senha.value === 'admin') {
    sessionStorage.setItem('logado', 'sim');
    formLogin.reset();
    document.getElementById('aviso-login').textContent = '';
    mostrarPainel(true);
  } else {
    document.getElementById('aviso-login').textContent = 'Usuário ou senha incorretos.';
  }
});

document.getElementById('sair').onclick = () => {
  sessionStorage.removeItem('logado');
  mostrarPainel(false);
};

mostrarPainel(sessionStorage.getItem('logado') === 'sim');

function mostrarAviso(texto, tipo) {
  aviso.textContent = texto;
  aviso.className = tipo;
}

async function carregarCategorias() {
  const resposta = await fetch(API + '/categorias');
  const categorias = await resposta.json();
  for (const c of categorias) {
    form.elements.categoria_id.add(new Option(c.nome, c.id));
  }
}

// Monta a tabela serviços
async function carregarServicos() {
  const resposta = await fetch(API + '/servicos');
  servicos = await resposta.json();

  tabela.innerHTML = '';
  for (const s of servicos) {
    const linha = tabela.insertRow();
    linha.insertCell().textContent = s.nome;
    linha.insertCell().textContent = s.categoria;
    linha.insertCell().textContent = preco(s.preco_a_partir);

    const acoes = linha.insertCell();
    const editar = document.createElement('button');
    editar.textContent = 'Editar';
    editar.onclick = () => editarServico(s);
    const remover = document.createElement('button');
    remover.textContent = 'Remover';
    remover.onclick = () => removerServico(s);
    acoes.append(editar, ' ', remover);
  }
}

// Coloca os dados no formulario
function editarServico(s) {
  form.elements.id.value = s.id;
  form.elements.nome.value = s.nome;
  form.elements.categoria_id.value = s.categoria_id;
  form.elements.descricao.value = s.descricao;
  form.elements.preco_a_partir.value = s.preco_a_partir;
  form.elements.duracao_estimada.value = s.duracao_estimada;
  form.elements.destaque.checked = Boolean(s.destaque);
  tituloForm.textContent = 'Editando: ' + s.nome;
  window.scrollTo(0, 0);
}

function limparFormulario() {
  form.reset();
  form.elements.id.value = '';
  tituloForm.textContent = 'Novo serviço';
}

async function removerServico(s) {
  if (!confirm('Remover "' + s.nome + '"?')) return;

  const resposta = await fetch(API + '/servicos/' + s.id, { method: 'DELETE' });
  if (resposta.ok) {
    mostrarAviso('Serviço removido.', 'sucesso');
    if (form.elements.id.value == s.id) limparFormulario();
    carregarServicos();
  } else {
    const resultado = await resposta.json();
    mostrarAviso('Erro: ' + resultado.erro, 'erro');
  }
}

// Salvar
form.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const dados = {
    nome: form.elements.nome.value,
    categoria_id: form.elements.categoria_id.value,
    descricao: form.elements.descricao.value,
    preco_a_partir: form.elements.preco_a_partir.value,
    duracao_estimada: form.elements.duracao_estimada.value,
    destaque: form.elements.destaque.checked,
  };

  const id = form.elements.id.value;
  const url = id ? API + '/servicos/' + id : API + '/servicos';
  const metodo = id ? 'PUT' : 'POST';

  try {
    const resposta = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
      const resultado = await resposta.json();

    if (resposta.ok) {
      mostrarAviso(id ? 'Serviço alterado.' : 'Serviço cadastrado.', 'sucesso');
      limparFormulario();
      carregarServicos();
    } else {
      mostrarAviso('Erro: ' + resultado.erro, 'erro');
    }
  } catch (erro) {
    mostrarAviso('Erro: não foi possível conectar à API.', 'erro');
  }
});

document.getElementById('cancelar').onclick = limparFormulario;

carregarCategorias()
  .then(carregarServicos)
  .catch(() => mostrarAviso('Erro: não foi possível conectar à API.', 'erro'));
