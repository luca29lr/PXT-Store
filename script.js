const imagens = JSON.parse(document.getElementById("imagens-loja").textContent);

// Catálogo da loja. Os preços estão em centavos para facilitar as contas.
const produtos = [
    { id: 'teclado', nome: 'Teclado Wooting 60HE', grupo: 'Periféricos', tipo: 'Teclado mecânico', preco: 179900, antigo: 250000, descricao: 'Teclado mecânico compacto com iluminação RGB.' },
    { id: 'mouse', nome: 'Mouse Gamer Sem Fio Logitech G PRO 2', grupo: 'Periféricos', tipo: 'Mouse gamer', preco: 61490, antigo: 92900, descricao: 'Mouse sem fio com design ambidestro.' },
    { id: 'headset', nome: 'Headset Gamer Over-Ear', grupo: 'Periféricos', tipo: 'Headset', preco: 24990, antigo: 29990, descricao: 'Headset com almofadas acolchoadas e microfone de haste.' },
    { id: 'caixas-som', nome: 'Caixas de Som Compactas 2.0', grupo: 'Periféricos', tipo: 'Áudio', preco: 15990, antigo: 19990, descricao: 'Par de caixas compactas com controle de volume frontal.' },
    { id: 'mousepad-xl', nome: 'Mousepad Gamer XL', grupo: 'Periféricos', tipo: 'Mousepad', preco: 6990, antigo: 8990, descricao: 'Mousepad estendido com borda costurada.' },
    { id: 'controle-usb', nome: 'Controle Gamer USB', grupo: 'Periféricos', tipo: 'Controle', preco: 17990, antigo: 21990, descricao: 'Controle com fio USB e dois analógicos para PC.' },
    { id: 'mousepad', nome: 'Mousepad Artisan FX Zero XL', grupo: 'Periféricos', tipo: 'Mousepad', preco: 66990, antigo: 79000, descricao: 'Mousepad fabricado no Japão, com base antiderrapante de PORON e superfície de alta precisão.' },
    { id: 'ryzen-5800', nome: 'AMD Ryzen 7 5800X3D', grupo: 'Processadores', tipo: 'Processador', preco: 213900, antigo: 249900, descricao: 'Processador AMD Ryzen 7 da linha 5000.' },
    { id: 'intel-i7', nome: 'Intel Core i7-14700KF', grupo: 'Processadores', tipo: 'Processador', preco: 204999, antigo: 229900, descricao: 'Processador Intel Core i7 de 14ª geração.' },
    { id: 'ryzen-9800', nome: 'AMD Ryzen 7 9800X3D', grupo: 'Processadores', tipo: 'Processador', preco: 249900, antigo: 279900, descricao: 'Processador AMD Ryzen 7 da linha 9000.' },
    { id: 'intel-i3', nome: 'Intel Core i3-10100F', grupo: 'Processadores', tipo: 'Processador', preco: 52940, antigo: 59900, descricao: 'Processador Intel Core i3 de 10ª geração.' }
];

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function formatarPreco(centavos) {
    return moeda.format(centavos / 100);
}

function parametros() {
    const endereco = window.location.hash.slice(1);
    const consulta = endereco.split("?")[1];
    return new URLSearchParams(consulta || "");
}

function lerCarrinho() {
    return JSON.parse(localStorage.getItem('pxt-cart') || '{}');
}

function salvarCarrinho(carrinho) {
    localStorage.setItem('pxt-cart', JSON.stringify(carrinho));
}

function calcularTotal(carrinho) {
    let total = 0;
    for (const produto of produtos) {
        total += produto.preco * (carrinho[produto.id] || 0);
    }
    return total;
}

// Vitrine e catálogo
function mostrarCatalogo(inicio) {
    const lista = document.getElementById('produtos');
    const busca = inicio ? '' : parametros().get('busca');
    const categoria = inicio ? '' : parametros().get('categoria');
    const titulo = document.getElementById('titulo-catalogo');

    if (busca) {
        titulo.textContent = 'Resultados para “' + busca + '”';
        document.querySelector('.busca input').value = busca;
    } else if (categoria) {
        titulo.textContent = categoria;
    }

    for (const produto of produtos) {
        if (busca && !produto.nome.toLowerCase().includes(busca.toLowerCase().trim())) {
            continue;
        }
        if (categoria && produto.grupo !== categoria) {
            continue;
        }

        let destino = lista;
        if (inicio && produto.grupo === 'Processadores') {
            destino = document.getElementById('processadores');
        }

        // O HTML abaixo usa apenas os produtos definidos no início do arquivo.
        destino.insertAdjacentHTML('beforeend', `
            <a class="cartao" href="#produto?id=${produto.id}">
                <img src="${imagens[produto.id]}" alt="">
                <div>
                    <p class="rotulo">${produto.tipo}</p>
                    <h3>${produto.nome}</h3>
                    <del>${formatarPreco(produto.antigo)}</del><br>
                    <strong>${formatarPreco(produto.preco)}</strong>
                </div>
            </a>`);
    }

    if (!inicio && lista.children.length === 0) {
        document.getElementById('aviso-catalogo').hidden = false;
    }
}

// Produto
let quantidade = 1;
let produtoSelecionado;

function mostrarProduto() {
    const id = parametros().get('id') || 'teclado';
    produtoSelecionado = produtos.find(function (produto) {
        return produto.id === id;
    });

    if (!produtoSelecionado) {
        document.getElementById('produto').hidden = true;
        document.getElementById('descricao').hidden = true;
        document.getElementById('produto-indisponivel').hidden = false;
        return;
    }

    const foto = document.getElementById('foto-produto');
    foto.src = imagens[id];
    foto.alt = produtoSelecionado.nome;
    document.getElementById('nome-produto').textContent = produtoSelecionado.nome;
    document.getElementById('categoria-produto').textContent = produtoSelecionado.tipo;
    document.getElementById('preco-produto').textContent = formatarPreco(produtoSelecionado.preco);
    document.getElementById('preco-antigo').textContent = formatarPreco(produtoSelecionado.antigo);
    document.getElementById('descricao-produto').textContent = produtoSelecionado.descricao + ' Entrega estimada em 3 a 5 dias úteis.';
    mostrarFavorito();
}

function alterarQuantidade(valor) {
    quantidade = Math.min(99, Math.max(1, quantidade + valor));
    document.getElementById('quantidade').textContent = quantidade;
}

function mostrarFavorito() {
    const botao = document.getElementById('favorito');
    const favoritos = JSON.parse(localStorage.getItem('pxt-favorites') || '[]');
    const favorito = favoritos.includes(produtoSelecionado.id);
    botao.textContent = favorito ? '♥' : '♡';
    botao.setAttribute('aria-pressed', favorito);
}

function favoritar() {
    const favoritos = JSON.parse(localStorage.getItem('pxt-favorites') || '[]');
    const posicao = favoritos.indexOf(produtoSelecionado.id);
    if (posicao === -1) {
        favoritos.push(produtoSelecionado.id);
    } else {
        favoritos.splice(posicao, 1);
    }
    localStorage.setItem('pxt-favorites', JSON.stringify(favoritos));
    mostrarFavorito();
}

function adicionarAoCarrinho() {
    const carrinho = lerCarrinho();
    const id = produtoSelecionado.id;
    carrinho[id] = Math.min(99, (carrinho[id] || 0) + quantidade);
    salvarCarrinho(carrinho);
    window.location.hash = '#carrinho';
}

// Carrinho
function alterarCarrinho(id, valor) {
    const carrinho = lerCarrinho();
    carrinho[id] = Math.min(99, carrinho[id] + valor);
    if (carrinho[id] < 1) {
        delete carrinho[id];
    }
    salvarCarrinho(carrinho);
    mostrarCarrinho();
}

function removerProduto(id) {
    const carrinho = lerCarrinho();
    delete carrinho[id];
    salvarCarrinho(carrinho);
    mostrarCarrinho();
}

function esvaziarCarrinho() {
    salvarCarrinho({});
    mostrarCarrinho();
}

function mostrarCarrinho() {
    const carrinho = lerCarrinho();
    const itens = document.getElementById('itens');
    let contagem = 0;
    itens.innerHTML = '';

    for (const produto of produtos) {
        const unidades = carrinho[produto.id];
        if (!unidades) {
            continue;
        }
        contagem += unidades;
        itens.insertAdjacentHTML('beforeend', `
            <article class="item">
                <img src="${imagens[produto.id]}" alt="">
                <div>
                    <h2><a href="#produto?id=${produto.id}">${produto.nome}</a></h2>
                    <p><strong>${formatarPreco(produto.preco * unidades)}</strong></p>
                    <div class="quantidade">
                        <button type="button" onclick="alterarCarrinho('${produto.id}', -1)" aria-label="Diminuir quantidade" ${unidades === 1 ? 'disabled' : ''}>−</button>
                        <span>${unidades}</span>
                        <button type="button" onclick="alterarCarrinho('${produto.id}', 1)" aria-label="Aumentar quantidade" ${unidades === 99 ? 'disabled' : ''}>+</button>
                        <button class="acao-texto" type="button" onclick="removerProduto('${produto.id}')">Remover</button>
                    </div>
                </div>
            </article>`);
    }
    document.getElementById('contagem').textContent = contagem > 0 ? contagem + (contagem === 1 ? ' item' : ' itens') : 'Seu carrinho está vazio.';
    document.getElementById('resumo-carrinho').hidden = contagem === 0;
    document.getElementById('total-carrinho').textContent = formatarPreco(calcularTotal(carrinho));
}

// Compra
function mostrarCheckout() {
    const carrinho = lerCarrinho();
    const total = calcularTotal(carrinho);
    const resumo = document.getElementById('resumo-checkout');
    document.getElementById('checkout').hidden = total === 0;
    document.getElementById('checkout-vazio').hidden = total !== 0;
    document.getElementById('total-checkout').textContent = formatarPreco(total);
    resumo.innerHTML = '';

    for (const produto of produtos) {
        const unidades = carrinho[produto.id];
        if (unidades) {
            const item = document.createElement('li');
            item.textContent = unidades + ' × ' + produto.nome + ' · ' + formatarPreco(unidades * produto.preco);
            resumo.appendChild(item);
        }
    }
    mostrarPagamento(document.querySelector('input[name="pagamento"]:checked').value);
}

function mostrarPagamento(forma) {
    const instrucao = document.getElementById('instrucao-pagamento');
    document.getElementById('cartao-demo').hidden = forma !== 'Cartão';
    instrucao.hidden = forma === 'Cartão';
    instrucao.textContent = forma === 'Pix' ? 'O pagamento por Pix será simulado.' : 'O pagamento por boleto será simulado.';
}

function confirmarPedido(evento) {
    evento.preventDefault();
    const total = calcularTotal(lerCarrinho());
    if (total === 0) {
        mostrarCheckout();
        return;
    }

    const campos = evento.target.elements;
    let endereco = campos.endereco.value.trim();
    if (campos.complemento.value.trim()) {
        endereco += ', ' + campos.complemento.value.trim();
    }
    const pedido = {
        id: 'PXT-' + Date.now().toString().slice(-7),
        payment: campos.pagamento.value,
        total: total,
        street: endereco,
        city: campos.cidade.value.trim(),
        state: campos.estado.value.trim().toUpperCase()
    };

    localStorage.setItem('pxt-order', JSON.stringify(pedido));
    salvarCarrinho({});
    window.location.hash = '#pedido';
}

// Pedido
function mostrarPedido() {
    const pedido = JSON.parse(localStorage.getItem('pxt-order') || 'null');
    document.getElementById('sem-pedido').hidden = pedido !== null;
    document.getElementById('pedido').hidden = pedido === null;
    if (!pedido) {
        return;
    }
    let forma = pedido.payment;
    if (forma === 'Cartão') {
        forma = 'Cartão •••• 4821';
    }
    let endereco = pedido.street;
    if (pedido.complement) {
        endereco += ', ' + pedido.complement;
    }
    document.getElementById('numero-pedido').textContent = '#' + pedido.id;
    document.getElementById('pagamento-pedido').textContent = forma;
    document.getElementById('total-pedido').textContent = formatarPreco(pedido.total);
    document.getElementById('endereco-pedido').textContent = endereco + ' — ' + pedido.city + ', ' + pedido.state;
}

// Acesso
function preencherAcesso() {
    const email = localStorage.getItem('pxt-email');
    if (email) {
        document.getElementById('email').value = email;
        document.getElementById('lembrar').checked = true;
    }
    if (parametros().has('cadastro')) {
        document.getElementById('aviso-acesso').textContent = 'Cadastro simulado. Você já pode testar o acesso.';
    }
}

function acessar(evento) {
    evento.preventDefault();
    if (document.getElementById('lembrar').checked) {
        localStorage.setItem('pxt-email', document.getElementById('email').value);
    } else {
        localStorage.removeItem('pxt-email');
    }
    window.location.hash = '#inicio';
}

function recuperarSenha() {
    document.getElementById('aviso-acesso').textContent = 'A recuperação de senha não está disponível na demonstração.';
}

// Cadastro
function cadastrar(evento) {
    evento.preventDefault();
    const campos = evento.target.elements;
    if (campos.senha.value !== campos.confirmacao.value) {
        document.getElementById('aviso-cadastro').textContent = 'As senhas precisam ser iguais.';
        campos.confirmacao.focus();
        return;
    }
    window.location.hash = '#acesso?cadastro=ok';
}

function mostrarSenha(mostrar) {
    document.getElementById('senha-cadastro').type = mostrar ? 'text' : 'password';
}

function acessoSocial() {
    document.getElementById('aviso-cadastro').textContent = 'O acesso com Google ou Apple não está disponível na demonstração.';
}

// Navegação entre as telas do mesmo arquivo HTML.
function mostrarTela() {
    let nome = window.location.hash.slice(1).split("?")[0] || "inicio";
    let modelo = document.getElementById("tela-" + nome);

    if (!modelo) {
        nome = "inicio";
        modelo = document.getElementById("tela-inicio");
    }

    const conteudo = document.getElementById("conteudo");
    conteudo.replaceChildren(modelo.content.cloneNode(true));
    document.title = modelo.dataset.titulo;

    // Preenche os dados que variam de uma tela para outra.
    switch (nome) {
        case "inicio":
            document.getElementById("imagem-vitrine").src = imagens.vitrine;
            mostrarCatalogo(true);
            break;
        case "catalogo":
            mostrarCatalogo(false);
            break;
        case "produto":
            quantidade = 1;
            mostrarProduto();
            break;
        case "carrinho":
            mostrarCarrinho();
            break;
        case "compra":
            mostrarCheckout();
            break;
        case "pedido":
            mostrarPedido();
            break;
        case "acesso":
            preencherAcesso();
            break;
    }

    window.scrollTo(0, 0);
}

function pesquisarProduto(evento) {
    evento.preventDefault();
    const busca = evento.target.elements.busca.value.trim();
    window.location.hash = busca ? "#catalogo?busca=" + encodeURIComponent(busca) : "#catalogo";
}

document.getElementById("form-busca").addEventListener("submit", pesquisarProduto);
window.addEventListener("hashchange", mostrarTela);
mostrarTela();
