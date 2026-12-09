// js/api.js — Menu Responsivo + Consumo da PokéAPI com Template

const URL_API = "https://pokeapi.co/api/v2";
const QUANTIDADE_CARTAS = 6;

const TIPOS_PT = {
  fire: "Fogo",
  water: "Água",
  grass: "Planta",
  ground: "Terra",
  electric: "Elétrico",
};

// Menu Mobile (compatível com o seu global.css)
document.addEventListener("DOMContentLoaded", () => {
  const btnMenu = document.getElementById("btn-menu-mobile");
  const navLinks = document.getElementById("nav-links");

  if (btnMenu && navLinks) {
    btnMenu.addEventListener("click", () => {
      navLinks.classList.toggle("aberto");
    });
  }
});

const tipoDaPagina = document.body.dataset.tipo;
const areaCartas = document.getElementById("cartas");
const mensagem = document.getElementById("mensagem");
const modeloCarta = document.getElementById("modelo-carta");

async function buscarPokemons() {
  mostrarCarregando();

  try {
    const resposta = await fetch(URL_API + "/type/" + tipoDaPagina);

    if (!resposta.ok) {
      throw new Error("Não foi possível buscar esse tipo de Pokémon.");
    }

    const dados = await resposta.json();
    const listaPokemons = dados.pokemon.slice(0, QUANTIDADE_CARTAS);

    const respostas = await Promise.all(
      listaPokemons.map(function (item) {
        return fetch(item.pokemon.url);
      })
    );

    const pokemons = await Promise.all(
      respostas.map(function (respostaPokemon) {
        if (!respostaPokemon.ok) {
          throw new Error("Não foi possível carregar um Pokémon.");
        }
        return respostaPokemon.json();
      })
    );

    esconderMensagem();

    pokemons.forEach(function (pokemon) {
      criarCarta(pokemon);
    });
  } catch (erro) {
    console.error("Falha na PokéAPI:", erro);
    mostrarErro();
  }
}

function criarCarta(pokemon) {
  const novaCarta = modeloCarta.content.cloneNode(true);
  const carta = novaCarta.querySelector(".carta");

  const imagemPokemon =
    pokemon.sprites.other?.["official-artwork"]?.front_default ||
    pokemon.sprites.front_default ||
    "../img/logo.png";

  const numero = String(pokemon.id).padStart(3, "0");
  const altura = (pokemon.height / 10).toFixed(1).replace(".", ",");
  const peso = (pokemon.weight / 10).toFixed(1).replace(".", ",");

  carta.querySelector(".carta-nome").textContent = pokemon.name.toUpperCase();
  carta.querySelector(".carta-hp .valor-hp").textContent = pegarStatus(pokemon, "hp");
  carta.querySelector(".carta-imagem img").src = imagemPokemon;
  carta.querySelector(".carta-imagem img").alt = "Arte oficial de " + pokemon.name;
  carta.querySelector(".carta-faixa").textContent =
    "Nº #" + numero + " · Altura: " + altura + " m · Peso: " + peso + " kg";
  carta.querySelector(".carta-rodape").textContent = "PokéCards TCG · #" + numero;

  const areaTipos = carta.querySelector(".carta-tipos");

  pokemon.types.forEach(function (item) {
    const nomeTipo = item.type.name;
    const etiqueta = document.createElement("span");

    etiqueta.classList.add("badge", "tipo", "tipo-" + nomeTipo);
    etiqueta.textContent = TIPOS_PT[nomeTipo] || nomeTipo;
    areaTipos.appendChild(etiqueta);
  });

  carta.querySelector(".valor-ataque").textContent = pegarStatus(pokemon, "attack");
  carta.querySelector(".valor-defesa").textContent = pegarStatus(pokemon, "defense");

  areaCartas.appendChild(novaCarta);
}

function pegarStatus(pokemon, nomeStatus) {
  const statusEncontrado = pokemon.stats.find(function (item) {
    return item.stat.name === nomeStatus;
  });

  return statusEncontrado ? statusEncontrado.base_stat : "-";
}

function mostrarCarregando() {
  areaCartas.textContent = "";
  mensagem.textContent = "";
  mensagem.className = "estado-box carregando";
  mensagem.style.display = "block";

  const loader = document.createElement("div");
  loader.className = "loader-quadrado";

  const texto = document.createElement("p");
  texto.innerHTML = "<strong>Carregando cartas...</strong>";

  mensagem.appendChild(loader);
  mensagem.appendChild(texto);
}

function mostrarErro() {
  mensagem.textContent = "";
  mensagem.className = "estado-box estado-erro";
  mensagem.style.display = "block";

  const titulo = document.createElement("h3");
  titulo.textContent = "Não foi possível carregar as cartas";

  const texto = document.createElement("p");
  texto.textContent = "Verifique sua conexão com a internet e tente novamente.";

  const botao = document.createElement("button");
  botao.className = "btn-solido";
  botao.textContent = "Tentar de novo";
  botao.addEventListener("click", buscarPokemons);

  mensagem.appendChild(titulo);
  mensagem.appendChild(texto);
  mensagem.appendChild(botao);
}

function esconderMensagem() {
  mensagem.style.display = "none";
  mensagem.textContent = "";
}

// Só executa nas páginas que possuem data-tipo (evita erro no index.html e equipe.html)
if (tipoDaPagina && areaCartas && modeloCarta) {
  buscarPokemons();
}