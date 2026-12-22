<template>
  <h1 class="wordmark" aria-label="Ethan's Note">
    <svg viewBox="0 0 634 68" aria-hidden="true">
      <defs>
        <path id="letter-e" d="M0 0H52L42 13H16V25H44V38H16V51H51L41 64H0Z"/>
        <path id="letter-t" d="M0 0H54V14H35V64H19V14H0Z"/>
        <path id="letter-n" d="M0 0H16L40 36V0H56V64H40L16 28V64H0Z"/>
        <g id="nameplate" fill-rule="evenodd" transform="translate(13 2) skewX(-11)">
          <g fill="#f5f8ff">
            <use href="#letter-e"/>
            <use href="#letter-t" x="55"/>
            <path transform="translate(114)" d="M0 0H16V25H38V0H54V64H38V39H16V64H0Z"/>
            <path transform="translate(170)" d="M0 64L20 0H43L63 64H46L43 52H20L17 64ZM24 39H39L31.5 12Z"/>
            <use href="#letter-n" x="236"/>
            <path transform="translate(298)" d="M0 0H13V12L5 21H0Z"/>
            <path transform="translate(315)" d="M10 0H53L43 13H16V23L45 28L53 36V54L43 64H0V51H37V40L8 35L0 27V10Z"/>
          </g>
          <g fill="var(--neon-yellow)">
            <use href="#letter-n" x="391"/>
            <path transform="translate(454)" d="M11 0H44L55 11V53L44 64H11L0 53V11ZM19 14L16 17V47L19 50H36L39 47V17L36 14Z"/>
            <use href="#letter-t" x="514"/>
            <use href="#letter-e" x="573"/>
          </g>
        </g>
      </defs>
      <use href="#nameplate" />
      <use href="#nameplate" class="interference" />
    </svg>
  </h1>
</template>

<style scoped>
.wordmark {
  width: min(46vw, 624px);
  margin: 20px 0 18px -3px;
  filter: drop-shadow(-1px 1px 0 #0de6fa88) drop-shadow(2px 2px 0 #ff258e88);
}
svg { display: block; width: 100%; overflow: visible; }
.interference { opacity: 0; animation: signal 8s 1s infinite steps(1); }
.wordmark:hover .interference { animation: signal .9s steps(1) 1; }
@keyframes signal {
  0% { opacity: 1; clip-path: inset(26% 0 66%); transform: translateX(6px); filter: hue-rotate(120deg); }
  1% { clip-path: inset(70% 0 22%); transform: translateX(-5px); }
  2% { clip-path: inset(55% 0 41%); transform: translateX(10px); }
  3%, 100% { opacity: 0; }
}
@media (max-width: 767px) {
  .wordmark { width: min(85vw, 430px); margin: 14px 0; }
}
</style>
