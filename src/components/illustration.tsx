function Branch({
  x,
  y,
  r,
  s = 1,
  c = "#426555",
}: {
  x: number;
  y: number;
  r: number;
  s?: number;
  c?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={c}>
      <path d="M0 0 Q-22 -90 8 -176" stroke={c} strokeWidth="4" fill="none" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g
          key={i}
          transform={`translate(${i > 4 ? -1 : -9} ${-25 - i * 21}) scale(${(i % 2 ? -1 : 1) * (1 - i * 0.067)} ${1 - i * 0.065})`}
        >
          <path d="M-1 2 Q-11 -39 -59 -59 Q-50 -9 -1 2" />
          <path
            d="M-5 -4 L-44 -43"
            stroke="#f9dfac"
            strokeWidth="1.5"
            fill="none"
          />
        </g>
      ))}
      <path d="M7 -161 Q-9 -203 32 -232 Q39 -198 7 -161" />
    </g>
  );
}
function Flower({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <ellipse
          key={a}
          cy="-15"
          rx="6"
          ry="13"
          transform={`rotate(${a})`}
          fill="#fff2cd"
        />
      ))}
      <circle r="9" fill="#ee9b29" />
    </g>
  );
}
export function Illustration() {
  return (
    <svg
      className="mx-auto max-h-[69vh] w-full max-w-md md:max-w-none"
      viewBox="0 0 560 545"
      aria-hidden="true"
    >
      <defs>
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".55"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <clipPath id="arch">
          <path d="M89 444V237C89 -39 473 -39 473 237V444Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#arch)">
        <path fill="#21473f" d="M60 0H490V452H60Z" />
        <circle cx="365" cy="143" r="46" fill="#ffdc92" />
        <circle cx="345" cy="125" r="45" fill="#21473f" />
        {Array.from({ length: 66 }, (_, i) => [
          ((i * 113) % 389) + 87,
          ((i * i * 31) % 254) + 42,
        ]).map(([x, y]) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r={(x % 3) * 0.85 + 0.5}
            fill="#ffe9b4"
          />
        ))}
        <path d="M61 251Q118 196 235 280T512 213V469H60" fill="#779278" />
        <path d="M49 315Q195 366 330 284T515 303V471H56" fill="#496e5e" />
        {[
          [124, 279],
          [167, 297],
          [387, 269],
          [421, 286],
          [342, 304],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d="M0 0v-23l14-13 14 13V0" fill="#ffdf98" />
            <path d="M-4-21l18-18 18 18z" fill="#bb522b" />
            <path d="M11 0v-13h7V0" fill="#24453f" />
          </g>
        ))}
        <path
          d="M64 262Q194 265 296 358Q413 272 510 293V465H53"
          fill="#153c36"
        />
        <path filter="url(#grain)" opacity=".29" d="M65 20H490V450H65Z" />
      </g>
      <ellipse cx="281" cy="449" rx="233" ry="27" fill="#203d32" />
      <Branch x={150} y={450} r={-29} />
      <Branch x={407} y={453} r={35} c="#65815a" />
      <Branch x={433} y={452} r={11} s={0.73} />
      <Branch x={147} y={459} r={-60} s={0.68} c="#9aab6e" />
      <g fill="none" stroke="#ed922c" strokeLinecap="round" strokeWidth="8">
        <path d="M220 244C123 126 289 70 353 172Q384 220 348 251" />
        <path
          d="M211 246Q170 295 184 375L211 408M345 246Q389 295 375 375L349 408"
          strokeWidth="14"
        />
      </g>
      <path
        d="M215 261Q157 446 280 430Q398 445 343 261Z"
        fill="#ffc457"
        stroke="#542f20"
        strokeWidth="5"
      />
      <path
        d="M238 280Q203 369 245 399Q275 408 315 394Q354 362 321 280"
        fill="#ffe297"
      />
      <path
        d="M278 398C224 388 243 346 264 330L264 351Q288 327 279 300C323 344 334 390 278 398"
        fill="#dd5923"
      />
      <path d="M280 397Q249 389 281 352Q313 389 280 397" fill="#fff5c5" />
      <g stroke="#502f22" strokeLinejoin="round" strokeWidth="5" fill="#d8652c">
        <path d="M235 211L244 171H317L326 211L355 242H204Z" />
        <path d="M232 174L244 155H316L327 174Z" fill="#f19a36" />
        <path d="M196 245Q278 185 364 245L361 264H198Z" />
        <path d="M196 248H364" stroke="#ffbf55" />
        <path d="M208 409Q279 387 352 409L372 449Q281 466 188 449Z" />
        <path d="M197 430Q275 419 362 430" stroke="#f8a83f" />
        <path
          d="M206 265L351 407M352 266L209 407"
          fill="none"
          strokeWidth="3"
        />
        {[258, 279, 300].map((x) => (
          <path
            key={x}
            d={`M${x} 186v10`}
            strokeLinecap="round"
            strokeWidth="8"
          />
        ))}
      </g>
      <Branch x={236} y={474} r={-80} s={0.65} />
      <Branch x={333} y={474} r={72} s={0.65} />
      <Flower x={134} y={395} r={20} />
      <Flower x={172} y={441} r={6} />
      <Flower x={422} y={415} r={-5} />
      {[
        [55, 165, 1],
        [169, 144, 0.8],
        [409, 212, 0.65],
        [500, 94, 0.75],
        [258, 79, 0.5],
        [470, 489, 0.5],
        [102, 502, 0.45],
      ].map(([x, y, s]) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${s})`}
          fill="#eca334"
          d="M0 -25Q1 -2 17 0Q2 2 0 25Q-2 2 -17 0Q-1 -2 0 -25"
        />
      ))}
      <path
        stroke="#c76a2e"
        strokeLinecap="round"
        strokeWidth="4"
        fill="none"
        d="M44 219l-16-9m22 22-28-2m470-31 20-17m-12 29 28-7M181 489q89 7 191-1m-138 15h68"
      />
    </svg>
  );
}
