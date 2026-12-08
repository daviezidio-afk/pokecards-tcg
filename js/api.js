// js/api.js — Consumo assíncrono da PokéAPI + Menu Responsivo

document.addEventListener('DOMContentLoaded', () => {
  const btnMenu = document.getElementById('btn-menu-mobile');
  const navLinks = document.getElementById('nav-links');

  if (btnMenu && navLinks) {
    btnMenu.addEventListener('click', () => {
      navLinks.classList.toggle('aberto');
    });
  }
});

async function carregarCardsPorTipo(tipo, idContainer) {
  const container = document.getElementById(idContainer);
  if (!container) return;

  container.innerHTML = `
    <div class="estado-box" role="status">
      <div class="loader-quadrado"></div>
      <p><strong>Buscando registros na PokéAPI...</strong></p>
      <span>Aguardando resposta dos servidores</span>
    </div>
  `;

  try {
    const resTipo = await fetch(`https://pokeapi.co/api/v2/type/${tipo}`);
    if (!resTipo.ok) {
      throw new Error(`Erro HTTP ${resTipo.status}`);
    }

    const dadosTipo = await resTipo.json();
    const seisPrimeiros = dadosTipo.pokemon.slice(0, 6);

    const promessas = seisPrimeiros.map(async (item) => {
      const resDetalhes = await fetch(item.pokemon.url);
      if (!resDetalhes.ok) {
        throw new Error(`Erro ao carregar ${item.pokemon.name}`);
      }
      return await resDetalhes.json();
    });

    const pokemons = await Promise.all(promessas);
    container.innerHTML = '';

    pokemons.forEach((p) => {
      const nome = p.name.toUpperCase();
      const idFormatado = String(p.id).padStart(3, '0');
      const img =
        p.sprites.other?.['official-artwork']?.front_default ||
        p.sprites.front_default ||
        '../img/logo.png';

      const altura = (p.height / 10).toFixed(1);
      const peso = (p.weight / 10).toFixed(1);

      const statHp = p.stats.find((s) => s.stat.name === 'hp');
      const hp = statHp ? statHp.base_stat : '--';

      const badges = p.types
        .map((t) => `<span class="badge type-${t.type.name}">${t.type.name.toUpperCase()}</span>`)
        .join('');

      container.innerHTML += `
        <article class="tcg-card">
          <div class="tcg-top-bar">
            <span class="tcg-id">Nº #${idFormatado}</span>
            <span class="tcg-hp">HP <strong>${hp}</strong></span>
          </div>

          <header class="tcg-title">
            <h3>${nome}</h3>
          </header>

          <figure class="tcg-artwork">
            <img src="${img}" alt="Arte oficial de ${nome}" loading="lazy">
          </figure>

          <div class="tcg-tipos">
            ${badges}
          </div>

          <footer class="tcg-medidas">
            <div>
              <small>ALTURA</small>
              <strong>${altura} m</strong>
            </div>
            <span class="sep-vertical"></span>
            <div>
              <small>PESO</small>
              <strong>${peso} kg</strong>
            </div>
          </footer>
        </article>
      `;
    });
  } catch (err) {
    console.error('Falha na PokéAPI:', err);
    container.innerHTML = `
      <div class="estado-box estado-erro" role="alert">
        <h3>Não foi possível carregar as cartas</h3>
        <p>Verifique sua conexão com a internet e tente novamente.</p>
        <button class="btn-solido" onclick="carregarCardsPorTipo('${tipo}', '${idContainer}')">
          Recarregar cartas
        </button>
      </div>
    `;
  }
}