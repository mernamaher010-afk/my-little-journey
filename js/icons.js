(() => {
const heart=(x,y,c='#E7A8B8')=>`<path transform="translate(${x} ${y})" fill="${c}" d="M0 4C-8-4 -1-10 0-3C1-10 8-4 0 4Z"/>`;
const star=(x,y)=>`<path transform="translate(${x} ${y})" fill="#E8BD76" d="M0-7L2-2 7 0 2 2 0 7-2 2-7 0-2-2Z"/>`;
const flower=(x,y)=>`<g transform="translate(${x} ${y})" fill="#C8B6DC"><circle cy="-4" r="3.5"/><circle cx="4" r="3.5"/><circle cy="4" r="3.5"/><circle cx="-4" r="3.5"/><circle r="2.5" fill="#E8BD76"/></g>`;

const art={
home:`<path fill="#FFF1DD" d="M26 54h68v46H26z"/><path fill="#842E4C" d="M16 58L60 20l44 38z"/><path fill="#E7A8B8" d="M50 100V80q10-16 20 0v20z"/><path fill="#C8B6DC" d="M32 68h14v14H32zM74 68h14v14H74z"/>${heart(60,45)}${flower(28,100)}${flower(94,100)}`,

journey:`<path fill="#4a2a22" d="M40 44q-2-30 22-28t18 34q-8 10-10-2z"/><circle cx="60" cy="40" r="15" fill="#f6cdb0"/><path fill="#4a2a22" d="M45 36q14-2 22-12 3 9 9 12-4-20-18-17t-13 17z"/><circle cx="54" cy="43" r="1.5"/><circle cx="66" cy="43" r="1.5"/><path fill="none" d="M55 49q5 4 10 0"/><path fill="#E7A8B8" d="M50 56h20l10 30H40z"/><path fill="none" d="M50 62L36 74M70 62l14 8M52 86l-6 18M68 86l8 16"/><path fill="#AEB68B" d="M10 110l8-20 5 14 7-18 6 24zM82 110l8-18 5 12 8-16 6 22z"/>${flower(100,80)}`,

calendar:`<rect x="20" y="28" width="80" height="76" rx="10" fill="#FFF1DD"/><path fill="#E7A8B8" d="M20 38q0-10 10-10h60q10 0 10 10v12H20z"/><path fill="none" d="M38 18v20M60 18v20M82 18v20"/><g fill="#C8B6DC"><circle cx="36" cy="64" r="5"/><circle cx="52" cy="64" r="5"/><circle cx="68" cy="64" r="5"/><circle cx="84" cy="64" r="5"/><circle cx="36" cy="82" r="5" fill="#AEB68B"/><circle cx="52" cy="82" r="5"/></g>${heart(76,88,'#842E4C')}`,

food:`<path fill="#FFF1DD" d="M10 30q24-10 46 4 22-14 46-4v58q-24-8-46 6-22-14-46-6z"/><path fill="none" d="M56 34v60M20 44h24M20 54h22M68 44h24"/><circle cx="76" cy="90" r="22" fill="#E7A8B8"/><circle cx="76" cy="90" r="13" fill="#FFF1DD"/><circle cx="76" cy="89" r="7" fill="#842E4C"/><path fill="none" d="M104 70v36M99 70v10q5 6 10 0V70"/><path fill="#C8B6DC" d="M16 86h20l-3 24H19z"/>${star(98,22)}`,

tape:`<circle cx="56" cy="58" r="36" fill="#E7A8B8"/><circle cx="56" cy="58" r="14" fill="#842E4C"/><circle cx="56" cy="58" r="25" fill="none" stroke-dasharray="3 6"/><path fill="#FFF1DD" d="M56 82h54v20H56q-12-10 0-20z"/><path fill="none" d="M64 82v9M74 82v6M84 82v9M94 82v6M104 82v9"/>${heart(56,59)}${star(100,28)}`,

gift:`<rect x="24" y="56" width="72" height="50" rx="6" fill="#C8B6DC"/><rect x="18" y="44" width="84" height="18" rx="6" fill="#E7A8B8"/><path fill="#E8BD76" d="M53 44h14v62H53z"/><path fill="#E8BD76" d="M60 44C20 34 34 6 60 44 86 6 100 34 60 44z"/><circle cx="60" cy="43" r="7" fill="#842E4C"/>${star(20,26)}${star(102,30)}${heart(36,82,'#FFF1DD')}`,

key:`<g transform="rotate(-25 60 60)"><path fill="#E8BD76" d="M58 52h50v16h-8v14H88V68h-6v10H70V68H58z"/><circle cx="38" cy="60" r="28" fill="#E8BD76"/><circle cx="38" cy="60" r="15" fill="#842E4C"/>${heart(38,61)}</g>${star(96,28)}${star(30,102)}${flower(92,100)}`,

chart:`<rect x="14" y="18" width="92" height="86" rx="10" fill="#FFF1DD"/><path fill="none" d="M28 30v62h66"/><path fill="#AEB68B" d="M36 92V74h10v18zM54 92V64h10v28zM72 92V52h10v40z"/><path fill="none" d="M32 66l18-16 14 8 26-24"/>${heart(50,50,'#842E4C')}${heart(90,34,'#842E4C')}${star(104,18)}${star(18,108)}`
};

document.querySelectorAll('[data-icon]').forEach(el=>{
  el.innerHTML=`<svg viewBox="0 0 120 120" aria-hidden="true" stroke="#59162D" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${art[el.dataset.icon]||''}</svg>`;
});
})();
