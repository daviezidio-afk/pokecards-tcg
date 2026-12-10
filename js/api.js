// js/api.js — Menu Mobile + PokéAPI Ultra Enxuto

const URL_API = "https://pokeapi.co/api/v2";
const QUANTIDADE_CARTAS = 6;

const TIPOS_PT = {
  fire: "Fogo",
  water: "Água",
  grass: "Planta",
  ground: "Terra",
  electric: "Elétrico",
};

// 1. Menu Mobile
document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("btn-menu-mobile");
  const nav = document.getElementById("nav-links");
  if (btn && nav) btn.onclick = () => nav.classList.toggle("aberto");
});

// 2. Busca HP, Ataque ou Defesa no array stats
const pegarStat = (pokemon, nome) =>
  pokemon.stats.find((s) => s.stat.name === nome)?.base_stat ?? "-";

// 3. Monta o HTML da carta
function criarHtmlCardPokemon(p) {
  const img = p.sprites.other?.["official-artwork"]?.front_default || p.sprites.front_default || "../img/logo.png";
  const num = String(p.id).padStart(3, "0");
  const alt = (p.height / 10).toFixed(1).replace(".", ",");
  const peso = (p.weight / 10).toFixed(1).replace(".", ",");
  const badges = p.types
    .map((t) => `<span class="badge tipo tipo-${t.type.name}">${TIPOS_PT[t.type.name] || t.type.name}</span>`)
    .join("");

  return `
    <article class="carta tcg-card">
      <header class="carta-topo">
        <h3 class="carta-nome">${p.name.toUpperCase()}</h3>
        <span class="carta-hp">HP <strong class="valor-hp">${pegarStat(p, "hp")}</strong></span>
      </header>
      <figure class="carta-imagem">
        <img src="${img}" alt="Arte oficial de ${p.name}" loading="lazy">
      </figure>
      <p class="carta-faixa">Nº #${num} · Altura: ${alt} m · Peso: ${peso} kg</p>
      <div class="carta-tipos">${badges}</div>
      <div class="carta-status">
        <span>ATK: <strong class="valor-ataque">${pegarStat(p, "attack")}</strong></span>
        <span>DEF: <strong class="valor-defesa">${pegarStat(p, "defense")}</strong></span>
      </div>
      <footer class="carta-rodape">PokéCards TCG · #${num}</footer>
    </article>`;
}

// 4. Mostra ou esconde mensagens (Loading / Erro)
function exibirMensagem(classe = "", html = "") {
  const box = document.getElementById("mensagem");
  if (!box) return;
  box.style.display = html ? "block" : "none";
  box.className = `estado-box ${classe}`;
  box.innerHTML = html;
}

// 5. Busca os 6 Pokémon na API e renderiza na tela
async function carregarCardsPorTipo(tipo, idContainer) {
  const container = document.getElementById(idContainer);
  if (!container) return;

  exibirMensagem("carregando", `<div class="loader-quadrado"></div><p><strong>Carregando cartas...</strong></p>`);

  try {
    const res = await fetch(`${URL_API}/type/${tipo}`);
    if (!res.ok) throw new Error();

    const { pokemon } = await res.json();
    const detalhes = await Promise.all(
      pokemon.slice(0, QUANTIDADE_CARTAS).map((item) => fetch(item.pokemon.url).then((r) => r.json()))
    );

    exibirMensagem();
    container.innerHTML = detalhes.map(criarHtmlCardPokemon).join("");
  } catch {
    exibirMensagem(
      "estado-erro",
      `<h3>Não foi possível carregar as cartas</h3>
       <p>Verifique sua conexão e tente novamente.</p>
       <button class="btn-solido" onclick="carregarCardsPorTipo('${tipo}', '${idContainer}')">Tentar de novo</button>`
    );
  }
}

//botao para trocar os 6 pokemons altomaticamente
async function carregarCardsPorTipo(tipo, idContainer) {
  const container = document.getElementById(idContainer);
  if (!container) return;

  container.innerHTML = "";
  exibirMensagem("carregando", `<div class="loader-quadrado"></div><p><strong>Carregando cartas...</strong></p>`);

  try {
    const { pokemon } = await (await fetch(`${URL_API}/type/${tipo}`)).json();
    const detalhes = await Promise.all(
      pokemon.sort(() => Math.random() - 0.5).slice(0, QUANTIDADE_CARTAS).map((i) => fetch(i.pokemon.url).then((r) => r.json()))
    );

    exibirMensagem();
    container.innerHTML = detalhes.map(criarHtmlCardPokemon).join("");
  } catch {
    exibirMensagem("estado-erro", `<h3>Erro ao carregar</h3><button class="btn-solido" onclick="carregarCardsPorTipo('${tipo}', '${idContainer}')">Tentar de novo</button>`);
  }
}

// 6. Inicia e cria o botão abaixo das cartas
if (document.body.dataset.tipo) {
  const tipo = document.body.dataset.tipo;
  carregarCardsPorTipo(tipo, "cartas");
  document.getElementById("cartas").insertAdjacentHTML("afterend", `<p style="text-align:center;margin-top:2rem"><button class="btn-solido" onclick="carregarCardsPorTipo('${tipo}', 'cartas')">Carregar outros 6</button></p>`);
}
