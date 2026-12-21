// English versions of the ten original editorial articles. If the German copy
// changes in the database, show the original rather than a mismatched translation.
import { ARTICLES } from "./data";
const bodies = [
`Many people skip warming up when time is tight. Eight minutes are enough to help prepare your joints, muscles and circulation for training. Your first sets can feel easier and your technique can improve.

Step 1: Raise your pulse (3 minutes)

Start gently: march in place with knee lifts, do jumping jacks, skip lightly or shadowbox. You should feel warmer but still be able to talk calmly.

Step 2: Move your joints (3 minutes)

Move each large joint for around 30 seconds within a comfortable range:
• Shoulder circles forwards and backwards
• Cross and open your arms in front of your chest
• Standing hip circles
• Forward lunge with torso rotation
• Ankle circles
• Slow bodyweight squats

Move smoothly without momentum. A little stretch is fine, but not pain.

Step 3: Do the first exercise lightly (2 minutes)

Do your first training exercise with little or no weight, such as ten squats or ten wall push-ups. This lets you practise the movement before the harder work starts.

What can wait

Holding long stretches before training adds little. You can stretch afterwards or on another day.

If you have an injury or are unsure which movements suit you, discuss this with your coach or doctor before training.`,
`Protein helps you feel full and supports your muscles, especially if you train regularly. You do not need powder; ordinary foods can help you meet your needs.

The simple rule

Include a protein source with each main meal. It is easier than catching up in the evening and can keep you feeling fuller throughout the day.

Good sources from your fridge and cupboards

• Dairy: plain yoghurt, low-fat quark, cottage cheese, cheese
• Eggs
• Fish and meat, such as chicken
• Legumes: lentils, chickpeas, beans
• Tofu and tempeh
• Nuts and seeds as extras

Three examples for one day

Plain yoghurt with oats and berries for breakfast. A wholegrain wrap with hummus, vegetables and feta at lunch. Tofu or chicken with vegetables and rice in the evening.

How much is enough?

Protein needs depend on age, weight, training and health. Rather than counting everything, start with the simple rule above. If you have a specific goal, such as building muscle, we can discuss it in nutrition coaching.

If you have kidney disease or other health concerns, discuss your diet with your doctor.`,
`The straight punch is the first punch you learn in boxing. It is quick, maintains distance and forms the basis of many combinations. Practise it slowly in the air before working on the bag.

1. Start in your basic stance

Stand roughly shoulder-width apart with the foot on your stronger side one step back. Hands are at cheek height, elbows by your body and chin slightly lowered.

2. The fist goes first

Extend your front fist straight ahead. Just before the end, rotate it so the back of your hand faces upwards. Lift your shoulder slightly to protect your chin.

3. Return quickly

Bring your fist back along the same path. Keep your rear hand by your cheek throughout.

4. With the rear hand

The rear straight punch comes from your hips. Turn your rear heel slightly out and your hip forwards. Keep the front hand up.

Common mistakes

• The non-punching hand drops
• The elbow moves out before the punch
• The arm is abruptly snapped straight
• The head moves forwards

Practise three two-minute rounds in front of a mirror, resting for one minute between them. Staying relaxed matters more than speed. We will look at technique together during Wednesday live training.`,
`Self-defence and boxing can also work over video if you prepare a few things. Then you can focus on training while Andy can see what you are doing.

Space

You need roughly two by two metres of clear floor space. Move tables, chairs and anything you could trip over. Train barefoot or in clean indoor shoes, not socks on slippery floors.

Camera

Position your phone or laptop so your entire body, from head to toe, is visible. Two or three metres away is usually enough. Light should come from the front or side, not behind you.

Sound

Headphones make instructions easier to hear. Mute your microphone if it gets loud and unmute when you have a question.

Safety

• Practise punches and techniques only in the air or on a pad, never on another person without instruction
• Keep water and a towel within reach
• Pause and speak up if anything hurts

Before you start

Be ready five minutes early and test video and sound. The link is in your confirmed appointment in the app, under “Join now”.

Live training takes place each Wednesday: self-defence 13:30–14:30 and boxing 14:30–15:30.`,
`Over the years, strength and balance decline if we do not train them. The good news is that both can improve at 60, 70 or 80. Climbing stairs, carrying shopping and walking safely can then become easier.

Before you start

If you have cardiovascular symptoms, joint problems, dizziness or other health concerns, speak with your doctor first. Stop an exercise if you feel pain.

Three exercises to get started

Chair stand: Sit on a stable chair without wheels. Stand without using your arms and slowly sit down again. Two sets of five to ten repetitions.

Wall push-up: Stand an arm's length from a wall, place your hands at shoulder height and slowly bend your arms. Two sets of eight to twelve repetitions.

Supported single-leg balance: Stand beside the back of a chair or kitchen counter and hold on lightly. Raise one foot a few centimetres and hold up to 30 seconds. Then switch sides. If you can do this safely, hold on using just one finger.

How often?

Two to three times per week is enough to begin. Regularity matters more than quantity. Progress slowly: first add repetitions, then a little weight or less support.

In personal training, we adapt exercises to your health and everyday routine, at home, outdoors or via video.`,
`You do not need a plan with twenty exercises. Three movements cover much of your body: squat, push and pull.

Squat: Squats train your legs and glutes. Keep feet roughly shoulder-width apart, weight spread across your entire foot, and knees in the direction of your toes.

Push: Push-ups strengthen your chest, shoulders and arms. If the floor version is too difficult, place your hands on a table or bench.

Pull: Rows strengthen your back and balance out all the time spent sitting. Use a cable machine, band or dumbbell.

Start with two or three sets per exercise and a number of repetitions you can perform with good form. Good technique comes before more weight.`,
`Good nutrition need not be complicated. A simple rule of thumb helps with nearly every main meal.

Fill around half your plate with vegetables or salad. This adds volume, vitamins and fibre.

One quarter belongs to a protein source: eggs, fish, meat, quark, legumes or tofu. Protein helps you feel full and supports your muscles.

The final quarter is a side such as potatoes, rice, pasta or bread, often choosing wholegrain versions.

Add a little high-quality fat such as rapeseed oil or olive oil and water as your drink.

You do not need to ban anything. If most meals look like this, there is room for dessert or an occasional after-work beer, too.`,
`The best self-defence is preventing an encounter from escalating at all. You can practise three things immediately.

Awareness: Look around when you are out. Putting your phone away and noticing your surroundings helps you spot uncomfortable situations earlier and avoid them.

Distance: Keep your distance from people who give you a bad feeling. Distance gives you time to react. Crossing the road or going into a shop is not a sign of weakness.

Voice and posture: Stand upright, raise your open hands in front of your body and say firmly and clearly, “Stop, leave me alone.” A clear voice draws attention and sets boundaries.

We practise exactly this in training before looking at techniques. Your goal is always to get away safely.`,
`Before you practise your first punch, you need a stable stance. Everything in boxing starts with the basic stance.

Feet: Stand roughly shoulder-width apart and place the foot on your stronger side a step back. The rear heel is slightly raised and the knees are relaxed.

Hands: Both fists are at cheek height, elbows close to the body. Your chin is slightly lowered.

Weight: Distribute your weight evenly between both legs so you can move in any direction.

Movement: Take small steps and never cross your feet. The foot pointing in the direction of movement goes first.

Practise in front of a mirror for two or three minutes at a time. Once your stance is right, straight punches and guard will feel much easier.`,
`Most resolutions fail not because of a lack of willpower, but because they are too big. Going from zero to five workouts a week is rarely sustainable.

Start smaller than you think you need to. Two fixed appointments a week that you actually keep do more than a perfect plan that ends after three weeks.

Make it easy: lay out your workout clothes the night before and put training in your calendar like a doctor's appointment.

Count what you have achieved, not what you missed. A missed session is no reason to give up. The next one counts again.

And choose a goal that matters to you: climbing the stairs without stopping, playing with your children, a summer hike. That is worth sticking with.`
];
export function englishArticleBody(article) {
  const i = ARTICLES.findIndex(a => a.title === article.title && a.body === article.body);
  return i >= 0 ? bodies[i] : englishDailyArticleBody(article);
}

const dailyArticles = [
  {
    title: "Fit durch die Feiertage: Dein 15-Minuten-Training zu Hause",
    german: `Zwischen Weihnachten und Neujahr muss dein Training nicht perfekt sein. Entscheidend ist, dass du in Bewegung bleibst. Reserviere dir heute 15 Minuten, auch wenn du kein Fitnessstudio besuchst.

3 Minuten aufwärmen: Gehe locker auf der Stelle, kreise die Schultern und bewege die Arme. Steigere das Tempo langsam.

10 Minuten Ganzkörper: Stelle einen Timer auf 2 Runden. Pro Übung bewegst du dich 40 Sekunden und machst 20 Sekunden Pause: Kniebeugen zum stabilen Stuhl, Liegestütze an der Wand, abwechselnd mit einem Fuss nach hinten tippen, Beckenheben auf dem Rücken und Bird-Dog (im Vierfüsslerstand den gegenüberliegenden Arm und das Bein kontrolliert strecken). Passe die Bewegungen an dein Niveau an und nutze einen sicheren Untergrund.

2 Minuten ausklingen lassen: Gehe langsam, entspanne die Schultern und atme ruhig. Wenn du Schmerzen verspürst, beende die betreffende Übung.

Mein Tipp als Trainer: Plane eine kurze Einheit fest ein, statt auf den perfekten Moment zu warten. Auch ein gemeinsamer Spaziergang mit der Familie zählt als Bewegung. Du brauchst keine Geräte und musst nichts kompensieren.

Dein nächster Schritt: Öffne in der PA Performance App unter «Pläne» den Bereich «Zuhause». Dort findest du weitere Übungen und einen Trainingsplan ohne Geräte. Viel Spass beim Training! Andy – PA Performance`,
    english: `Between Christmas and New Year your training does not have to be perfect. What matters is staying active. Set aside 15 minutes today, even if you are not going to a gym.

3-minute warm-up: March gently in place, circle your shoulders and move your arms. Gradually increase the pace.

10-minute full-body workout: Set a timer for 2 rounds. For each exercise, move for 40 seconds and rest for 20 seconds: squats towards a stable chair, wall push-ups, alternating backward toe taps, glute bridges on your back and bird dogs (on all fours, extend the opposite arm and leg with control). Adapt movements to your level and use a safe surface.

2-minute cool-down: Walk slowly, relax your shoulders and breathe calmly. If any movement causes pain, stop that exercise.

My coaching tip: Schedule a short workout instead of waiting for the perfect moment. A walk with the family counts as movement too. You do not need equipment and you have nothing to make up for.

Your next step: Open the “At home” section under “Plans” in the PA Performance app for more exercises and a no-equipment training plan. Enjoy your training! Andy – PA Performance`
  },
  {
    title: "Trinken nicht vergessen, auch im Winter",
    german: `Im Sommer denkst du bei Hitze fast automatisch ans Trinken. Im Winter geht das schnell vergessen: Die Luft ist kalt, der Durst meldet sich leiser, und in geheizten Räumen ist die Luft trotzdem trocken. Dabei braucht dein Körper genug Flüssigkeit, gerade wenn du regelmässig trainierst. Ein paar einfache Gewohnheiten helfen dir dabei: Starte den Tag mit einem Glas Wasser, bevor du zum Kaffee greifst. So hast du schon etwas getrunken, bevor der Alltag losgeht. Stell dir eine Flasche oder einen Krug gut sichtbar auf den Tisch. Was du siehst, trinkst du eher. Nimm zu jedem Training eine eigene Trinkflasche mit, auch ins Box- oder Selbstverteidigungstraining. Kleine Schlucke in den Pausen sind angenehmer als eine grosse Menge am Schluss. Warme Getränke zählen auch: Ungesüsster Kräutertee oder heisses Wasser mit einer Scheibe Ingwer oder Zitrone wärmen von innen und machen das Trinken im Winter leichter. Ein einfacher Anhaltspunkt ist die Farbe deines Urins: Hellgelb ist meist ein Zeichen, dass du gut versorgt bist. Ist er eher dunkel, darfst du ruhig etwas mehr trinken. Wenn du wegen einer Erkrankung oder wegen Medikamenten auf deine Trinkmenge achten musst, halte dich an die Empfehlungen deiner Ärztin oder deines Arztes. Und wenn du Fragen hast, sprechen wir in der nächsten Stunde gern darüber.`,
    english: `When summer is hot, drinking water comes almost automatically. In winter it is easy to forget: the air is cold, thirst is less noticeable and heated rooms are still dry. Your body needs enough fluid, especially if you train regularly.

A few simple habits help:

Start the day with a glass of water before your coffee. That way you have had something to drink before the day's activities start.

Place a bottle or jug somewhere visible on your table. You are more likely to drink what you see.

Bring your own water bottle to every workout, including boxing and self-defence training. Small sips during breaks are more comfortable than drinking a large amount at the end.

Warm drinks count too: unsweetened herbal tea or hot water with a slice of ginger or lemon can warm you from the inside and make drinking easier in winter.

One simple guide is urine colour: pale yellow is usually a sign of good hydration. If it is darker, consider drinking a little more.

If a medical condition or medication means you need to monitor your fluid intake, follow your doctor's advice. And if you have questions, we can discuss them in our next session.`
  }
];
const normalize = text => text.trim().replace(/\s+/g, " ");
export function englishDailyArticleBody(article) {
  const match = dailyArticles.find(a => a.title === article.title && normalize(a.german) === normalize(article.body));
  return match?.english || null;
}
