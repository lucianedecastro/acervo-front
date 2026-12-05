/**
 * Marca do Acervo Carmen Lydia: monograma "CL" em Fraunces, com as duas
 * letras entrelaçadas sobre uma linha de base. Uma letra não se sustenta
 * sem a outra — "sem adversárias, não se compete".
 *
 * O "C" usa a cor do texto (currentColor) e o "L" usa o dourado do tema,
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
      viewBox="99 87 322 338"
      className={className}
      role={titulo ? "img" : undefined}
      aria-hidden={titulo ? undefined : true}
      aria-label={titulo}
      focusable="false"
    >
      <g transform="translate(92.3 376.1) scale(0.2 -0.2)" fill="currentColor">
        <path d="M1236 412Q1226 318 1183.0 237.5Q1140 157 1070.0 97.0Q1000 37 906.0 3.5Q812 -30 702 -30Q502 -30 356.5 59.0Q211 148 132.5 308.0Q54 468 54 680Q54 845 102.0 981.5Q150 1118 238.5 1217.5Q327 1317 449.5 1371.5Q572 1426 720 1426Q816 1426 881.0 1405.0Q946 1384 981.5 1362.5Q1017 1341 1025 1341Q1036 1341 1059.0 1362.0Q1082 1383 1103.0 1404.0Q1124 1425 1129 1425Q1134 1425 1137.0 1422.0Q1140 1419 1141 1411L1240 1016Q1242 1009 1241.0 1004.0Q1240 999 1233 997Q1227 996 1222.5 1000.0Q1218 1004 1215 1012Q1161 1153 1092.5 1237.5Q1024 1322 945.5 1360.0Q867 1398 780 1398Q690 1398 613.0 1357.5Q536 1317 478.0 1237.5Q420 1158 388.0 1043.0Q356 928 356 779Q356 548 417.5 393.0Q479 238 588.5 160.5Q698 83 840 83Q990 83 1090.5 170.5Q1191 258 1223 414Q1225 419 1226.5 421.5Q1228 424 1231 424Q1234 424 1235.0 420.5Q1236 417 1236 412Z" />
      </g>
      <g transform="translate(196.3 376.1) scale(0.2 -0.2)" style={{ fill: fundo === "claro" ? "rgb(var(--acl-gold-deep))" : "rgb(var(--acl-gold))" }}>
        <path d="M600 1386 519 1374Q500 1371 490.0 1364.5Q480 1358 480 1346V60Q480 38 492.5 28.5Q505 19 529 19H716Q764 19 808.5 38.0Q853 57 897.5 107.0Q942 157 989 250L1087 444Q1089 448 1091.5 450.5Q1094 453 1097 452Q1101 451 1102.5 447.0Q1104 443 1102 436L1008 -6Q1005 -20 1003.5 -23.5Q1002 -27 999 -27Q993 -27 980.0 -20.0Q967 -13 946.0 -6.5Q925 0 895 0H78Q73 0 70.5 2.0Q68 4 68 6Q68 12 80 14L161 26Q181 30 190.5 36.0Q200 42 200 54V1346Q200 1358 190.5 1364.5Q181 1371 161 1374L80 1386Q68 1388 68 1394Q68 1396 70.5 1398.0Q73 1400 78 1400H602Q607 1400 609.5 1398.0Q612 1396 612 1394Q612 1388 600 1386Z" />
      </g>
      <rect x="103.1" y="406.1" width="313.8" height="9" fill="currentColor" />
    </svg>
  )
}
