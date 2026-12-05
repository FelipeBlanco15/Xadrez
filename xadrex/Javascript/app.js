const tabuleiroEl = document.getElementById("tabuleiro");
const statusEl = document.getElementById("status");
document.getElementById("reiniciar").addEventListener("click", reiniciar);

// Símbolos: "w" = brancas, "b" = pretas
const SIMBOLOS = {
    w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
    b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" }
};

let estado;          // matriz 8x8 com { tipo, cor } ou null
let vez;             // "w" ou "b"
let selecionada;     // { l, c } ou null
let movimentos;      // [{ l, c, captura }]
let fimDeJogo;

// Cria as 64 casas uma única vez
const casas = [];
for (let l = 0; l < 8; l++) {
    casas.push([]);
    for (let c = 0; c < 8; c++) {
        const casa = document.createElement("div");
        casa.addEventListener("click", () => clicar(l, c));
        tabuleiroEl.appendChild(casa);
        casas[l].push(casa);
    }
}

function criarEstadoInicial() {
    const fila = ["r", "n", "b", "q", "k", "b", "n", "r"];
    const t = Array.from({ length: 8 }, () => Array(8).fill(null));
    for (let c = 0; c < 8; c++) {
        t[0][c] = { tipo: fila[c], cor: "b" };
        t[1][c] = { tipo: "p", cor: "b" };
        t[6][c] = { tipo: "p", cor: "w" };
        t[7][c] = { tipo: fila[c], cor: "w" };
    }
    return t;
}

function reiniciar() {
    estado = criarEstadoInicial();
    vez = "w";
    selecionada = null;
    movimentos = [];
    fimDeJogo = false;
    render();
}
let invertido = false;
document.getElementById("inverter").addEventListener("click", () => {
    invertido = !invertido;
    render();
});


function render() {
    for (let vl = 0; vl < 8; vl++) {
        for (let vc = 0; vc < 8; vc++) {
            const l = invertido ? 7 - vl : vl;
            const c = invertido ? 7 - vc : vc;
            const casa = casas[vl][vc];
            const peca = estado[l][c];

            casa.className = (l + c) % 2 === 0 ? "clara" : "escura";
            casa.textContent = peca ? SIMBOLOS[peca.cor][peca.tipo] : "";

            if (peca) casa.classList.add(peca.cor === "b" ? "preta" : "branca");
            if (selecionada && selecionada.l === l && selecionada.c === c) {
                casa.classList.add("selecionada");
            }

            const mov = movimentos.find(m => m.l === l && m.c === c);
            if (mov) casa.classList.add(mov.captura ? "captura" : "destino");
        }
    }

    if (fimDeJogo) {
        statusEl.textContent = `Fim de jogo! Vencem as ${vez === "w" ? "pretas" : "brancas"}.`;
    } else {
        statusEl.textContent = `Vez das ${vez === "w" ? "brancas" : "pretas"}`;
    }
}

    if (fimDeJogo) {
        statusEl.textContent = `Fim de jogo! Vencem as ${vez === "w" ? "pretas" : "brancas"}.`;
    } else {
        statusEl.textContent = `Vez das ${vez === "w" ? "brancas" : "pretas"}`;
    }


function clicar(vl, vc) {
    const l = invertido ? 7 - vl : vl;
    const c = invertido ? 7 - vc : vc;

    if (fimDeJogo) return;

    const alvo = estado[l][c];
    const mov = movimentos.find(m => m.l === l && m.c === c);

    if (selecionada && mov) {
        mover(selecionada, { l, c });
        return;
    }

    if (alvo && alvo.cor === vez) {
        selecionada = { l, c };
        movimentos = gerarMovimentos(l, c);
    } else {
        selecionada = null;
        movimentos = [];
    }
    render();
}


function mover(de, para) {
    const peca = estado[de.l][de.c];
    const capturou = estado[para.l][para.c];

    estado[para.l][para.c] = peca;
    estado[de.l][de.c] = null;

    // Promoção automática do peão
    if (peca.tipo === "p" && (para.l === 0 || para.l === 7)) {
        peca.tipo = "q";
    }

    // Fim de jogo se o rei for capturado
    if (capturou && capturou.tipo === "k") {
        fimDeJogo = true;
    }

    vez = vez === "w" ? "b" : "w";
    selecionada = null;
    movimentos = [];
    render();
}

function gerarMovimentos(l, c) {
    const p = estado[l][c];
    const movs = [];

    const dentro = (nl, nc) => nl >= 0 && nl < 8 && nc >= 0 && nc < 8;
    const livreOuInimigo = (nl, nc) =>
        dentro(nl, nc) && (!estado[nl][nc] || estado[nl][nc].cor !== p.cor);
    const adicionar = (nl, nc) =>
        movs.push({ l: nl, c: nc, captura: !!estado[nl][nc] });

    // Movimentos de um passo (cavalo e rei)
    const passos = (offsets) => {
        for (const [dl, dc] of offsets) {
            if (livreOuInimigo(l + dl, c + dc)) adicionar(l + dl, c + dc);
        }
    };

    // Movimentos deslizantes (torre, bispo e dama)
    const deslizar = (direcoes) => {
        for (const [dl, dc] of direcoes) {
            let nl = l + dl, nc = c + dc;
            while (dentro(nl, nc)) {
                if (estado[nl][nc]) {
                    if (estado[nl][nc].cor !== p.cor) adicionar(nl, nc);
                    break;
                }
                adicionar(nl, nc);
                nl += dl;
                nc += dc;
            }
        }
    };

    const ORTO = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    const TODAS = [...ORTO, ...DIAG];

    switch (p.tipo) {
        case "p": {
            const dir = p.cor === "w" ? -1 : 1;
            const inicial = p.cor === "w" ? 6 : 1;

            // Avanço
            if (dentro(l + dir, c) && !estado[l + dir][c]) {
                adicionar(l + dir, c);
                if (l === inicial && !estado[l + 2 * dir][c]) {
                    adicionar(l + 2 * dir, c);
                }
            }
            // Captura na diagonal
            for (const dc of [-1, 1]) {
                const nl = l + dir, nc = c + dc;
                if (dentro(nl, nc) && estado[nl][nc] && estado[nl][nc].cor !== p.cor) {
                    adicionar(nl, nc);
                }
            }
            break;
        }
        case "n":
            passos([[-2, -1], [-2, 1], [-1, -2], [-1, 2],
                    [1, -2], [1, 2], [2, -1], [2, 1]]);
            break;
        case "b": deslizar(DIAG); break;
        case "r": deslizar(ORTO); break;
        case "q": deslizar(TODAS); break;
        case "k": passos(TODAS); break;
    }

    return movs;
}

reiniciar();
