"""Gera as páginas de entrada por tema de anúncio (follow-up.html, assistente-whatsapp.html) a partir do index.html.
Muda só título, descrição, endereço e a abertura; o resto da página é igual ao site.
Rodar depois de qualquer mudança no index.html:  python3 scripts/gerar-paginas-tema.py"""
import re, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
base = (raiz / 'index.html').read_text()

TEMAS = {
  'follow-up': dict(
    titulo='Causora · Follow-up automático de clientes para advogados',
    desc='Quem foi atendido e ainda não assinou entra no follow-up automático: toda manhã a Causora mostra quem a equipe precisa chamar, com a mensagem pronta para o WhatsApp. Teste grátis por 14 dias.',
    selo='Follow-up automático para escritórios de advocacia',
    h1='Nenhum cliente esperando assinar <em>fica sem retorno.</em>',
    sub='Quem foi atendido e ainda não assinou entra no follow-up automático. Toda manhã a Causora mostra a cada pessoa da equipe quem ela precisa chamar hoje, com os atrasados no topo e a mensagem pronta para o WhatsApp.',
    sem_novidade=True,
    img='/img/funil.webp?v=20261219d', alt='Funil de contratação da Causora com os clientes por etapa e os retornos do dia',
  ),
  'assistente-whatsapp': dict(
    titulo='Causora · Assistente de WhatsApp para escritórios de advocacia',
    desc='Fora do expediente, o assistente de WhatsApp da Causora responde na hora, faz a triagem com perguntas da área e agenda com o advogado. Teste a Causora grátis por 14 dias.',
    selo='Assistente de WhatsApp · serviço adicional',
    h1='Cliente chamou fora do expediente? <em>O assistente responde.</em>',
    sub='O assistente de WhatsApp da Causora atende na hora, em nome do escritório: faz a triagem com 3 a 4 perguntas da área e já marca o atendimento com o advogado. Se alguém da equipe responder, ele para. No teste grátis de 14 dias, ele vem liberado com até 20 conversas.',
    img='/img/whatsapp.webp?v=20261226', alt='Tela de WhatsApp da Causora com as conversas do escritório',
  ),
}

def troca(s, padrao, novo):
    r, n = re.subn(padrao, lambda m: novo, s, count=1, flags=re.S)
    assert n == 1, padrao
    return r

for slug, t in TEMAS.items():
    url = f'https://causora.com.br/{slug}'
    s = base
    s = troca(s, r'<title>.*?</title>', f'<title>{t["titulo"]}</title>')
    s = troca(s, r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{t["desc"]}">\n<meta name="robots" content="noindex">')
    s = troca(s, r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">')
    s = troca(s, r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{t["titulo"]}">')
    s = troca(s, r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{t["desc"]}">')
    s = troca(s, r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">')
    s = troca(s, r'<span class="selo"><i></i>.*?</span>', f'<span class="selo"><i></i>{t["selo"]}</span>')
    s = troca(s, r'<h1 id="t-abertura">.*?</h1>', f'<h1 id="t-abertura">{t["h1"]}</h1>')
    s = re.sub(r'(<h1 id="t-abertura">.*?</h1>\s*)<p class="sub">.*?</p>', lambda m: m.group(1) + f'<p class="sub">{t["sub"]}</p>', s, count=1, flags=re.S)
    s = troca(s, r'<img src="/img/hoje\.webp[^"]*" alt="[^"]*"', f'<img src="{t["img"]}" alt="{t["alt"]}"')
    if t.get('sem_novidade'):
        s = troca(s, r'\s*<a class="novidade"[^\n]*</a>', '')
    (raiz / f'{slug}.html').write_text(s)
    print('ok', slug)
