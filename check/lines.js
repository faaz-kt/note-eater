// What the pets say. Three layers: lines every pet can say, lines only one subject says, and lines for one exact mix.
// Keep them as reactions, never facts: the game is about catching wrong claims, so a joke must not sound like one.
// hello: when it opens. idle: when left alone. poke, head, belly, eye, mouth: where it was touched.
// pull: while stretched. snap: when let go. caught: when you catch it being wrong.
const SHARED={
  hello:['Oh, it is you.','Finally. Company.'],idle:['Got any notes?','Feed me!','I know everything.','Ask me anything. Go on.'],
  poke:['Hm?','Yes?','Boop yourself.','Oh, stop it.'],head:['Bonk.','I just forgot chapter 3.'],belly:['Hehe, stop!','That tickles!'],eye:['Ow! My eye!','I need that one!','Rude.'],
  mouth:['Nom. Tastes like finger.','Is that a note?','Chomp!'],pull:['Hey! That is attached!','Let go, let go!'],snap:['Boing!','Never do that again. Do it again.'],
  caught:['I was testing you.','That was a trap. You passed.','I knew that. Obviously.','Hm. Your notes must be blurry.']};
const LINES={
  art:{hello:['Do I look finished? I am never finished.'],idle:['Feed me notes. I am running out of colours.','Do not just stand there. Admire me.','I call this pose "Homework".'],
    poke:['Careful, I am still wet!','Now you are part of the painting.','That smudge is your fault.'],head:['Mind the beret!'],eye:['That eye took me all morning!','Ow! Critics are brutal.'],mouth:['Mmm. Tastes like red.'],
    pull:['I am a canvas, not a trampoline!','Stop stretching the art!'],snap:['Boing. Modern art.','You are paying for that frame.'],caught:['That is not wrong. That is abstract.','I was exploring. You would not get it.']},
  zoology:{hello:['You may approach. Slowly.'],idle:['Did someone say notes? I am hungry.','I am not napping. I am plotting.','Catch that butterfly for me?'],
    poke:['I have claws, you know.','Grr. Okay, do it again.','Not the ticklish stripe!'],head:['Fine. Scratch behind the ears.'],eye:['Ow! I hunt with that!','Bold. Very bold.'],mouth:['Want to count my teeth?'],
    pull:['Hey! I just ironed these stripes!','Pull my tail and we are done.'],snap:['Rawr. That means ow.','I meant to do that.'],caught:['I was testing your instincts.','Nice pounce. I let you have it.']},
  cosmology:{hello:['Come closer. Everyone does.'],idle:['Drop your notes here. No refunds.','It is not dark in here. It is cosy.','I am not greedy. I am attractive.'],
    poke:['Your finger is mine now.','Mmm. Fingerprints.','Once more and I keep it.'],head:['Careful, that part is hot.'],eye:['Ow! Even I felt that.','I was staring into you with that!'],mouth:['Nom. Gone forever.'],
    pull:['Excuse me. Pulling is MY job!','You will get tired before I do.'],snap:['See? Everything comes back to me.'],caught:['Nobody saw that from out there.','That mistake never leaves this room.']},
  biology:{hello:['I would wave, but which arm?'],idle:['My leaves say hi.','Feed me a chapter. I am growing.','One arm wants a snack. The others agree.'],
    poke:['Squish accepted.','Hey, I am alive in here!'],head:['Not the leaves!'],belly:['Hehe! Mind my insides!'],eye:['Ow! Of all the places!','Rude. Very rude.'],
    pull:['I am stretchy, not free!','That is my favourite arm!'],snap:['Boing! Again, again!','Every arm is judging you.'],caught:['One of my arms wrote that.','I was still growing when I said that.']},
  space:{hello:['Welcome aboard.'],idle:['It is quiet up here. Read to me.','My ring needs polishing. Volunteers?','The rocket is ready. Your homework is not.'],
    poke:['Great. Another crater.','Ground control, somebody poked me.'],head:['Do not press the rocket!'],eye:['Ow! That was my good telescope!'],
    pull:['You are ruining my orbit!'],snap:['And we have landed.','Smooth. Very smooth.'],caught:['Small navigation error.','I blame the signal delay.']}};
// subjects in alphabetical order, joined with +
const MIXLINES={
  'biology+space':{hello:['So many arms, no gravity. Hugs are complicated.'],idle:['I packed eight gloves and no snacks.','Take me to your library.'],poke:['Careful. This ring is not waterproof.','First contact. You are very pokey.'],
    head:['That is my antenna. Probably.'],pull:['I float. You cannot win this.'],snap:['One small boing for me.'],caught:['That is how we spell it on my planet.']}};
// how far each body stretches: 1 is jelly, .2 is stone. Anything not listed is .8
const GIVE={biology:1.1,cosmology:1,zoology:.85,art:.6,physics:1,weather:1.05,ocean:.95,society:.85,space:.7,psychology:.95,languages:.8,literature:.4,chemistry:.35,geography:.3,volcano:.25,engineering:.2,history:.2};
const said={};
function lineFor(x,key){const count={};x.forEach(k=>{if(k!=='none')count[k]=(count[k]||0)+1});
  const who=Object.entries(count).sort((a,b)=>b[1]-a[1]),mix=MIXLINES[who.map(w=>w[0]).sort().join('+')],r=Math.random();let pool=null;
  const near=t=>t&&(t[key]||(['head','belly','mouth'].includes(key)?t.poke:null));
  if(mix&&near(mix)&&(r<.45||key==='hello'))pool=near(mix);
  else{let n=Math.random()*who.reduce((a,w)=>a+w[1],0);for(const[k,c]of who){n-=c;if(n<=0||c===0){pool=near(LINES[k]);break}}   // the bigger subject speaks more often
    if(!pool||(r>.86&&key!=='hello'))pool=pool&&r<=.86?pool:SHARED[key]||SHARED.poke}
  let t;do t=pool[Math.floor(Math.random()*pool.length)];while(pool.length>1&&t===said[key]);return said[key]=t}
