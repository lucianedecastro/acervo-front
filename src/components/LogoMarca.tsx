/**
 * Marca do Acervo Carmen Brandão: monograma "CB" em Fraunces, com as duas
 * letras entrelaçadas sobre uma linha de base. Uma letra não se sustenta
 * sem a outra — "sem adversárias, não se compete".
 *
 * O "C" usa a cor do texto (currentColor) e o "B" usa o dourado do tema,
 * então a marca acompanha o fundo claro, o rodapé escuro e o alto contraste.
 */
type Props = {
  className?: string
  /** Texto alternativo; omita quando a marca vier ao lado do nome escrito */
  titulo?: string
  /** "claro" = marca sobre fundo creme; "escuro" = sobre fundo tinta */
  fundo?: "claro" | "escuro"
}

export default function LogoMarca({ className = "h-8 w-auto", titulo, fundo = "claro" }: Props) {
  return (
    <svg
      viewBox="99 87 403 338"
      className={className}
      role={titulo ? "img" : undefined}
      aria-hidden={titulo ? undefined : true}
      aria-label={titulo}
      focusable="false"
    >
      <g transform="translate(92.3 376.1) scale(0.2 -0.2)" fill="currentColor">
        <path d="M1236 412Q1226 318 1183.0 237.5Q1140 157 1070.0 97.0Q1000 37 906.0 3.5Q812 -30 702 -30Q502 -30 356.5 59.0Q211 148 132.5 308.0Q54 468 54 680Q54 845 102.0 981.5Q150 1118 238.5 1217.5Q327 1317 449.5 1371.5Q572 1426 720 1426Q816 1426 881.0 1405.0Q946 1384 981.5 1362.5Q1017 1341 1025 1341Q1036 1341 1059.0 1362.0Q1082 1383 1103.0 1404.0Q1124 1425 1129 1425Q1134 1425 1137.0 1422.0Q1140 1419 1141 1411L1240 1016Q1242 1009 1241.0 1004.0Q1240 999 1233 997Q1227 996 1222.5 1000.0Q1218 1004 1215 1012Q1161 1153 1092.5 1237.5Q1024 1322 945.5 1360.0Q867 1398 780 1398Q690 1398 613.0 1357.5Q536 1317 478.0 1237.5Q420 1158 388.0 1043.0Q356 928 356 779Q356 548 417.5 393.0Q479 238 588.5 160.5Q698 83 840 83Q990 83 1090.5 170.5Q1191 258 1223 414Q1225 419 1226.5 421.5Q1228 424 1231 424Q1234 424 1235.0 420.5Q1236 417 1236 412Z" />
      </g>
      <g transform="translate(250 376.1) scale(0.2 -0.2)" style={{ fill: fundo === "claro" ? "rgb(var(--acl-gold-deep))" : "rgb(var(--acl-gold))" }}>
        <path d="M1238 337Q1238 187 1113.5 93.5Q989 0 749 0H78Q73 0 70.5 2.0Q68 4 68 6Q68 12 80 14L161 26Q182 30 191.0 39.0Q200 48 200 67V1346Q200 1358 192.5 1364.0Q185 1370 161 1374L80 1386Q68 1388 68 1394Q68 1396 70.5 1398.0Q73 1400 78 1400H566Q757 1400 889.5 1349.5Q1022 1299 1090.0 1210.0Q1158 1121 1158 1004Q1158 906 1104.5 829.5Q1051 753 950.5 709.5Q850 666 710 666L753 672Q896 672 1005.5 628.5Q1115 585 1176.5 509.5Q1238 434 1238 337ZM642 656H448V676H655Q740 676 797.0 712.0Q854 748 882.5 818.0Q911 888 911 988Q911 1106 865.5 1194.5Q820 1283 741.0 1332.0Q662 1381 561 1381H474V60Q474 38 488.5 28.5Q503 19 529 19H680Q768 19 832.0 59.5Q896 100 930.0 172.5Q964 245 964 341Q964 486 881.5 571.0Q799 656 642 656Z" />
      </g>
      <rect x="103.1" y="406.1" width="394.5" height="9" fill="currentColor" />
    </svg>
  )
}
