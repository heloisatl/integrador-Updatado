(() => {
    'use strict';

    let navegacaoAtiva = true;
    let imagemSelecionada = '';
    let arquivoImagemSelecionado = null;
    let larguraPrevia = 1200;
    let alteracoesPendentes = false;
    let previaGerada = false;
    let saindoParaMvc = false;

    const buscar = (id) => document.getElementById(id);
    const ler = (id, padrao = '') => buscar(id)?.value.trim() || padrao;
    const marcado = (id) => buscar(id)?.checked === true;

    function obterNomeArquivo() {
        const nomeBase = ler('nomeArquivo', 'pagina').replace(/\.html?$/i, '');
        return nomeBase.replace(/[^A-Za-z0-9_-]/g, '') || 'pagina';
    }

    function criarCampoLink() {
        const grupo = document.createElement('div');
        grupo.className = 'pm-grupo-link';
        grupo.innerHTML = `
            <input type="text" name="links" placeholder="Nome do link">
            <input type="url" name="href" placeholder="https://exemplo.com">
            <button type="button" class="pm-botao pm-botao-pequeno">-</button>`;
        grupo.querySelector('button').addEventListener('click', () => grupo.remove());
        return grupo;
    }

    function adicionarLink() {
        const lista = document.querySelector('.pm-links-list');
        const botao = buscar('adicionarLink');
        if (lista && botao) lista.insertBefore(criarCampoLink(), botao);
    }

    function atualizarNavegacao() {
        const lista = document.querySelector('.pm-links-list');
        const controle = buscar('semNavegacao');
        if (!lista || !controle) return;
        navegacaoAtiva = !controle.checked;
        lista.classList.toggle('pm-oculto', !navegacaoAtiva);
    }

    function obterNomeArquivoImagem(arquivo) {
        const extensoes = {
            'image/jpeg': 'jpg',
            'image/jpg': 'jpg',
            'image/pjpeg': 'jpg',
            'image/png': 'png',
            'image/gif': 'gif',
            'image/webp': 'webp'
        };
        const extArquivo = (arquivo.name.match(/\.([a-z0-9]+)$/i)?.[1] || '').toLowerCase();
        const ext = extensoes[arquivo.type] || (extArquivo === 'jpeg' ? 'jpg' : extArquivo) || 'png';
        const nomeBase = ler('nomeImagem') || arquivo.name.replace(/\.[^.]+$/, '');
        const nomeSeguro = nomeBase.replace(/[^A-Za-z0-9_-]/g, '') || 'imagem';
        return `${nomeSeguro}.${ext}`;
    }

    function obterImagem(paraDownload = false) {
        if (arquivoImagemSelecionado) {
            return paraDownload
                ? obterNomeArquivoImagem(arquivoImagemSelecionado)
                : imagemSelecionada;
        }

        const url = ler('urlImagem');
        if (/^www\./i.test(url)) return `https://${url}`;
        return url;
    }

    function atualizarTamanhoFonteCustomizado() {
        const campo = buscar('campoTamanhoFonteCustom');
        if (campo) campo.hidden = ler('tamanhoFonte') !== 'outro';
    }

    function converterCor(cor, opacidade) {
        const valores = cor.replace('#', '').match(/.{2}/g).map((valor) => parseInt(valor, 16));
        return `rgba(${valores.join(', ')}, ${opacidade})`;
    }

    function gerarCss() {
        const tamanhos = { small: '14px', medium: '18px', large: '24px', outro: '18px' };
        const tamanhoSelecionado = ler('tamanhoFonte', 'medium');
        const tamanhoCustom = Number(ler('tamanhoFonteCustom', '18'));
        const tamanho = tamanhoSelecionado === 'outro'
            ? `${Math.min(72, Math.max(8, Number.isFinite(tamanhoCustom) ? tamanhoCustom : 18))}px`
            : (tamanhos[tamanhoSelecionado] || tamanhos.medium);
        const largura = ler('larguraImagem', 'auto');
        const sombra = { none: 'none', leve: '0 4px 14px rgba(0,0,0,.15)', forte: '0 10px 28px rgba(0,0,0,.3)' }[ler('tipoSombra', 'none')];
        const corFundo = ler('corFundo', '#ffffff');
        const corGradienteInicial = ler('corGradienteInicial', '#ffffff');
        const corGradienteFinal = ler('corGradienteFinal', '#e8e8ff');
        const opacidade = Number(ler('opacidadeFundo', '100')) / 100;
        const imagemFundo = ler('imagemFundo');
        const gradientePersonalizado = corGradienteInicial !== '#ffffff'
            || corGradienteFinal !== '#e8e8ff'
            || opacidade !== 1;
        const usarGradiente = gradientePersonalizado || (!imagemFundo && corFundo === '#ffffff');
        const camadasFundo = [];
        if (usarGradiente) {
            const fundoInicial = converterCor(corGradienteInicial, opacidade);
            const fundoFinal = converterCor(corGradienteFinal, opacidade);
            camadasFundo.push(`linear-gradient(${fundoInicial}, ${fundoFinal})`);
        }
        if (imagemFundo) camadasFundo.push(`url('${imagemFundo}')`);
        const fundo = camadasFundo.join(', ') || 'none';
        const estilo = document.querySelector('input[name="estiloLinks"]:checked')?.value === '0' ? 'none' : 'underline';
        const urlFonte = ler('urlFonte');
        let familiaFonte = 'Arial';
        if (urlFonte) {
            try {
                const familia = new URL(urlFonte).searchParams.get('family') || '';
                const nomeFamilia = decodeURIComponent(familia.split(':')[0].replace(/\+/g, ' '));
                if (/^[A-Za-z0-9 -]+$/.test(nomeFamilia)) familiaFonte = `'${nomeFamilia}'`;
            } catch (erro) {
                familiaFonte = 'Arial';
            }
        }

        return `${urlFonte ? `@import url('${urlFonte}');\n\n` : ''}:root {
    --cor-fundo: ${corFundo};
    --cor-fonte: ${ler('corFonte', '#000000')};
    --cor-links: ${ler('corLinks', '#0000ff')};
    --cor-botao: ${ler('corBotao', '#5b6af0')};
    --cor-botao-hover: ${ler('corBotaoHover', '#4a59df')};
}

body {
    background-color: var(--cor-fundo);
    background-image: ${fundo};
    background-size: cover;
    color: var(--cor-fonte);
    font-family: ${familiaFonte}, sans-serif;
    font-size: ${tamanho};
    font-weight: ${ler('pesoFonte', '400')};
    line-height: ${ler('alturaLinha', '1.5')};
    margin: ${ler('margemPagina', '24')}px;
    padding: ${ler('preenchimentoPagina', '24')}px;
}

header {
    border-radius: ${ler('raioBorda', '8')}px;
    box-shadow: ${sombra};
    padding: ${ler('preenchimentoPagina', '24')}px;
    ${marcado('cabecalhoFixo') ? 'position: sticky; top: 0; z-index: 2;' : ''}
}

.grade-conteudo {
    align-items: ${ler('alinhamentoVertical', 'flex-start')};
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: ${ler('preenchimentoPagina', '24')}px;
    justify-content: ${ler('alinhamentoHorizontal', 'flex-start')};
}

.grade-conteudo > * {
    flex: 1 1 calc(${100 / Number(ler('tipoLayout', '1'))}% - 24px);
    min-width: 0;
}

nav a {
    color: var(--cor-links);
    margin-right: 16px;
    text-decoration: ${estilo};
}

img, .cartao-conteudo, table, .botao-cta {
    border-radius: ${ler('raioBorda', '8')}px;
    box-shadow: ${sombra};
}

img { max-width: 100%; width: ${largura === 'auto' ? 'auto' : largura + 'px'}; }
.botao-cta { background: var(--cor-botao); color: #fff; display: inline-block; padding: 10px 16px; text-decoration: none; }
.botao-cta:hover { background: var(--cor-botao-hover); }
.formulario-contato { display: grid; gap: 12px; max-width: 520px; }
.formulario-contato input, .formulario-contato textarea { border: 1px solid var(--cor-links); border-radius: ${ler('raioBorda', '8')}px; padding: 10px; }

@media (max-width: ${larguraPrevia}px) {
    .grade-conteudo { flex-direction: column; }
    .grade-conteudo > * { flex-basis: auto; width: 100%; }
}`;
    }

    function gerarLinks() {
        if (!navegacaoAtiva) return '';
        return [...document.querySelectorAll('input[name="links"]')].map((link) => {
            const url = link.closest('.pm-grupo-link')?.querySelector('input[name="href"]')?.value.trim() || '';
            return link.value.trim() && url ? `<a href="${url}">${link.value.trim()}</a>` : '';
        }).filter(Boolean).join('\n');
    }

    function gerarComponentes(paraDownload = false) {
        const imagem = obterImagem(paraDownload);
        const textoAlternativo = ler('altTextImagem') || ler('altImagem') || ler('nomeImagem', 'Imagem do projeto');
        const imagemHtml = imagem ? `<img src="${imagem}" alt="${textoAlternativo}">` : '';
        const card = marcado('incluirCard') ? `<article class="cartao-conteudo">${imagemHtml}<h2>${ler('textoCabecalho', 'Meu Projeto')}</h2><p>${ler('textoPagina', 'Conteúdo do card')}</p><a class="botao-cta" href="${ler('linkBotao', '#')}">${ler('textoBotao', 'Saiba mais')}</a></article>` : '';
        const formulario = marcado('incluirFormulario') ? `<form class="formulario-contato"><input placeholder="Nome" required><input type="email" placeholder="Email" required><textarea placeholder="Mensagem" required></textarea><button class="botao-cta" type="submit">Enviar</button></form>` : '';
        const lista = marcado('incluirLista') ? '<ul><li>Item da lista</li></ul>' : '';
        const tabela = marcado('incluirTabela') ? '<table border="1"><tr><td>Dados</td></tr></table>' : '';
        const rodape = marcado('incluirRodape') ? '<footer>Gerado pelo DevStudio</footer>' : '';
        const ordem = ler('ordemElementos', 'texto-imagem-lista-tabela').split('-');
        const elementos = {
            texto: `<p class="bloco-texto">${ler('textoPagina', 'Conteúdo da página')}</p>`,
            imagem: imagemHtml ? `<div class="bloco-imagem">${imagemHtml}</div>` : '',
            lista,
            tabela
        };
        const conteudo = ordem.map((item) => elementos[item] || '').join('\n');
        return { conteudo: `${conteudo}${card}${formulario}`, rodape };
    }

    function gerarHtml(paraDownload = false) {
        const links = gerarLinks();
        const componentes = gerarComponentes(paraDownload);
        return `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><title>${ler('tituloAba', 'Meu Projeto')}</title><link rel="stylesheet" href="estilo.css"></head>
<body>
    <header><h1>${ler('textoCabecalho', 'Meu Projeto')}</h1></header>
    ${links ? `<nav>${links}</nav>` : ''}
    <main class="grade-conteudo">${componentes.conteudo}</main>
    <a class="botao-cta" href="${ler('linkBotao', '#')}">${ler('textoBotao', 'Saiba mais')}</a>
    ${componentes.rodape}
</body>
</html>`;
    }

    function atualizarSaida() {
        previaGerada = true;
        buscar('codeCSS').value = gerarCss();
        buscar('codeHTML').value = gerarHtml();
        renderizarPrevia();
    }

    function renderizarPrevia() {
        const iframe = buscar('pagina');
        if (!iframe) return;
        iframe.style.width = `${larguraPrevia}px`;
        const documento = iframe.contentDocument || iframe.contentWindow.document;
        const css = buscar('codeCSS').value;
        const html = buscar('codeHTML').value.replace(
            '<link rel="stylesheet" href="estilo.css">',
            `<style>${css}</style>`
        );
        documento.open();
        documento.write(html);
        documento.close();
        documento.querySelectorAll('img').forEach((imagem) => {
            imagem.addEventListener('error', () => {
                buscar('pmHistoricoStatus').textContent = 'Não foi possível carregar a imagem. Verifique se o endereço é direto e acessível.';
            });
        });
    }

    function anexarDadosEstilo(dados, html, css) {
        const linksLista = [...document.querySelectorAll('input[name="links"]')].map((link) => {
            const url = link.closest('.pm-grupo-link')?.querySelector('input[name="href"]')?.value.trim() || '';
            return link.value.trim() && url ? { texto: link.value.trim(), href: url } : null;
        }).filter(Boolean);

        const campos = {
            nome_arquivo: `${obterNomeArquivo()}.html`,
            texto_cabecalho: ler('textoCabecalho', 'Meu Projeto'),
            titulo_aba: ler('tituloAba', 'Meu Projeto'),
            cor_fundo: ler('corFundo', '#ffffff'),
            cor_fonte: ler('corFonte', '#000000'),
            tamanho_fonte: ler('tamanhoFonte', 'medium'),
            tipo_layout: ler('tipoLayout', '1'),
            alinhamento_horizontal: ler('alinhamentoHorizontal', 'flex-start'),
            alinhamento_vertical: ler('alinhamentoVertical', 'flex-start'),
            margem_pagina: ler('margemPagina', '24'),
            preenchimento_pagina: ler('preenchimentoPagina', '24'),
            cabecalho_fixo: marcado('cabecalhoFixo') ? '1' : '0',
            url_fonte: ler('urlFonte'),
            peso_fonte: ler('pesoFonte', '400'),
            altura_linha: ler('alturaLinha', '1.5'),
            raio_borda: ler('raioBorda', '8'),
            tipo_sombra: ler('tipoSombra', 'none'),
            imagem_fundo: ler('imagemFundo'),
            cor_gradiente_inicial: ler('corGradienteInicial', '#ffffff'),
            cor_gradiente_final: ler('corGradienteFinal', '#e8e8ff'),
            opacidade_fundo: ler('opacidadeFundo', '100'),
            sem_navegacao: marcado('semNavegacao') ? '1' : '0',
            cor_links: ler('corLinks', '#0000ff'),
            estilo_links: document.querySelector('input[name="estiloLinks"]:checked')?.value === '0' ? '0' : '1',
            links: linksLista.length ? JSON.stringify(linksLista) : '',
            texto_pagina: ler('textoPagina'),
            nome_imagem: arquivoImagemSelecionado ? obterNomeArquivoImagem(arquivoImagemSelecionado) : ler('nomeImagem'),
            url_imagem: ler('urlImagem'),
            largura_imagem: ler('larguraImagem'),
            alt_imagem: ler('altImagem'),
            alt_text_imagem: ler('altTextImagem'),
            incluir_lista: marcado('incluirLista') ? '1' : '0',
            incluir_tabela: marcado('incluirTabela') ? '1' : '0',
            incluir_rodape: marcado('incluirRodape') ? '1' : '0',
            incluir_card: marcado('incluirCard') ? '1' : '0',
            incluir_formulario: marcado('incluirFormulario') ? '1' : '0',
            texto_botao: ler('textoBotao', 'Saiba mais'),
            link_botao: ler('linkBotao', 'https://exemplo.com'),
            cor_botao: ler('corBotao', '#5b6af0'),
            cor_botao_hover: ler('corBotaoHover', '#4a59df'),
            ordem_elementos: ler('ordemElementos', 'texto-imagem-lista-tabela'),
            css_customizado: css,
            html_customizado: html
        };

        Object.entries(campos).forEach(([chave, valor]) => {
            dados.append(chave, valor);
        });
    }

    async function baixarZip() {
        atualizarSaida();
        const raiz = buscar('pageMaker');
        const nomeArquivo = obterNomeArquivo();
        const html = gerarHtml(true);
        const css = buscar('codeCSS').value;
        const dados = new FormData();
        dados.append('nomeArquivo', nomeArquivo);
        dados.append('html', html);
        dados.append('css', css);
        anexarDadosEstilo(dados, html, css);
        anexarDadosEstilo(dados, html, css);
        if (arquivoImagemSelecionado) {
            dados.append('imagem', arquivoImagemSelecionado, arquivoImagemSelecionado.name);
            dados.append('nomeImagemArquivo', obterNomeArquivoImagem(arquivoImagemSelecionado));
        }

        const resposta = await fetch(`${raiz.dataset.urlBase}/projetos/pagemaker/baixarZip`, {
            method: 'POST',
            body: dados
        });
        if (!resposta.ok) {
            const erro = await resposta.json();
            throw new Error(erro.mensagem || 'Não foi possível criar o arquivo ZIP.');
        }

        const arquivo = await resposta.blob();
        const url = URL.createObjectURL(arquivo);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${nomeArquivo}.zip`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        const statusEl = buscar('pmHistoricoStatus');
        if (statusEl) {
            statusEl.textContent = arquivoImagemSelecionado
                ? 'ZIP baixado e projeto salvo no Histórico com sucesso (HTML, CSS e imagem)!'
                : 'ZIP baixado e projeto salvo no Histórico com sucesso!';
            statusEl.style.color = '#4ade80';
        }
    }

    async function salvarNoHistorico() {
        atualizarSaida();
        const raiz = buscar('pageMaker');
        const nomeArquivo = obterNomeArquivo();
        const html = gerarHtml(true);
        const css = buscar('codeCSS').value;
        const statusEl = buscar('pmHistoricoStatus');

        if (!html || !css) {
            if (statusEl) {
                statusEl.textContent = 'Gere a prévia antes de salvar no Histórico.';
                statusEl.style.color = '#f59e0b';
            }
            return;
        }

        if (statusEl) {
            statusEl.textContent = 'Salvando projeto no Histórico...';
            statusEl.style.color = 'var(--muted)';
        }

        const dados = new FormData();
        dados.append('nomeArquivo', nomeArquivo);
        dados.append('html', html);
        dados.append('css', css);
        anexarDadosEstilo(dados, html, css);

        try {
            const resp = await fetch(`${raiz.dataset.urlBase}/projetos/pagemaker/salvar-historico`, {
                method: 'POST',
                body: dados
            });
            const res = await resp.json();
            if (res.sucesso) {
                if (statusEl) {
                    statusEl.textContent = `Página "${nomeArquivo}" salva no Histórico com sucesso!`;
                    statusEl.style.color = '#4ade80';
                }
            } else {
                if (statusEl) {
                    statusEl.textContent = res.mensagem || 'Não foi possível salvar no Histórico.';
                    statusEl.style.color = '#ef4444';
                }
            }
        } catch (err) {
            if (statusEl) {
                statusEl.textContent = 'Erro de comunicação ao salvar no Histórico.';
                statusEl.style.color = '#ef4444';
            }
        }
    }

    async function usarNoMvcCreator() {
        atualizarSaida();
        const raiz = buscar('pageMaker');
        const statusEl = buscar('pmHistoricoStatus');
        const dados = new FormData();
        dados.append('nomeArquivo', obterNomeArquivo());
        dados.append('html', gerarHtml(true));
        dados.append('css', buscar('codeCSS').value);
        if (arquivoImagemSelecionado) {
            dados.append('imagem', arquivoImagemSelecionado, arquivoImagemSelecionado.name);
            dados.append('nomeImagemArquivo', obterNomeArquivoImagem(arquivoImagemSelecionado));
        }

        if (statusEl) {
            statusEl.textContent = 'Conectando o layout ao MVC Creator...';
            statusEl.style.color = 'var(--muted)';
        }

        const resposta = await fetch(`${raiz.dataset.urlBase}/projetos/pagemaker/vincular-mvc`, {
            method: 'POST',
            body: dados
        });
        const resultado = await resposta.json();
        if (!resposta.ok || !resultado.sucesso || !resultado.redirectUrl) {
            throw new Error(resultado.mensagem || 'Não foi possível conectar o layout ao MVC Creator.');
        }

        saindoParaMvc = true;
        alteracoesPendentes = false;
        sessionStorage.removeItem('mvc_pageMakerIntegracao');
        window.location.href = resultado.redirectUrl;
    }

    function atualizarValores() {
        const saidas = {
            margemPagina: ['valorMargem', 'px'],
            preenchimentoPagina: ['valorPreenchimento', 'px'],
            alturaLinha: ['valorAlturaLinha', ''],
            raioBorda: ['valorRaioBorda', 'px'],
            opacidadeFundo: ['valorOpacidade', '%']
        };
        document.querySelectorAll('input[type="range"]').forEach((controle) => {
            const configuracao = saidas[controle.id];
            const saida = configuracao ? buscar(configuracao[0]) : null;
            if (saida) saida.textContent = controle.value + configuracao[1];
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        buscar('adicionarLink')?.addEventListener('click', adicionarLink);
        buscar('semNavegacao')?.addEventListener('change', () => {
            atualizarNavegacao();
        });
        buscar('visualizarPrevia')?.addEventListener('click', atualizarSaida);
        buscar('usarNoMvcCreator')?.addEventListener('click', () => {
            usarNoMvcCreator().catch((erro) => {
                const status = buscar('pmHistoricoStatus');
                if (status) {
                    status.textContent = erro.message;
                    status.style.color = '#ef4444';
                }
            });
        });
        buscar('salvarHistorico')?.addEventListener('click', () => {
            salvarNoHistorico().catch((erro) => {
                const status = buscar('pmHistoricoStatus');
                if (status) {
                    status.textContent = erro.message;
                    status.style.color = '#ef4444';
                }
            });
        });
        buscar('baixarZip')?.addEventListener('click', () => {
            baixarZip().catch((erro) => {
                const status = buscar('pmHistoricoStatus');
                if (status) status.textContent = erro.message;
            });
        });
        document.querySelectorAll('input[type="range"]').forEach((controle) => controle.addEventListener('input', atualizarValores));
        document.querySelectorAll('[data-largura]').forEach((botao) => botao.addEventListener('click', () => {
            larguraPrevia = Number.parseInt(botao.dataset.largura, 10);
            document.querySelectorAll('[data-largura]').forEach((item) => item.classList.remove('pm-tela-ativa'));
            botao.classList.add('pm-tela-ativa');
            if (previaGerada) {
                atualizarSaida();
            }
        }));
        buscar('pageMaker')?.addEventListener('input', () => {
            alteracoesPendentes = true;
        });
        buscar('pageMaker')?.addEventListener('change', () => { alteracoesPendentes = true; });
        buscar('pageMaker')?.addEventListener('click', (evento) => {
            if (evento.target.closest('#adicionarLink, .pm-botao-pequeno, [data-largura]')) {
                alteracoesPendentes = true;
            }
        });
        window.addEventListener('beforeunload', (evento) => {
            if (!alteracoesPendentes || saindoParaMvc) return;
            evento.preventDefault();
            evento.returnValue = 'Se você sair desta página, perderá as alterações feitas.';
        });
        buscar('fileImagem')?.addEventListener('change', (evento) => {
            const arquivo = evento.target.files[0];
            const tiposAceitos = ['image/jpeg', 'image/jpg', 'image/pjpeg', 'image/png', 'image/gif', 'image/webp'];
            const extensoesAceitas = /\.(jpe?g|png|gif|webp)$/i;
            if (!arquivo) {
                if (imagemSelecionada.startsWith('blob:')) URL.revokeObjectURL(imagemSelecionada);
                arquivoImagemSelecionado = null;
                imagemSelecionada = '';
                return;
            }
            const tipoValido = tiposAceitos.includes(arquivo.type) || (arquivo.type === '' && extensoesAceitas.test(arquivo.name));
            if (!tipoValido || arquivo.size > 10 * 1024 * 1024) {
                evento.target.value = '';
                if (imagemSelecionada.startsWith('blob:')) URL.revokeObjectURL(imagemSelecionada);
                arquivoImagemSelecionado = null;
                imagemSelecionada = '';
                buscar('pmHistoricoStatus').textContent = 'Selecione uma imagem JPG, PNG, GIF ou WebP de até 10 MB.';
                return;
            }
            if (imagemSelecionada.startsWith('blob:')) URL.revokeObjectURL(imagemSelecionada);
            arquivoImagemSelecionado = arquivo;
            buscar('urlImagem').value = '';
            imagemSelecionada = URL.createObjectURL(arquivo);
            buscar('pmHistoricoStatus').textContent = '';
        });
        buscar('urlImagem')?.addEventListener('input', () => {
            if (ler('urlImagem') && arquivoImagemSelecionado) {
                if (imagemSelecionada.startsWith('blob:')) URL.revokeObjectURL(imagemSelecionada);
                arquivoImagemSelecionado = null;
                imagemSelecionada = '';
                buscar('fileImagem').value = '';
            }
            buscar('pmHistoricoStatus').textContent = '';
        });
        buscar('tamanhoFonte')?.addEventListener('change', atualizarTamanhoFonteCustomizado);
        atualizarNavegacao();
        atualizarTamanhoFonteCustomizado();
        atualizarValores();
        adicionarLink();
    });
})();
