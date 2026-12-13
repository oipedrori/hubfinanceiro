/**
 * Extrai o valor de uma linha rotulada "Valor: R$ 4,00" do texto recebido.
 *
 * O atalho do Apple Pay já sabe o valor exato da compra e o envia nessa
 * linha. Ler esse número direto (sem depender da IA) evita que uma falha
 * de interpretação do modelo transforme o lançamento em R$ 0.
 *
 * Aceita os formatos que o iPhone gera: "R$ 4,00", "R$ 1.234,56",
 * "9,19", "9.19" e valores inteiros como "R$ 85".
 * Retorna null quando não há linha rotulada ou o valor não é positivo.
 */
export function extrairValorRotulado(text: string): number | null {
  const match = text.match(/^\s*Valor:\s*(?:R\$\s*)?([0-9][0-9.,]*)/im);
  if (!match) return null;

  const raw = match[1].replace(/[.,]+$/, '');
  let normalized: string;
  if (raw.includes(',')) {
    // Formato brasileiro: ponto é milhar, vírgula é decimal.
    normalized = raw.replace(/\./g, '').replace(',', '.');
  } else if (/^\d+\.\d{2}$/.test(raw)) {
    // Decimal com ponto, ex.: "9.19".
    normalized = raw;
  } else {
    // Inteiro ou milhar sem centavos, ex.: "85" ou "1.234".
    normalized = raw.replace(/\./g, '');
  }

  const valor = Number(normalized);
  if (!Number.isFinite(valor) || valor <= 0) return null;
  return Math.round(valor * 100) / 100;
}
