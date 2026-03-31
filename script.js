const listaItens = document.getElementById('lista-itens');
const btnAddItem = document.getElementById('add-item');
const categoriaSelect = document.getElementById('categoria-select');
const btnGeneratePdf = document.getElementById('generate-pdf');

let itemCount = 0;

const configCategorias = {
    generico: { titulo: "Geral", campos: [{l: "Produto", c: "nome"}, {l: "Medida", c: "espec"}, {l: "Cor/Mat", c: "mat"}] },
    ar_condicionado: { titulo: "Ar Condicionado", campos: [{l: "Modelo", c: "nome"}, {l: "BTUs", c: "espec"}, {l: "Voltagem", c: "mat"}] },
    iluminacao: { titulo: "Iluminação", campos: [{l: "Tipo Lâmpada", c: "nome"}, {l: "Watts/Cor Luz", c: "espec"}, {l: "Embutir/Sobrepor", c: "mat"}] },
    eletrica: { titulo: "Elétrica", campos: [{l: "Item", c: "nome"}, {l: "Amperagem/Bitola", c: "espec"}, {l: "Marca Pref.", c: "mat"}] },
    informatica: { titulo: "TI / Informática", campos: [{l: "Equipamento", c: "nome"}, {l: "Configuração", c: "espec"}, {l: "Conexões", c: "mat"}] },
    epis: { titulo: "EPIs", campos: [{l: "Equipamento", c: "nome"}, {l: "Tamanho/CA", c: "espec"}, {l: "Material", c: "mat"}] },
    papelaria: { titulo: "Papelaria", campos: [{l: "Item", c: "nome"}, {l: "Gramatura/Tam", c: "espec"}, {l: "Cor", c: "mat"}] },
    limpeza: { titulo: "Copa/Limpeza", campos: [{l: "Produto", c: "nome"}, {l: "Volume (L/Kg)", c: "espec"}, {l: "Fragrância/Tipo", c: "mat"}] },
    marcenaria: { titulo: "Marcenaria", campos: [{l: "Ferragem/Item", c: "nome"}, {l: "Dimensões", c: "espec"}, {l: "Acabamento", c: "mat"}] }
};

function adicionarItem() {
    itemCount++;
    const config = configCategorias[categoriaSelect.value] || configCategorias.generico;
    const div = document.createElement('div');
    div.className = 'item-card';
    div.dataset.index = itemCount;

    let html = `
        <button class="btn-remove" onclick="this.parentElement.remove()">remover</button>
        <p><strong>#${itemCount} - ${config.titulo}</strong></p>
        <div class="row">
            ${config.campos.map(f => `
                <div class="input-group">
                    <label>${f.l}*</label>
                    <input type="text" class="${f.c} req-field" placeholder="Obrigatório">
                </div>
            `).join('')}
        </div>
        <div class="row">
            <div class="input-group"><label>Qtd*</label><input type="text" class="quantidade req-field"></div>
            <div class="input-group"><label>Local*</label><input type="text" class="aplicacao req-field"></div>
        </div>
        <div class="foto-container">
            <label>Anexar Foto (Etiqueta ou Item Original):</label><br>
            <input type="file" class="foto-input" accept="image/*" onchange="previewImage(this)">
            <img src="" class="preview-img">
        </div>
    `;
    div.innerHTML = html;
    listaItens.appendChild(div);
}

function previewImage(input) {
    const reader = new FileReader();
    const preview = input.nextElementSibling;
    reader.onload = (e) => { preview.src = e.target.result; preview.style.display = 'inline-block'; };
    if(input.files[0]) reader.readAsDataURL(input.files[0]);
}

async function gerarPDF() {
    const fields = document.querySelectorAll('.req-field');
    let valid = true;

    // Validação
    fields.forEach(f => {
        if(!f.value) { f.parentElement.classList.add('missing-field'); valid = false; }
        else { f.parentElement.classList.remove('missing-field'); }
    });

    if(!valid) { alert("Por favor, preencha todos os campos marcados com *."); return; }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const unidade = document.getElementById('unidade').value;
    const centro = document.getElementById('centroCusto').value;

    doc.setFillColor(32, 178, 170);
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.text(`REQUISIÇÃO NPC - ${unidade} / ${centro}`, 15, 20);

    let y = 40;
    const cards = document.querySelectorAll('.item-card');

    for (let card of cards) {
        if (y > 240) { doc.addPage(); y = 20; }
        
        const nome = card.querySelector('.nome').value;
        const espec = card.querySelector('.espec').value;
        const mat = card.querySelector('.mat').value;
        const qtd = card.querySelector('.quantidade').value;
        const app = card.querySelector('.aplicacao').value;
        const img = card.querySelector('.preview-img');

        doc.setTextColor(0, 0, 0);
        doc.setFont(undefined, 'bold');
        doc.text(`Item: ${nome}`, 15, y);
        doc.setFont(undefined, 'normal');
        doc.setFontSize(9);
        doc.text(`Espec: ${espec} | Mat: ${mat} | Qtd: ${qtd} | Local: ${app}`, 15, y + 6);

        if (img.src && img.src.startsWith('data:image')) {
            try {
                doc.addImage(img.src, 'JPEG', 150, y - 5, 40, 30);
            } catch(e) { console.error("Erro imagem"); }
        }
        
        y += 35;
        doc.line(15, y-5, 195, y-5);
    }

    doc.save(`Requisicao_NPC_${unidade}.pdf`);
    location.reload(); // Zera a página
}

btnAddItem.addEventListener('click', adicionarItem);
btnGeneratePdf.addEventListener('click', gerarPDF);
adicionarItem(); // Inicia com um