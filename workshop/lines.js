// What the pets say. Three layers: lines every pet can say, lines only one subject says, and lines for one exact mix.
// Keep them as reactions, never facts: the game is about catching wrong claims, so a joke must not sound like one.
// hello: when it opens. idle: when left alone. poke, head, belly, eye, mouth: where it was touched.
// pull: while stretched. snap: when let go. caught: when you catch it being wrong.
// Style: one or two short sentences, 48 characters at most so they fit the bubble on a phone, and no shortened words (do not, I am).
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
    pull:['You are ruining my orbit!'],snap:['And we have landed.','Smooth. Very smooth.'],caught:['Small navigation error.','I blame the signal delay.']},
  ocean:{hello:['I waved. It is polite to wave back.'],idle:['I am deep. Ask anyone.','Throw me a note. I will dive for it.','Ignore the fish. It follows me everywhere.'],
    poke:['Splash! Now you are wet too.','Glub. I mean, excuse me?','Who is making ripples?'],head:['You just ruined a perfect wave.'],belly:['Hehe! You woke up the whole reef!'],eye:['Ow! Now I am properly salty.','That is not a bubble. Do not pop it.'],mouth:['Nom. Is that bait?'],
    pull:['Call that a pull? I have met the tide.','Easy! You will spill me!'],snap:['Splash! Ten out of ten.','Sploosh. You are mopping that up.'],caught:['It sounded right under water.','That one slipped through the net.']},
  volcano:{hello:['Mind the floor. Some of it is lava.'],idle:['I am calm. I am very, very calm.','That rumble? My stomach. Notes, please.','Anybody got marshmallows?'],
    poke:['Do that again and I erupt.','Hot, hot, hot! You were warned.','Hmph. Now I am simmering.'],head:['Not the top! Never the top!'],belly:['Hehe! Stop, I will bubble over!'],eye:['Ow! Now I am fuming!','That one was still cooling!'],mouth:['Mmm. Well done, just how I like it.'],
    pull:['You cannot move mountains. Oh. You can.','That part is hot. Your problem, not mine.'],snap:['Boing! Did the ground shake too?','Rumble. That was a happy one.'],caught:['I said that in the heat of the moment.','I was only letting off steam.']},
  weather:{hello:['Did you bring an umbrella? Pity.'],idle:['My forecast for today: more notes.','I am in a sunny mood. Do not ruin it.','Feed me, or I start to drizzle.'],
    poke:['Poke a cloud, get a shower.','I am not crying. I am raining.','Soft, am I not? Yes, I know.'],head:['Mind the little ones up there!'],belly:['Stop it! You are shaking the rain out!'],eye:['Ow! That was the eye of the storm!','Rude. I feel thunder coming.'],mouth:['You taste like sunscreen.'],
    pull:['Hey! You are stretching my silver lining!','Let go, or it pours!'],snap:['And the sky is clear again.','Fluffy again. You may admire me.'],caught:['My forecast was slightly off.','It was foggy when I said that.']},
  geography:{hello:['You found me! Without a map, too.'],idle:['Somebody spin me. I am bored.','X marks the spot where notes go.','I have been everywhere. It was fine.'],
    poke:['You are here. So is your finger.','Hey, that was my favourite island!','Well, now I need a new map.'],head:['Hey, that took ages to climb!'],eye:['Ow! That is not a landmark!','That was not part of the tour!'],mouth:['Mmm. Tastes like somewhere warm.'],
    pull:['Whoa! You are moving the coastline!','Unfold me and you fold me back up!'],snap:['Back on the map!','Round trip. Very short.'],caught:['I was holding the map upside down.','Wrong turn. The view was nice.']},
  physics:{hello:['Stand back. I am full of energy today.'],idle:['I am all potential. Feed me and see.','Will somebody catch that apple?','Notes, please. My spark is fading.'],
    poke:['Zap! Did you feel that?','Bzzt. Your hair looks great now.','Poke me again. I poke back.'],head:['That magnet is not a toy. Fine, it is.'],eye:['Ow! I saw sparks!','I was observing with that!'],mouth:['You taste a bit shocked.'],
    pull:['Pull harder. I like the tension.','Hey! You are bending my lightning!'],snap:['Nothing lost but my dignity.','And I am back, with extra bounce.'],caught:['I was right in another universe.','Let us call it a rounding error.']},
  chemistry:{hello:['Finally. I was bubbling with boredom.'],idle:['Add notes. Stir gently.','Something is brewing. Maybe an idea.','Hear that fizz? That is ambition.'],
    poke:['Do not shake me. I mean it.','Fizz! Now you have started something.','Did you wash that finger?'],head:['Leave the cork alone. Trust me.'],belly:['Hehe! Now I am all fizzy!'],eye:['Ow! I should have worn goggles!','That was not in the instructions!'],mouth:['Never taste things in a lab. Nom.'],
    pull:['Stop! I am unstable enough already!','Mind the glassware!'],snap:['Boing! What a reaction.','I did not explode. You are welcome.'],caught:['The experiment failed. You passed.','I must have mixed something up.']},
  engineering:{hello:['Welcome. Hard hats on, please.'],idle:['I have a plan. It has arrows and everything.','Who left the crane running?','Bring notes. I am building something.'],
    poke:['You need a permit to poke me.','Stop that. I was perfectly level.','Clunk. That should not go clunk.'],head:['Ha! Hard hat. Try again.'],belly:['The people inside felt that!'],eye:['Ow! Who designed that finger?','I just cleaned that window!'],mouth:['Crunch. Needs more bolts.'],
    pull:['I was not built for this!','That part is holding up the rest!'],snap:['Clank. Built to last.','Stress test passed. Barely.'],caught:['That was only the prototype.','Well, it worked on paper.']},
  psychology:{hello:['I knew you would come. I had a feeling.'],idle:['My mind is open. Drop a note in.','I have two moods. Both want notes.','I am thinking about you thinking about me.'],
    poke:['And how did that make YOU feel?','Interesting. Do you poke everyone?','One of my moods liked that.'],head:['Gently! I just tidied up in there.'],belly:['Be honest. What does that spot look like?'],eye:['Ow! Now both my moods are upset.','I will be thinking about that.'],mouth:['That tasted like a bad decision.'],
    pull:['You are stretching my imagination!','I think we need some space.'],snap:['Well. That changed my mind.','I feel much lighter now.'],caught:['Part of me knew that was wrong.','I remember it differently.']},
  society:{hello:['Everybody, look! A visitor!'],idle:['We are all hungry. Bring enough notes.','We had a meeting. You were the topic.','One of us is snoring. We will not say who.'],
    poke:['Poke one of us, poke all of us.','We have witnesses, you know.','One at a time! There is a queue!'],head:['Careful! People live up there!'],belly:['Stop! Now we are all giggling!'],eye:['Ow! The whole street saw that!','You will get a letter about this.'],mouth:['Nom. We will share that.'],
    pull:['Hey! We are holding hands here!','You cannot pull just one of us!'],snap:['Group hug! Ow. Group hug.','Is everyone still here? Again!'],caught:['Somebody at the back said it. Not me.','We voted on that answer. It was close.']},
  history:{hello:['At last. I have been waiting for ages.'],idle:['I do not look a day over ancient.','Turn the hourglass. I need a longer break.','Tell me a story. I have time.'],
    poke:['Watch it, I am an antique!','Do not lean on me. Bits fall off.','You will go down in history for that.'],head:['Respect the helmet!'],belly:['Hehe! Mind the stairs!'],eye:['This means war! A small one.','Ow! That eye has seen centuries!'],mouth:['Mmm. Nicely aged.'],
    pull:['Stop! I am crumbling!','I survived everything except you!'],snap:['Still standing. As usual.','Boing. One for the history books.'],caught:['I was there. I just was not listening.','My memory has a few cracks.']},
  languages:{hello:['Hello. I have more ways to say that.'],idle:['I am lost for words. Bring notes.','Say something. I will repeat it better.','I love a good chat. Mostly my side of it.'],
    poke:['Use your words, not your finger.','Excuse me, I was mid-sentence.','Was that a question or a comma?'],head:['Great. Now the sign points at you.'],eye:['Ow! There is no polite word for that.','That is an eye, not a full stop.'],mouth:['Do not put words in my mouth.'],
    pull:['You are dragging out my sentence!','Stretch me and I become a loooong word.'],snap:['Boing. No translation needed.','Full stop. Thank you.'],caught:['It got lost in translation.','That was a typo. A spoken one.']},
  literature:{hello:['Ah, a reader. Clean hands, please.'],idle:['Read me something. Do the voices.','Judge me by my cover. It is gorgeous.','Shh. I am at the good part.'],
    poke:['Did you just fold my corner?','Mind the cover! I am a first edition.','Ahem. This is a quiet area.'],head:['That quill is sharper than you think.'],eye:['Ow! What a plot twist!','I was on the last page!'],mouth:['Nom. Tastes like chapter one.'],
    pull:['Easy! You will crack my spine!','No tearing out pages!'],snap:['The end. No, wait. Boing.','And we all bounced happily ever after.'],caught:['That was fiction. Obviously.','Never trust a narrator this pretty.']}};
// subjects in alphabetical order, joined with +
const MIXLINES={
  'biology+space':{hello:['So many arms, no gravity. Hugs are complicated.'],idle:['I packed eight gloves and no snacks.','Take me to your library.'],poke:['Careful. This ring is not waterproof.','First contact. You are very pokey.'],
    head:['That is my antenna. Probably.'],pull:['I float. You cannot win this.'],snap:['One small boing for me.'],caught:['That is how we spell it on my planet.']},
  'physics+space':{hello:['Three, two, one. Oh, it is only you.'],idle:['A rocket and a spark. What could go wrong?','My apple is in orbit. Lunch is delayed.'],poke:['Zap. Greetings from up here.','Mission log: poked again.'],
    head:['Not yet! The countdown is not done!'],pull:['Pull all you like. I have a rocket.'],snap:['Back in orbit, sparks and all.'],caught:['I did the sums in zero gravity.']},
  'biology+chemistry':{hello:['Something in here is alive. It is me.'],idle:['Feed me. I chew and I fizz.','My bubbles have feelings now.'],poke:['Squish, then fizz. Perfect.','You upset the mixture. It is pouting.'],
    head:['Hands off. That part is still growing.'],pull:['Stop! I am a very delicate recipe!'],snap:['Phew. All my bits are still mixed.'],caught:['One of my ingredients was asleep.']},
  'biology+psychology':{hello:['My brain grew a leaf. I am so proud.'],idle:['I can feel an idea sprouting.','Feed my mind. It has a stomach now.'],poke:['I felt that. Then I thought about it.','Squishy on purpose, thank you.'],
    head:['Mind my mind!'],pull:['Now you are getting on my nerves!'],snap:['Boing! My thoughts are still wobbling.'],caught:['My brain was busy growing.']},
  'biology+ocean':{hello:['You look dry. Let me fix that.'],idle:['Something inside me is swimming. It is fine.','I grew a fin for this. Bring notes.'],poke:['Squish and splash. Lovely.','Careful. It is busy in here.'],
    head:['No surfing up there!'],pull:['I am slippery. Good luck.'],snap:['Splosh! The little ones loved that.'],caught:['I said that while holding my breath.']},
  'biology+weather+zoology':{hello:['Grr. I mean, lovely weather today.'],idle:['Something is growing on me. Is it you?','I need sun, rain and a very long nap.'],poke:['I bite, I bloom and I thunder.','You poked the whole neighbourhood.'],
    head:['Please do not feed the hairstyle.'],pull:['Pull one bit and the rest growls!'],snap:['Rawr. And now a light breeze.'],caught:['The wind blew my notes around.']},
  'geography+ocean+weather':{hello:['Welcome to me. Pack for everything.'],idle:['It is raining on my left side again.','One of my oceans wants a snack.'],poke:['Hey! Somebody lives there!','That poke made waves somewhere.'],
    head:['Careful, it gets windy up there.'],pull:['You are tipping the sea out!'],snap:['Everybody hold on to something!'],caught:['My compass was having a bad day.']},
  'space+volcano':{hello:['You landed on the warm side. Clever.'],idle:['My ring is getting toasty.','If I erupt, do I count as a rocket?'],poke:['Warning. Grumpy planet.','Do that again and you get a hot crater.'],
    head:['That is the launch end. Step back.'],pull:['Hey! I am a whole world, you know!'],snap:['Boing. The moon felt that one.'],caught:['The smoke was blocking my telescope.']},
  'cosmology+physics':{hello:['You were going to come closer anyway.'],idle:['I had a second apple. Do not ask.','Magnet on top, hunger below. Perfect.'],poke:['I bend rules. And fingers.','Zap! That one was a warning.'],
    head:['The magnet is just for showing off.'],pull:['You against me AND a magnet? Adorable.'],snap:['That took no time at all.'],caught:['The right answer fell in. Sorry.']},
  'art+history':{hello:['Old, cracked and still gorgeous.'],idle:['Please do not touch. Fine, a little.','I need fresh paint and a long story.'],poke:['That smudge is worth a fortune now.','Careful! I was only just restored!'],
    head:['Easy. This hat is on loan.'],pull:['Museum rules! No pulling!'],snap:['Priceless. Slightly wobbly.'],caught:['The label fell off. I guessed.']},
  'languages+literature':{hello:['Open me anywhere. I talk back.'],idle:['I am a page-turner in any language.','Read me out loud. Louder. Beautiful.'],poke:['Footnote: do not poke the book.','I have a word for you. Several, even.'],
    head:['I am writing that down.'],pull:['You are pulling me out of the story!'],snap:['Boing. Chapter two.'],caught:['It was better in the original.']},
  'engineering+physics':{hello:['Stand clear. I have moving parts.'],idle:['Tick, clunk, whirr. That is me thinking.','I was built for this. Whatever this is.'],poke:['You pressed something. Now we wait.','Bzzt. That wire is mine.'],
    head:['Clonk. Me one, finger zero.'],pull:['Easy! It is all springs in here!'],snap:['Clack. Exactly as designed.'],caught:['A gear slipped. It happens.']}};
// how far each body stretches: 1 is jelly, .2 is stone. Anything not listed is .8
const GIVE={biology:1.1,cosmology:1,zoology:.85,art:.6,physics:1,weather:1.05,ocean:.95,society:.85,space:.7,psychology:.95,languages:.8,literature:.4,chemistry:.35,geography:.3,volcano:.25,engineering:.2,history:.2};
const said={};
function lineFor(x,key){const count={};x.forEach(k=>{if(k!=='none')count[k]=(count[k]||0)+1});
  const who=Object.entries(count).sort((a,b)=>b[1]-a[1]),mix=MIXLINES[who.map(w=>w[0]).sort().join('+')],r=Math.random();let pool=null;
  const near=t=>t&&(t[key]||(['head','belly','mouth'].includes(key)?t.poke:null));
  if(mix&&near(mix)&&(r<.45||key==='hello'))pool=near(mix);
  else{const by=key==='head'&&LINES[x[3]]?[[x[3],1]]:who;   // a touch on the head is answered by the subject that gave the top, so nobody talks about a hat that is not there
    let n=Math.random()*by.reduce((a,w)=>a+w[1],0);for(const[k,c]of by){n-=c;if(n<=0||c===0){pool=near(LINES[k]);break}}   // the bigger subject speaks more often
    if(!pool||(r>.86&&key!=='hello'))pool=pool&&r<=.86?pool:SHARED[key]||SHARED.poke}
  let t;do t=pool[Math.floor(Math.random()*pool.length)];while(pool.length>1&&t===said[key]);return said[key]=t}
