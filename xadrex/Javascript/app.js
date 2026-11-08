const tabuleiro = document.getElementById("tabuleiro");

const pecas = [
    ["♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜"],
    ["♟", "♟", "♟", "♟", "♟", "♟", "♟", "♟"],
    ["", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", ""],
    ["♙", "♙", "♙", "♙", "♙", "♙", "♙", "♙"],
    ["♖", "♘", "♗", "♕", "♔", "♗", "♘", "♖"]
];

for (let linha = 0; linha < 8; linha++) {
    for (let coluna = 0; coluna < 8; coluna++) {

        const casa = document.createElement("div");

        casa.classList.add(
            (linha + coluna) % 2 === 0 ? "clara" : "escura"
        );

        casa.textContent = pecas[linha][coluna];

        tabuleiro.appendChild(casa);
    }
}

if (linha <= 1) {
    casa.classList.add("preta");
} else if (linha >= 6) {
    casa.classList.add("branca");
}