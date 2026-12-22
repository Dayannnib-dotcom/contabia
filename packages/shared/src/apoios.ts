/**
 * Apoios europeus (Portugal 2030 / PRR) por CAE.
 *
 * O CAE em vigor desde 1/1/2025 é a Rev. 4 (Decreto-Lei 9/2025), alinhada com a
 * NACE Rev. 2.1: 5 dígitos, os dois primeiros são a divisão. Não existe uma API
 * pública e gratuita da AT/INE que dê o CAE a partir do NIF, por isso a empresa
 * (ou o contabilista) indica-o e a app valida-o; o SICAE confirma-o.
 *
 * O catálogo é INDICATIVO: a elegibilidade real depende sempre do aviso.
 */
import type { Regiao } from "./regras.ts";

export type Dimensao = "micro" | "pequena" | "media" | "grande";
export const DIMENSOES: { id: Dimensao; nome: string; ajuda: string }[] = [
  { id: "micro", nome: "Micro", ajuda: "Menos de 10 pessoas e até 2 M€ de volume de negócios" },
  { id: "pequena", nome: "Pequena", ajuda: "Menos de 50 pessoas e até 10 M€" },
  { id: "media", nome: "Média", ajuda: "Menos de 250 pessoas e até 50 M€" },
  { id: "grande", nome: "Grande", ajuda: "250 pessoas ou mais" },
];

/** Secções da CAE Rev. 4 (NACE Rev. 2.1) e as suas divisões. */
export const SECCOES_CAE: { letra: string; nome: string; divisoes: string[] }[] = [
  { letra: "A", nome: "Agricultura, produção animal, floresta e pesca", divisoes: ["01", "02", "03"] },
  { letra: "B", nome: "Indústrias extrativas", divisoes: ["05", "06", "07", "08", "09"] },
  { letra: "C", nome: "Indústrias transformadoras", divisoes: Array.from({ length: 24 }, (_, i) => String(10 + i)) },
  { letra: "D", nome: "Eletricidade, gás, vapor e ar condicionado", divisoes: ["35"] },
  { letra: "E", nome: "Água, saneamento e gestão de resíduos", divisoes: ["36", "37", "38", "39"] },
  { letra: "F", nome: "Construção", divisoes: ["41", "42", "43"] },
  { letra: "G", nome: "Comércio por grosso e a retalho", divisoes: ["46", "47"] },
  { letra: "H", nome: "Transportes e armazenagem", divisoes: ["49", "50", "51", "52", "53"] },
  { letra: "I", nome: "Alojamento e restauração", divisoes: ["55", "56"] },
  { letra: "J", nome: "Edição, difusão e produção de conteúdos", divisoes: ["58", "59", "60"] },
  { letra: "K", nome: "Telecomunicações, informática e serviços de informação", divisoes: ["61", "62", "63"] },
  { letra: "L", nome: "Atividades financeiras e de seguros", divisoes: ["64", "65", "66"] },
  { letra: "M", nome: "Atividades imobiliárias", divisoes: ["68"] },
  { letra: "N", nome: "Consultoria, atividades científicas e técnicas", divisoes: ["69", "70", "71", "72", "73", "74", "75"] },
  { letra: "O", nome: "Atividades administrativas e serviços de apoio", divisoes: ["77", "78", "79", "80", "81", "82"] },
  { letra: "P", nome: "Administração pública e defesa", divisoes: ["84"] },
  { letra: "Q", nome: "Educação", divisoes: ["85"] },
  { letra: "R", nome: "Saúde humana e apoio social", divisoes: ["86", "87", "88"] },
  { letra: "S", nome: "Atividades artísticas, desportivas e recreativas", divisoes: ["90", "91", "92", "93"] },
  { letra: "T", nome: "Outras atividades de serviços", divisoes: ["94", "95", "96"] },
  { letra: "U", nome: "Famílias empregadoras", divisoes: ["97", "98"] },
  { letra: "V", nome: "Organismos internacionais", divisoes: ["99"] },
];

export const URL_SICAE = "https://www.sicae.pt";

export function seccaoDoCAE(cae: string) {
  return SECCOES_CAE.find((s) => s.divisoes.includes(cae.slice(0, 2)));
}

/** Valida um CAE Rev. 4. Devolve null se estiver bem, ou a mensagem para mostrar. */
export function erroCAE(entrada: string): string | null {
  const cae = entrada.replace(/[\s.\-]/g, "");
  if (!/^\d{5}$/.test(cae)) return "O CAE tem 5 algarismos (ex.: 56111).";
  if (cae.startsWith("45")) return "A divisão 45 deixou de existir na CAE Rev. 4 (2025). Confirme o seu CAE atual no SICAE.";
  if (!seccaoDoCAE(cae)) return "Este CAE não existe na CAE Rev. 4. Confirme-o no SICAE.";
  return null;
}
export const normalizarCAE = (s: string) => s.replace(/[\s.\-]/g, "");

export type EstadoApoio = "aberto" | "previsto" | "fechado";

export interface LinhaApoio {
  id: string;
  /** Código oficial do aviso (ex.: M2030-2026-38). */
  codigo: string;
  nome: string;
  programa: string;
  resumo: string;
  /** Regiões fiscais abrangidas. "PT" = Continente. */
  regioes: Regiao[];
  /** Pormenor territorial que a região fiscal não distingue (ex.: "Norte, Centro e Alentejo"). */
  territorio?: string;
  dimensoes: Dimensao[];
  /** Só estas divisões CAE (se vazio ou ausente: todas, salvo exclusões). */
  divisoes?: string[];
  excluiDivisoes?: string[];
  estado: EstadoApoio;
  inicio?: string;
  /** Data e hora-limite em Lisboa, ISO "AAAA-MM-DDTHH:MM". */
  fim?: string;
  apoio?: string;
  ligacao: string;
  nota?: string;
  verificadoEm: string;
}

export interface Catalogo { versao: string; verificadoEm: string; linhas: LinhaApoio[] }

export interface PerfilApoios { cae: string | null; caesSecundarios: string[]; dimensao: Dimensao | null; regiao: Regiao }

export interface ApoioCompativel {
  apoio: LinhaApoio;
  /** "provavel": cumpre tudo o que a app consegue verificar; "verificar": falta um dado da empresa. */
  compatibilidade: "provavel" | "verificar";
  motivos: string[];
  diasParaFim: number | null;
}

const NOME_REGIAO: Record<Regiao, string> = { PT: "Continente", "PT-MA": "Madeira", "PT-AC": "Açores" };
const NOME_DIM: Record<Dimensao, string> = { micro: "micro", pequena: "pequenas", media: "médias", grande: "grandes" };
const listaDim = (ds: Dimensao[]) => {
  const n = ds.map((d) => NOME_DIM[d]);
  return n.length > 1 ? `${n.slice(0, -1).join(", ")} e ${n.at(-1)}` : n[0];
};

function dias(deISO: string, ateISO: string) {
  return Math.ceil((Date.parse(ateISO.slice(0, 10)) - Date.parse(deISO.slice(0, 10))) / 86_400_000);
}

/**
 * Cruza o perfil da empresa com o catálogo. Exclui o que de certeza não serve
 * (região, dimensão, CAE excluído, aviso fechado ou com prazo passado) e explica
 * porque é que cada um dos restantes aparece.
 */
export function apoiosCompativeis(p: PerfilApoios, cat: Catalogo, agoraISO: string): ApoioCompativel[] {
  const caes = [p.cae, ...p.caesSecundarios].filter((c): c is string => !!c);
  const divs = [...new Set(caes.map((c) => c.slice(0, 2)))];
  const hoje = agoraISO.slice(0, 16);
  const r: ApoioCompativel[] = [];
  for (const a of cat.linhas) {
    if (a.estado === "fechado") continue;
    if (a.estado === "aberto" && a.fim && a.fim < hoje) continue;
    if (!a.regioes.includes(p.regiao)) continue;
    if (p.dimensao && !a.dimensoes.includes(p.dimensao)) continue;
    const motivos: string[] = [];
    let verificar = false;

    motivos.push(`A empresa está na região ${NOME_REGIAO[p.regiao]}${a.territorio ? ` — o aviso abrange ${a.territorio}; confirme a localização do investimento` : ""}.`);
    if (a.territorio) verificar = true;

    if (p.dimensao) motivos.push(`Aceita empresas ${listaDim(a.dimensoes)}.`);
    else { verificar = true; motivos.push(`Indique a dimensão da empresa: este aviso é para empresas ${listaDim(a.dimensoes)}.`); }

    if (!divs.length) {
      verificar = true;
      motivos.push("Indique o CAE para eu confirmar se a atividade é elegível.");
    } else {
      const ok = divs.filter((d) => (!a.divisoes?.length || a.divisoes.includes(d)) && !a.excluiDivisoes?.includes(d));
      if (!ok.length) continue;
      const s = seccaoDoCAE(ok[0] + "000");
      motivos.push(a.divisoes?.length
        ? `A atividade (CAE ${caes.find((c) => ok.includes(c.slice(0, 2)))}) está entre as divisões abrangidas.`
        : a.excluiDivisoes?.length
          ? `A atividade (${s?.nome.toLowerCase() ?? "CAE " + ok[0]}) não está entre as excluídas (divisões ${a.excluiDivisoes.join(", ")}).`
          : `Sem exclusões de setor conhecidas para esta atividade (${s?.nome.toLowerCase() ?? "CAE " + ok[0]}).`);
    }
    r.push({ apoio: a, compatibilidade: verificar ? "verificar" : "provavel", motivos, diasParaFim: a.fim ? dias(agoraISO, a.fim) : null });
  }
  const ordem = (x: ApoioCompativel) => (x.apoio.estado === "aberto" ? 0 : 1);
  return r.sort((x, y) => ordem(x) - ordem(y) || (x.diasParaFim ?? 9999) - (y.diasParaFim ?? 9999));
}

const TODAS: Dimensao[] = ["micro", "pequena", "media", "grande"];
const PME: Dimensao[] = ["micro", "pequena", "media"];
const IDE = "https://ide.madeira.gov.pt";
const COMPETE = "https://www.compete2030.gov.pt/avisos/";

/**
 * Catálogo de partida, verificado em fontes oficiais e de consultoras a 13/11/2026 (revisto a 22/12/2026).
 * O administrador publica versões novas em POST /v1/admin/apoios.
 */
export const CATALOGO_BASE: Catalogo = {
  versao: "2026-12-22",
  verificadoEm: "2026-12-22",
  linhas: [
    {
      id: "m2030-2026-38", codigo: "M2030-2026-38", nome: "Funcionamento 2030 — Outros custos de funcionamento", programa: "Madeira 2030 (FEDER) · IDE-RAM",
      resumo: "Compensa custos de funcionamento acrescidos pela ultraperiferia: Segurança Social, rendas, eletricidade e água, serviços de contabilidade.",
      regioes: ["PT-MA"], dimensoes: TODAS, estado: "fechado", inicio: "2026-10-30T15:00", fim: "2026-12-11T17:00",
      apoio: "Não reembolsável: 30% (+10% no Porto Santo); montante fixo até 20 mil euros (micro) ou 25 mil euros (restantes)", ligacao: IDE,
      nota: "Exige contabilidade organizada. Despesa elegível mínima de 7500 euros. Empresas da Zona Franca da Madeira não são elegíveis. Candidatura no Balcão dos Fundos. Candidaturas encerradas (prazo prorrogado terminou a 11/12/2026 às 17h).", verificadoEm: "2026-12-14",
    },
    {
      id: "m2030-2026-35", codigo: "M2030-2026-35", nome: "Funcionamento 2030 — Transportes", programa: "Madeira 2030 (FEDER) · IDE-RAM",
      resumo: "Compensa o custo acrescido de transportar mercadorias de e para a Madeira.",
      regioes: ["PT-MA"], dimensoes: TODAS, estado: "fechado", fim: "2026-11-20T17:00",
      apoio: "Não reembolsável", ligacao: IDE, nota: "Candidaturas encerradas a 20/11/2026.", verificadoEm: "2026-12-14",
    },
    {
      id: "mpr-2026-6", codigo: "MPR-2026-6", nome: "SICE — Inovação Produtiva", programa: "COMPETE 2030 e programas regionais",
      resumo: "Investimento produtivo inovador: produtos ou serviços novos, aumento de capacidade, novos processos.",
      regioes: ["PT"], territorio: "o Continente (pelo menos 40% para territórios de baixa densidade)", dimensoes: PME, excluiDivisoes: ["64", "65", "66"],
      estado: "fechado", inicio: "2026-06-15", fim: "2026-11-06T17:00", ligacao: COMPETE,
      nota: "Prazo encerrado (último prolongamento até 6/11/2026, só para candidaturas pendentes). Aguarde novo aviso.", verificadoEm: "2026-11-13",
    },
    {
      id: "mpr-2026-7", codigo: "MPr-2026-7", nome: "SIID — Demonstradores", programa: "COMPETE 2030",
      resumo: "Projetos de I&D que demonstram uma tecnologia ou produto novo em ambiente real.",
      regioes: ["PT"], territorio: "as regiões Norte, Centro e Alentejo", dimensoes: TODAS, estado: "aberto", fim: "2026-12-29T17:00", ligacao: "https://compete2030.gov.pt/avisos/siid-id-empresarial-demonstradores-individuais_mpr-2026-7/",
      nota: "Para PME e empresas de pequena-média capitalização (Small Mid Cap); as outras grandes empresas não são elegíveis.", verificadoEm: "2026-12-21",
    },
    {
      id: "mpr-2026-4", codigo: "MPr-2026-4", nome: "SIID — I&D com parceiros europeus", programa: "COMPETE 2030",
      resumo: "Internacionalização de I&D: projetos de investigação com parceiros de outros países europeus.",
      regioes: ["PT"], territorio: "as regiões Norte, Centro e Alentejo", dimensoes: TODAS, estado: "fechado", fim: "2026-11-25T17:00", ligacao: COMPETE,
      nota: "Receção de candidaturas suspensa no COMPETE 2030 desde as 17h de 25/11/2026 (o prazo previsto era 29/12/2026).", verificadoEm: "2026-12-21",
    },
    {
      id: "mpr-2026-01", codigo: "MPR-2026-01", nome: "SITCE — Descarbonização (Regime Contratual de Investimento)", programa: "COMPETE 2030",
      resumo: "Grandes projetos de investimento para reduzir emissões e consumo de energia nos processos da empresa.",
      regioes: ["PT"], territorio: "as regiões Norte, Centro, Lisboa, Alentejo e Algarve", dimensoes: ["grande"], estado: "aberto", fim: "2026-12-30T18:00",
      ligacao: "https://www.compete2030.gov.pt/wp-content/uploads/2026/01/Aviso-MPR-2026-01-Apoios-a-Eficiencia-energetica-e-Descarbonizacao-Empresas-26_01_2026_Publicado.pdf",
      nota: "Só a fase do Regime Contratual de Investimento (grandes empresas, despesa elegível mínima de 25 M€, ou 15 M€ com interesse estratégico) continua aberta. O regime geral já fechou.", verificadoEm: "2026-12-21",
    },
    {
      id: "mpr-2026-11", codigo: "MPr-2026-11", nome: "SIID — I&D Empresarial (individual e em copromoção)", programa: "Centro 2030, Alentejo 2030, Algarve 2030 e Lisboa 2030",
      resumo: "Projetos de investigação industrial e desenvolvimento experimental de empresas, sozinhas ou com entidades do sistema científico.",
      regioes: ["PT"], territorio: "as regiões Centro, Alentejo, Algarve e Área Metropolitana de Lisboa", dimensoes: PME, estado: "aberto", inicio: "2026-10-30T18:00", fim: "2026-12-30T18:00",
      apoio: "Subvenção: base até 50% (investigação industrial) e 25% (desenvolvimento experimental), com majorações até 80% (Lisboa até 40%)",
      ligacao: "https://portugal2030.pt/wp-content/uploads/sites/3/2026/10/MPR-2026-11_SIID-ID_Final_30_10_2026.pdf",
      nota: "Também para empresas de pequena-média capitalização (Small Mid Cap). Investimento elegível mínimo de 150 mil euros; projeto numa só região. Exige contabilidade organizada.", verificadoEm: "2026-12-22",
    },
    {
      id: "mpr-2026-9", codigo: "MPr-2026-9", nome: "STEP — I&D&I em tecnologias digitais e biotecnologia", programa: "COMPETE 2030 (STEP)",
      resumo: "I&D e inovação em tecnologias digitais, deep tech ou biotecnologia.",
      regioes: ["PT"], territorio: "as regiões Norte, Centro e Alentejo", dimensoes: TODAS, estado: "aberto", fim: "2027-01-29T17:00", ligacao: "https://compete2030.gov.pt/avisos/step-idi-empresarial-digital-e-biotecnologia_mpr-2026-9/",
      nota: "O projeto tem de ser nestas tecnologias, qualquer que seja o setor. Prazo prorrogado a 17/12/2026 até 29/01/2027 às 17h.", verificadoEm: "2026-12-21",
    },
    {
      id: "mpr-2026-10", codigo: "MPr-2026-10", nome: "STEP — Inovação produtiva em tecnologias digitais e biotecnologia", programa: "COMPETE 2030 (STEP)",
      resumo: "Investimento produtivo para fabricar ou desenvolver tecnologias digitais, deep tech ou biotecnologia.",
      regioes: ["PT"], territorio: "as regiões Norte, Centro, Alentejo e Algarve", dimensoes: TODAS, estado: "aberto", fim: "2027-01-29T17:00", ligacao: "https://compete2030.gov.pt/avisos/step-inovacao-produtiva-digital-e-biotecnologia_mpr-2026-10/",
      nota: "No Algarve a candidatura é separada. Exige contabilidade organizada. Prazo prorrogado a 17/12/2026 até 29/01/2027 às 17h.", verificadoEm: "2026-12-21",
    },
    {
      id: "compete2030-2026-11", codigo: "COMPETE2030-2026-11", nome: "STEP — I&D&I em tecnologias de energia limpa", programa: "COMPETE 2030 (STEP)",
      resumo: "I&D e inovação em tecnologias limpas e eficientes do ponto de vista energético.",
      regioes: ["PT"], territorio: "as regiões Norte, Centro e Alentejo", dimensoes: TODAS, estado: "aberto", fim: "2027-01-29T17:00", ligacao: "https://compete2030.gov.pt/avisos/step-idi-empresarial-energia_compete2030-2026-11/",
      nota: "Prazo prorrogado a 17/12/2026 até 29/01/2027 às 17h.", verificadoEm: "2026-12-21",
    },
    {
      id: "compete2030-2026-12", codigo: "COMPETE2030-2026-12", nome: "STEP — Inovação produtiva em tecnologias de energia limpa", programa: "COMPETE 2030 (STEP)",
      resumo: "Investimento produtivo em tecnologias limpas e eficientes do ponto de vista energético.",
      regioes: ["PT"], territorio: "as regiões Norte, Centro e Alentejo", dimensoes: TODAS, estado: "aberto", fim: "2027-01-29T17:00", ligacao: "https://compete2030.gov.pt/avisos/step-inovacao-produtiva_energia_compete2030-2026-12/",
      nota: "Prazo prorrogado a 17/12/2026 até 29/01/2027 às 17h.", verificadoEm: "2026-12-21",
    },
    {
      id: "norte2030-2026-28", codigo: "NORTE2030-2026-28", nome: "SI Base Territorial — CIM Cávado", programa: "Norte 2030 (FEDER) · CIM Cávado",
      resumo: "Criação, modernização ou expansão de micro e pequenas empresas com estabelecimento na sub-região do Cávado (investimento de 25 mil a menos de 300 mil euros).",
      regioes: ["PT"], territorio: "a sub-região do Cávado (NUTS III)", dimensoes: ["micro", "pequena"], divisoes: ["13", "14", "25", "26", "55", "72", "93"],
      estado: "fechado", fim: "2026-11-30T18:00",
      apoio: "Subvenção: 40%, ou 50% em territórios de baixa densidade; +10 pontos com a estratégia PROVERE Minho In",
      ligacao: "https://www.cimcavado.pt/en/apresentacao-de-candidaturas-para-apoio-a-micro-e-pequenas-empresas-na-sub-regiao-do-cavado",
      nota: "Só alguns CAE: 13, 14, 25, 26, alojamento (55, exceto 554 e 55201, só em territórios de baixa densidade e freguesias rurais), 7210 e 93293. Candidaturas encerradas a 30/11/2026.", verificadoEm: "2026-12-03",
    },
    {
      id: "algarve-2026-5", codigo: "ALGARVE-2026-5", nome: "SI Base Territorial — Algarve", programa: "Algarve 2030 (FEDER)",
      resumo: "Criação, expansão e modernização de micro e pequenas empresas da indústria e dos domínios da estratégia regional (mar, recursos endógenos, indústrias criativas, saúde e bem-estar, ambiente, digital).",
      regioes: ["PT"], territorio: "a região do Algarve", dimensoes: ["micro", "pequena"], estado: "aberto", inicio: "2026-04-30", fim: "2027-01-15T18:00",
      apoio: "Subvenção: cofinanciamento até 60%",
      ligacao: "https://algarve.portugal2030.pt/2026/05/06/apoio-de-5-milhoes-de-euros-para-pme-expandirem-e-modernizarem-atividade/",
      nota: "Candidaturas por fases; a 3.ª e última fecha a 15/01/2027 (confirme a hora no aviso). Investimento mínimo de 25 mil euros. As atividades turísticas estão excluídas: confirme a lista de CAE no aviso.", verificadoEm: "2026-12-22",
    },
    {
      id: "algarve-2026-6", codigo: "ALGARVE-2026-6", nome: "Empreendedorismo Qualificado — Algarve", programa: "Algarve 2030 (FEDER)",
      resumo: "Arranque e crescimento de micro e pequenas empresas jovens (menos de 5 anos de atividade) da região do Algarve.",
      regioes: ["PT"], territorio: "a região do Algarve", dimensoes: ["micro", "pequena"], estado: "aberto",
      apoio: "Subvenção: taxa base até 70%, podendo chegar a 75%",
      ligacao: "https://portugal2030.pt/avisos/",
      nota: "Procure o código ALGARVE-2026-6. Só para empresas com menos de 5 anos de atividade. Candidaturas por fases; a 3.ª e última fecha a 15/01/2027 (confirme a hora no aviso).", verificadoEm: "2026-12-22",
    },
    {
      id: "alentejo2030-economia-circular-si", codigo: "Alentejo 2030 — Economia Circular (SI)", nome: "Economia Circular nas PME — Alentejo", programa: "Alentejo 2030 (FEDER)",
      resumo: "Investimentos de PME na transição para a economia circular (Sistema de Incentivos à Transição Climática e Energética).",
      regioes: ["PT"], territorio: "a região do Alentejo (NUTS II)", dimensoes: PME, estado: "aberto",
      ligacao: "https://portugal2030.pt/aviso/economia-circular-si/",
      nota: "Candidaturas até 29/01/2027 (confirme a hora e o código do aviso). O investimento tem de ficar num estabelecimento no Alentejo. Taxa de apoio e CAE elegíveis: confirme no aviso.", verificadoEm: "2026-12-22",
    },
    {
      id: "sice-qualificacao-2026", codigo: "Plano anual de avisos", nome: "SICE — Qualificação das PME", programa: "Norte 2030, Centro 2030, Alentejo 2030",
      resumo: "Organização, marketing, digitalização e outros fatores de competitividade da PME.",
      regioes: ["PT"], territorio: "as regiões Norte, Centro e Alentejo", dimensoes: PME, estado: "previsto", ligacao: "https://portugal2030.pt/avisos/",
      nota: "Previsto entre o 3.º quadrimestre de 2026 e o 2.º de 2027. Bom momento para preparar o projeto.", verificadoEm: "2026-11-13",
    },
    {
      id: "sice-internacionalizacao-pme-2027", codigo: "Plano anual de avisos", nome: "SICE — Internacionalização das PME (operações em conjunto)", programa: "COMPETE 2030 e programas regionais",
      resumo: "Projetos conjuntos de PME para reforçar a sua presença em mercados externos.",
      regioes: ["PT"], dimensoes: PME, estado: "previsto", ligacao: "https://portugal2030.pt/plano-anual-de-avisos/",
      nota: "Previsto no plano anual de avisos para 4/1/2027 a 30/12/2027. Regiões, taxa e CAE elegíveis: confirme no aviso quando sair.", verificadoEm: "2026-11-30",
    },
    {
      id: "m2030-2026-40", codigo: "M2030-2026-40", nome: "Base Territorial 2030 — Sistema de Incentivos de Base Territorial da RAM", programa: "Madeira 2030 (FEDER) · IDE-RAM",
      resumo: "Criação, expansão e modernização de micro e pequenas empresas da Madeira (despesa elegível total de 25 mil a 300 mil euros).",
      regioes: ["PT-MA"], dimensoes: ["micro", "pequena"], excluiDivisoes: ["01", "02", "36", "50", "51", "53", "64", "65", "66", "68", "87", "88", "91", "92", "94", "97", "98", "99"],
      estado: "aberto", inicio: "2026-12-14", fim: "2027-02-19T17:00", apoio: "Não reembolsável: 50% (+10% em Porto Moniz, São Vicente, Santana e Porto Santo)",
      ligacao: "https://madeira.portugal2030.pt/2026/12/14/madeira-2030-lanca-aviso-concurso-de-10-milhoes-de-euros-para-apoiar-a-criacao-expansao-e-modernizacao-de-micro-e-pequenas-empresas/",
      nota: "Exige contabilidade organizada. Candidatura no Balcão dos Fundos até 19/02/2027 às 17h. As exclusões de CAE indicadas vêm do regulamento (Portaria n.º 647/2026); há mais exclusões parciais (ex.: 35, 411, 93): confirme no aviso.", verificadoEm: "2026-12-21",
    },
    {
      id: "acores2030-2026-15", codigo: "ACORES2030-2026-15", nome: "Construir 2030 — Pequenos Negócios", programa: "Açores 2030",
      resumo: "Investimento de micro e pequenas empresas: criação, modernização ou ampliação do negócio (investimento de 5 mil a 75 mil euros).",
      regioes: ["PT-AC"], dimensoes: ["micro", "pequena"], estado: "fechado", inicio: "2026-06-01", fim: "2026-11-30T18:00",
      apoio: "Não reembolsável: 50% a 60% conforme a ilha, até 70% com prémios",
      ligacao: "https://portugal2030.pt/wp-content/uploads/sites/3/2026/06/AVISO-ACORES2030-2026-15-Pequenos-Negocios.pdf",
      nota: "Candidaturas encerradas (última fase a 30/11/2026).", verificadoEm: "2026-12-03",
    },
    {
      id: "acores2030-2026-16", codigo: "ACORES2030-2026-16", nome: "Construir 2030 — Jovem Investidor", programa: "Açores 2030",
      resumo: "Investimento de empresas com menos de 2 anos, detidas maioritariamente por jovens dos 18 aos 40 anos.",
      regioes: ["PT-AC"], dimensoes: PME, estado: "fechado", fim: "2026-11-30T18:00",
      apoio: "Não reembolsável: 45% a 55% conforme a ilha, até 70% com majorações e prémios",
      ligacao: "https://portugal2030.pt/wp-content/uploads/sites/3/2026/07/AVISO-ACORES2030-2026-16-Jovem-Investidor.pdf",
      nota: "Candidaturas encerradas (última fase a 30/11/2026).", verificadoEm: "2026-12-03",
    },
    {
      id: "acores2030-2026-21", codigo: "ACORES2030-2026-21", nome: "Construir 2030 — Base Económica Local", programa: "Açores 2030 (FEDER)",
      resumo: "Investimento produtivo de PME na indústria, construção, comércio, restauração e serviços (investimento acima de 50 mil euros).",
      regioes: ["PT-AC"], dimensoes: PME, estado: "fechado", inicio: "2026-09-01", fim: "2026-11-30T18:00",
      apoio: "Não reembolsável: 35% a 45% conforme a ilha, até 65% com prémios",
      ligacao: "https://portugal2030.pt/wp-content/uploads/sites/3/2026/09/AVISO-ACORES2030-2026-21-Base-Economica-Local.pdf",
      nota: "Candidaturas encerradas (última fase a 30/11/2026).", verificadoEm: "2026-12-03",
    },
    {
      id: "acores2030-2026-26", codigo: "ACORES2030-2026-26", nome: "INOVAR 2030 — Valorização económica do conhecimento nas empresas", programa: "Açores 2030 (FEDER)",
      resumo: "Projetos de I&D em copromoção entre empresas e entidades científicas dos Açores, liderados obrigatoriamente por uma empresa (custo total de 200 001 a 440 820 euros, até 30 meses).",
      regioes: ["PT-AC"], dimensoes: TODAS, estado: "aberto", inicio: "2026-09-28", fim: "2027-01-15T18:00",
      apoio: "Subvenção: até 80% para empresas",
      ligacao: "https://portugal2030.pt/avisos/",
      nota: "Procure o código ACORES2030-2026-26. Prazo: 15/01/2027 às 18h de Lisboa (17h nos Açores). Exige investigador principal doutorado e a contratação de pelo menos um doutorado; o projeto não pode ter começado. Há requisitos de ETI para a empresa líder: confirme no aviso.", verificadoEm: "2026-12-21",
    },
    {
      id: "mar2030-2026-34", codigo: "MAR2030-2026-34", nome: "Mar 2030 — GAL ADELIAÇOR MAR", programa: "Mar 2030 (FEAMPA)",
      resumo: "Atividades complementares à pesca e atividades novas ligadas ao mar (economia azul, turismo azul, transformação de produtos do mar).",
      regioes: ["PT-AC"], territorio: "as ilhas de São Jorge, Pico, Faial, Flores e Corvo", dimensoes: ["micro"], estado: "aberto", inicio: "2026-11-11T09:00", fim: "2026-12-30T18:00",
      apoio: "Subvenção (de minimis); investimento até 100 mil euros por operação",
      ligacao: "https://portugal2030.pt/wp-content/uploads/sites/3/2026/11/MAR2030-2026-34-ADELIACOR.pdf",
      nota: "Para empresas, só microempresas (e profissionais da pesca). A taxa de apoio aparece com valores diferentes no aviso: confirme no aviso.", verificadoEm: "2026-11-13",
    },
  ],
};

export function validarCatalogo(c: unknown): c is Catalogo {
  const x = c as Catalogo;
  return !!x && typeof x.versao === "string" && typeof x.verificadoEm === "string" && Array.isArray(x.linhas) &&
    x.linhas.every((l) => l && typeof l.id === "string" && typeof l.nome === "string" && Array.isArray(l.regioes) && Array.isArray(l.dimensoes) &&
      ["aberto", "previsto", "fechado"].includes(l.estado) && /^https:\/\//.test(l.ligacao));
}

export interface PedidoEstudo {
  id: string;
  apoioId: string | null;
  apoioNome: string | null;
  nome: string;
  email: string;
  telefone: string | null;
  mensagem: string | null;
  estado: "recebido" | "em_contacto" | "concluido";
  criadoEm: string;
}
