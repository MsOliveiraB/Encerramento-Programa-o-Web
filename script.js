let musicas = [];
let imagemSelecionada = null;
const IMAGEM_PADRAO = "imagens/music.png";



function salvar() {
    localStorage.setItem("musicasPlaylist", JSON.stringify(musicas));
}



function carregar() {
    const dados = localStorage.getItem("musicasPlaylist");
    musicas = dados ? JSON.parse(dados) : [];
}



function renderizar() {
    const container = document.getElementById("musicas-container");
    container.innerHTML = "";
    if (!musicas.length) {
        const msg = document.createElement("p");
        msg.textContent = "Nenhuma música cadastrada ainda.";
        msg.style.cssText = "color:#aaa;font-size:14px;margin:10px 0;";
        container.appendChild(msg);
        return;
    }



    musicas.forEach((m, i) => {
        const card = document.createElement("div");
        card.className = "musica-item";

        const img = document.createElement("img");
        img.className = "capa-musica";
        img.src = m.imagem || IMAGEM_PADRAO;

        const nome = document.createElement("div");
        nome.className = "info-musica";
        nome.textContent = m.nome;

        const detalhes = document.createElement("div");
        detalhes.className = "detalhes-musica";
        detalhes.textContent = `${m.artista} • ${m.album}`;

        const btn = document.createElement("button");
        btn.className = "botao-editar";
        btn.textContent = "Editar";
        
        btn.addEventListener("click", (e) => { e.stopPropagation(); editar(i); });
        card.append(img, nome, detalhes, btn);
        card.addEventListener("click", () => remover(i));
        container.appendChild(card);
    });
}



function processarArquivo(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        imagemSelecionada = e.target.result;
        document.getElementById("preview").src = imagemSelecionada;
        document.getElementById("preview").style.display = "block";
        document.getElementById("text-hint").style.display = "none";
    };
    reader.readAsDataURL(file);
}



function limparPreview() {
    imagemSelecionada = null;
    const preview = document.getElementById("preview");
    preview.style.display = "none";
    preview.src = "";
    document.getElementById("text-hint").style.display = "block";
    document.getElementById("file-input").value = "";
}



function adicionar(e) {
    e.preventDefault();
    const nome = document.getElementById("nome").value.trim();
    const album = document.getElementById("album").value.trim();
    const artista = document.getElementById("artista").value.trim();
    if (!nome || !album || !artista) {
        alert("Preencha todos os campos!");
        return;
    }
    musicas.push({ nome, album, artista, imagem: imagemSelecionada || null });
    salvar();
    renderizar();
    document.getElementById("formulario-musica").reset();
    limparPreview();
    alert(`Música "${nome}" cadastrada!`);
}



function remover(i) {
    if (confirm(`Remover "${musicas[i].nome}"?`)) {
        musicas.splice(i, 1);
        salvar();
        renderizar();
        alert("Removida!");
    }
}



function editar(i) {
    const m = musicas[i];
    document.getElementById("nome").value = m.nome;
    document.getElementById("album").value = m.album;
    document.getElementById("artista").value = m.artista;
    if (m.imagem) {
        imagemSelecionada = m.imagem;
        document.getElementById("preview").src = imagemSelecionada;
        document.getElementById("preview").style.display = "block";
        document.getElementById("text-hint").style.display = "none";
    }
    
    else {
        limparPreview();
    }

    
    musicas.splice(i, 1);
    salvar();
    renderizar();
    document.getElementById("formulario-musica").scrollIntoView({ behavior: "smooth" });
    alert(`Editando "${m.nome}". Altere e cadastre novamente.`);
}



function limparTudo() {
    if (confirm("⚠️ Apagar TODAS as músicas permanentemente?")) {
        localStorage.removeItem("musicasPlaylist");
        musicas = [];
        renderizar();
        limparPreview();
        document.getElementById("formulario-musica").reset();
        alert("Todos os dados removidos!");
    }
}



document.addEventListener("DOMContentLoaded", () => {
    carregar();
    renderizar();



    const drop = document.getElementById("dropar-imagem");
    const fileInput = document.getElementById("file-input");
    const form = document.getElementById("formulario-musica");



    drop.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", (e) => {
        if (e.target.files[0]) processarArquivo(e.target.files[0]);
    });



    drop.addEventListener("dragover", (e) => {
        e.preventDefault();
        drop.classList.add("dragover");
    });



    drop.addEventListener("dragleave", () => drop.classList.remove("dragover"));
    drop.addEventListener("drop", (e) => {
        e.preventDefault();
        drop.classList.remove("dragover");
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith("image/")) processarArquivo(file);
        else alert("Solte apenas imagens.");
    });



    form.addEventListener("submit", adicionar);
    document.getElementById("limparForm").addEventListener("click", () => {
        form.reset();
        limparPreview();
    });
    document.getElementById("limparTudo").addEventListener("click", limparTudo);
});