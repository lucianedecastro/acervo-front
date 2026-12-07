// src/utils/cloudinary.ts

/**
 * Base oficial do Cloudinary para delivery de imagens.
 * Mantida centralizada para evitar hardcode espalhado no front.
 */
const CLOUDINARY_BASE = "https://res.cloudinary.com/dcet9fpu0/image/upload";

/**
 * Public ID da marca d'água (logo do Acervo, PNG com transparência).
 * Enviada pela Media Library (pasta acervo); com pastas dinâmicas o
 * Public ID não leva o nome da pasta. Se levasse, a barra viraria ":"
 * na URL de overlay (acervo/x → acervo:x).
 */
const WATERMARK_PUBLIC_ID = "marca-dagua-cb-v2_nr8rtd";

/**
 * Camada de marca d'água (sintaxe de overlay em três partes do Cloudinary):
 *   l_<id>            → abre a camada com a imagem da marca
 *   c_scale,fl_relative,w_<fração>,o_<opacidade>
 *                     → largura relativa à foto e transparência
 *   fl_layer_apply,g_<posição>
 *                     → aplica a camada na posição escolhida
 */
function marcaDagua(larguraRelativa: number, opacidade: number, posicao: string): string {
  return `l_${WATERMARK_PUBLIC_ID}/c_scale,fl_relative,w_${larguraRelativa},o_${opacidade}/fl_layer_apply,${posicao}`;
}

/**
 * Contextos de uso da imagem no frontend.
 * Cada contexto define transformações próprias.
 */
export type CloudinaryContexto = "card-atleta" | "detalhe-item" | "original";

interface CloudinaryImageParams {
  publicId: string;
  version: number | string;
  contexto: CloudinaryContexto;
}

/**
 * Helper centralizado para construção de URLs do Cloudinary.
 *
 * RESPONSABILIDADES:
 * - Garantir uso consistente de publicId e version
 * - Evitar duplicação de lógica no frontend
 * - Aplicar a marca d'água em toda imagem pública do acervo
 */
export function cloudinaryImage({
  publicId,
  version,
  contexto,
}: CloudinaryImageParams): string {
  if (!publicId || !version) return "";

  /**
   * 1. Limpeza do publicId
   * Remove extensão caso venha do backend com .jpg/.png
   * Evita duplicação: foto.jpg.jpg
   */
  const cleanId = publicId.replace(/\.(jpg|jpeg|png|webp)$/i, "");

  /**
   * 2. Tratamento da versão
   * Cloudinary exige prefixo "v" para assets versionados
   */
  const v = version.toString().startsWith("v") ? version : `v${version}`;

  /**
   * 3. Imagem original (sem transformações)
   * Usada apenas para fallback técnico ou contextos internos
   */
  if (contexto === "original") {
    return `${CLOUDINARY_BASE}/${v}/${cleanId}.jpg`;
  }

  /**
   * 4. Miniatura — Card do Item / Atleta
   *
   * Transformações aplicadas:
   * - crop fill
   * - ajuste automático de foco
   * - dimensões fixas para layout
   * - marca d'água no canto inferior direito
   */
  if (contexto === "card-atleta") {
    return `${CLOUDINARY_BASE}/c_fill,g_auto,w_400,h_260/${marcaDagua(0.4, 55, "g_south_east,x_12,y_12")}/${v}/${cleanId}.jpg`;
  }

  /**
   * 5. Detalhe do Item: largura limitada + marca d'água central
   */
  return `${CLOUDINARY_BASE}/c_limit,w_1200/${marcaDagua(0.5, 55, "g_center")}/${v}/${cleanId}.jpg`;
}
/**
 * URL da capa de um item do acervo: foto marcada como destaque,
 * senão a primeira foto. Retorna null quando o item ainda não tem foto.
 */
export function capaDoItem(
  item: { fotos?: { publicId: string; version?: number | string; ehDestaque?: boolean }[] },
  contexto: CloudinaryContexto = "card-atleta"
): string | null {
  const foto = item.fotos?.find((f) => f.ehDestaque) || item.fotos?.[0]
  if (!foto?.publicId || !foto.version) return null
  return cloudinaryImage({ publicId: foto.publicId, version: foto.version, contexto }) || null
}
