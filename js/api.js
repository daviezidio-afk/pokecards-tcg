// js/api.js — Menu Responsivo + Consumo da PokéAPI (Arquitetura Modular)

const URL_API = "https://pokeapi.co/api/v2";
const QUANTIDADE_CARTAS = 6;

const TIPOS_PT = {
  fire: "Fogo",
  water: "Água",
  grass: "Planta",
  ground: "Terra",
  electric: "Elétrico",
};

// Menu Mobile (compatível com o global.css)
document.addEventListener("DOMContentLoaded", () => {
  const btnMenu = document.getElementById("btn-menu-mobile");
  const navLinks = document.getElementById("nav-links");

  if (btnMenu && navLinks) {
    btnMenu.addEventListener("click", () => {
      navLinks.classList.toggle("aberto");
    });
  }
});

// Extrai o HP e os dados básicos de HP diretamente do objeto recebido da PokéAPI.
function extrairPokemonHp(data) {
  // Procura o item de estatística cujo nome corresponde ao atributo HP.
  const hpEntry = data.stats.find((item) => item.stat.name === "hp");

  // Mantém o formato de retorno mesmo quando o HP não estiver disponível.
  if (!hpEntry) {
    return { name: data.name, hp: "-", effort: 0 };
  }

  // Retorna nome, valor base de HP e esforço usado para essa estatística.
  return {
    name: data.name,
    hp: hpEntry.base_stat,
    effort: hpEntry.effort,
  };
}

// Função auxiliar para extrair Ataque e Defesa mantendo o mesmo padrão.
function extrairStat(data, nomeStat) {
  const statEntry = data.stats.find((item) => item.stat.name === nomeStat);
  return statEntry ? statEntry.base_stat : "-";
}

// Monta a estrutura visual reutilizada pelas cartas de Pokémon (compatível com seu CSS).
function criarHtmlCardPokemon(p) {
  const img =
    p.sprites.other?.["official-artwork"]?.front_default ||
    p.sprites.front_default ||
    "../img/logo.png";

  const numero = String(p.id).padStart(3, "0");
  const altura = (p.height / 10).toFixed(1).replace(".", ",");
  const peso = (p.weight / 10).toFixed(1).replace(".", ",");

  const { hp } = extrairPokemonHp(p);
  const ataque = extrairStat(p, "attack");
  const defesa = extrairStat(p, "defense");

  const badges = p.types
    .map((t) => {
      const nomeTipo = t.type.name;
      const textoTipo = TIPOS_PT[nomeTipo] || nomeTipo;
      return `<span class="badge tipo tipo-${nomeTipo}">${textoTipo}</span>`;
    })
    .join("");

  return `
    <article class="carta tcg-card">
      <header class="carta-topo">
        <h3 class="carta-nome">${p.name.toUpperCase()}</h3>
        <span class="carta-hp">HP <strong class="valor-hp">${hp}</strong></span>
      </header>

      <figure class="carta-imagem">
        <img src="${img}" alt="Arte oficial de ${p.name}" loading="lazy">
      </figure>

      <p class="carta-faixa">Nº #${numero} · Altura: ${altura} m · Peso: ${peso} kg</p>

      <div class="carta-tipos">${badges}</div>

      <div class="carta-status">
        <span>ATK: <strong class="valor-ataque">${ataque}</strong></span>
        <span>DEF: <strong class="valor-defesa">${defesa}</strong></span>
      </div>

      <footer class="carta-rodape">PokéCards TCG · #${numero}</footer>
    </article>`;
}

// Carrega os primeiros seis Pokémon de um tipo e cria suas cartas na página.
async function carregarCardsPorTipo(tipo, idContainer) {
  const container = document.getElementById(idContainer);
  const boxMensagem = document.getElementById("mensagem");

  if (!container) return;

  // Mostra o feedback visual de carregamento usando as suas classes do global.css
  if (boxMensagem) {
    boxMensagem.className = "estado-box carregando";
    boxMensagem.style.display = "block";
    boxMensagem.innerHTML = `
      <div class="loader-quadrado"></div>
      <p><strong>Carregando cartas...</strong></p>
    `;
  }

  try {
    // Busca a lista de Pokémon vinculada ao tipo informado.
    const resTipo = await fetch(`${URL_API}/type/${encodeURIComponent(tipo)}`);

    if (!resTipo.ok) {
      throw new Error(`Erro ao buscar tipo (${resTipo.status})`);
    }

    const dadosTipo = await resTipo.json();

    // Seleciona somente os seis primeiros resultados da lista do tipo.
    const seisPrimeiros = dadosTipo.pokemon.slice(0, QUANTIDADE_CARTAS);

    // Cria uma requisição individual para obter os detalhes de cada Pokémon em paralelo.
    const promessas = seisPrimeiros.map(async (item) => {
      const resDetalhes = await fetch(item.pokemon.url);
      if (!resDetalhes.ok) {
        throw new Error(`Erro ao buscar Pokémon (${resDetalhes.status})`);
      }
      return await resDetalhes.json();
    });

    // Aguarda todas as requisições de detalhes serem concluídas.
    const pokemons = await Promise.all(promessas);

    // Esconde a mensagem de carregamento e insere as cartas no HTML.
    if (boxMensagem) {
      boxMensagem.style.display = "none";
      boxMensagem.innerHTML = "";
    }

    const cartas = pokemons.map(criarHtmlCardPokemon);
    container.innerHTML = cartas.join("");
  } catch (erro) {
    console.error("Erro na PokéAPI:", erro);

    if (boxMensagem) {
      boxMensagem.className = "estado-box estado-erro";
      boxMensagem.style.display = "block";
      boxMensagem.innerHTML = `
        <h3>Não foi possível carregar as cartas</h3>
        <p>Verifique sua conexão com a internet e tente novamente.</p>
        <button class="btn-solido" onclick="carregarCardsPorTipo('${tipo}', '${idContainer}')">Tentar de novo</button>
      `;
    }
  }
}

// Inicialização automática lendo o data-tipo do <body> (funciona em todas as 5 páginas elementais)
const tipoDaPagina = document.body.dataset.tipo;
if (tipoDaPagina) {
  carregarCardsPorTipo(tipoDaPagina, "cartas");
}