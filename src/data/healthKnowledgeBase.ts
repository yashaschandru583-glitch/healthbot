import type { HealthCategoryId } from "./healthContent";

export interface HealthQAEntry {
  id: string;
  category: Exclude<HealthCategoryId, "All">;
  question: string;
  keywords: string[];
  answer: string;
}

export interface ChatMatchResult {
  reply: string;
  emergencyDetected: boolean;
  matchedQuestion?: string;
  suggestedFollowUps?: string[];
}

const EMERGENCY_KEYWORDS = [
  "chest pain",
  "chest pressure",
  "heart attack",
  "can't breathe",
  "cannot breathe",
  "difficulty breathing",
  "shortness of breath",
  "trouble breathing",
  "stroke",
  "slurred speech",
  "face drooping",
  "unconscious",
  "passed out",
  "severe bleeding",
  "heavy bleeding",
  "anaphylaxis",
  "throat swelling",
  "suicide",
  "kill myself",
  "self-harm",
  "overdose",
  "poisoning",
  "seizure",
];

const GREETING_PATTERNS = [
  "hi",
  "hello",
  "hey",
  "good morning",
  "good afternoon",
  "good evening",
  "who are you",
  "what can you do",
  "help me",
  "thanks",
  "thank you",
];

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "was",
  "were",
  "am",
  "be",
  "to",
  "of",
  "in",
  "on",
  "at",
  "for",
  "with",
  "and",
  "or",
  "but",
  "what",
  "how",
  "why",
  "when",
  "where",
  "which",
  "who",
  "can",
  "could",
  "should",
  "would",
  "do",
  "does",
  "did",
  "i",
  "my",
  "me",
  "you",
  "your",
  "it",
  "this",
  "that",
  "about",
  "some",
  "any",
  "more",
  "tell",
  "explain",
  "give",
]);

export const HEALTH_KNOWLEDGE_BASE: HealthQAEntry[] = [
  // ================= NUTRITION (10) =================
  {
    id: "nut-balanced-meal",
    category: "Nutrition",
    question: "What does a balanced everyday meal look like?",
    keywords: ["balanced meal", "balanced plate", "healthy meal", "everyday meal", "portion", "plate"],
    answer:
      "### Building a Balanced Everyday Meal\nA practical way to structure most meals is the balanced plate approach:\n- **Half your plate (50%)**: Colorful non-starch vegetables and fruits for fiber, vitamins, and antioxidants.\n- **Quarter of your plate (25%)**: Lean or plant-based protein such as beans, lentils, fish, eggs, tofu, or poultry to support muscle repair and fullness.\n- **Quarter of your plate (25%)**: Whole grains or complex carbohydrates like brown rice, oats, quinoa, or whole-wheat bread for steady energy.\n- **Healthy fats & hydration**: Add a small portion of olive oil, nuts, seeds, or avocado, and pair with water.\n\n*For personalized dietary plans or medical nutrition therapy, consult a registered dietitian or doctor.*",
  },
  {
    id: "nut-high-fiber-breakfast",
    category: "Nutrition",
    question: "What are simple high-fiber breakfast ideas?",
    keywords: ["fiber", "high-fiber", "breakfast", "oats", "oatmeal", "morning food", "digestion breakfast"],
    answer:
      "### Simple High-Fiber Breakfast Ideas\nStarting the day with fiber supports digestion and steady blood sugar:\n- **Oatmeal bowl**: Rolled oats cooked with milk or soy milk, topped with berries, chia seeds, and chopped nuts.\n- **Whole-grain toast**: Whole-wheat toast with mashed avocado, tomatoes, and a boiled egg.\n- **Yogurt parfait**: Plain Greek yogurt layered with sliced apple or pear, flaxseeds, and low-sugar granola.\n- **Veggie scramble**: Eggs or tofu scrambled with spinach, bell peppers, and a side of whole-grain toast.\n\n*Pair high-fiber meals with a glass of water to help fiber move smoothly through your digestive tract.*",
  },
  {
    id: "nut-balanced-diet",
    category: "Nutrition",
    question: "What are 3 easy ways to build a more balanced daily diet?",
    keywords: ["balanced diet", "daily diet", "healthy eating", "eating habits", "improve diet", "nutrition tips"],
    answer:
      "### 3 Easy Ways to Improve Daily Nutrition\n- **Add before you subtract**: Focus on adding one extra serving of vegetables or fruit to meals you already enjoy.\n- **Pair carbs with protein and fiber**: Combining fruit with nuts, or rice with beans and vegetables, prevents rapid energy spikes and crashes.\n- **Upgrade everyday drinks**: Swap sugary sodas or sweetened drinks for water, sparkling water with citrus, or unsweetened tea most days.\n\n*Small, consistent habits work better than strict short-term diets. Speak with a healthcare provider for individual medical guidance.*",
  },
  {
    id: "nut-protein",
    category: "Nutrition",
    question: "How much protein do I need and what are good food sources?",
    keywords: ["protein", "protein sources", "muscle food", "beans", "lentils", "vegetarian protein"],
    answer:
      "### Protein Basics & Everyday Sources\nProtein supports tissue repair, immune function, and fullness after meals:\n- **General intake**: Many healthy adults aim for roughly 0.8 grams of protein per kilogram of body weight daily (active individuals may need slightly more).\n- **Animal sources**: Eggs, Greek yogurt, fish, chicken breast, and cottage cheese.\n- **Plant-based sources**: Lentils, chickpeas, black beans, tofu, tempeh, edamame, nuts, and quinoa.\n- **Tip**: Spreading protein evenly across breakfast, lunch, and dinner helps sustain energy.\n\n*People with kidney or liver conditions should ask their doctor about safe protein targets.*",
  },
  {
    id: "nut-reduce-sugar",
    category: "Nutrition",
    question: "How can I reduce added sugar in my daily diet?",
    keywords: ["sugar", "added sugar", "sweet", "cravings", "soda", "cut sugar", "glucose"],
    answer:
      "### Practical Ways to Lower Added Sugar\nCutting back gradually helps your taste buds adjust naturally:\n- **Check beverage labels**: Sweetened coffees, energy drinks, and sodas are top sources of hidden added sugars—try unsweetened or lightly flavored options.\n- **Choose whole fruit**: Whole fruits contain natural sweetness along with fiber that slows sugar absorption.\n- **Eat balanced meals**: Skipping meals or eating low-protein lunches often triggers late-afternoon sugar cravings.\n- **Flavor with spices**: Cinnamon, vanilla extract, or cocoa powder add sweetness without added sugar.",
  },
  {
    id: "nut-healthy-snacks",
    category: "Nutrition",
    question: "What are healthy snack options between meals or while studying?",
    keywords: ["snack", "snacks", "study snack", "hungry between meals", "healthy snacking"],
    answer:
      "### Smart Everyday Snack Ideas\nThe best snacks combine fiber, healthy fats, or protein to keep you satisfied:\n- Apple slices or banana with peanut or almond butter\n- A handful of unsalted almonds, walnuts, or roasted chickpeas\n- Carrot and cucumber sticks with hummus\n- Plain yogurt with berries and pumpkin seeds\n- Whole-grain crackers with a slice of cheese or avocado\n\n*Keeping pre-portioned snacks nearby makes it easier to avoid ultra-processed impulse snacks.*",
  },
  {
    id: "nut-healthy-fats",
    category: "Nutrition",
    question: "What are healthy fats and omega-3 food sources?",
    keywords: ["healthy fats", "omega-3", "omega 3", "olive oil", "avocado", "nuts", "cholesterol"],
    answer:
      "### Healthy Fats & Omega-3 Sources\nUnsaturated fats support brain health, hormone production, and nutrient absorption:\n- **Monounsaturated fats**: Extra-virgin olive oil, avocados, almonds, cashews, and peanuts.\n- **Omega-3 fatty acids**: Fatty fish (salmon, sardines, mackerel), walnuts, chia seeds, and ground flaxseeds.\n- **Moderation tip**: Replace butter or deep-fried fats with olive oil or nuts when possible.\n\n*If you take blood-thinning medication or manage high cholesterol, consult a physician before using supplements.*",
  },
  {
    id: "nut-gut-health",
    category: "Nutrition",
    question: "How can I support healthy digestion and gut health?",
    keywords: ["gut health", "digestion", "probiotics", "prebiotics", "fermented", "yogurt", "fiber gut"],
    answer:
      "### Supporting Healthy Digestion\nYour gut microbiome thrives on variety and consistent routines:\n- **Eat diverse plant foods**: Aim for different fruits, vegetables, legumes, nuts, and whole grains each week.\n- **Include fermented foods**: Yogurt with live cultures, kefir, kimchi, or sauerkraut provide beneficial bacteria.\n- **Stay hydrated**: Water works alongside dietary fiber to keep bowel movements regular.\n- **Chew thoroughly & manage stress**: Eating calmly helps your digestive system function smoothly.",
  },
  {
    id: "nut-iron",
    category: "Nutrition",
    question: "What foods are good sources of iron for steady energy?",
    keywords: ["iron", "anemia", "iron rich", "spinach", "red blood cells", "low iron"],
    answer:
      "### Iron-Rich Foods & Absorption Tips\nIron helps carry oxygen throughout your body, supporting energy and focus:\n- **Heme iron (animal sources)**: Lean red meat, poultry, and seafood.\n- **Non-heme iron (plant sources)**: Lentils, beans, spinach, fortified cereals, pumpkin seeds, and tofu.\n- **Boost absorption**: Pair plant-based iron with Vitamin C foods like oranges, bell peppers, or tomatoes.\n\n*Never take high-dose iron supplements without a blood test and guidance from a healthcare professional.*",
  },
  {
    id: "nut-calcium-vitd",
    category: "Nutrition",
    question: "How do calcium and vitamin D support bone health?",
    keywords: ["calcium", "vitamin d", "bones", "bone health", "milk", "sunlight vitamin"],
    answer:
      "### Calcium & Vitamin D for Strong Bones\nCalcium builds bone structure, while Vitamin D helps your body absorb calcium effectively:\n- **Calcium sources**: Dairy milk, yogurt, fortified plant milks, tofu, leafy greens (bok choy, kale), and canned salmon with bones.\n- **Vitamin D sources**: Safe brief daylight exposure, fortified milk/cereals, egg yolks, and fatty fish.\n- **Weight-bearing activity**: Walking, jogging, or resistance exercises also stimulate bone strength.\n\n*Ask your doctor if you need a Vitamin D blood test before starting supplements.*",
  },

  // ================= HYDRATION (5) =================
  {
    id: "hyd-daily-water",
    category: "Nutrition",
    question: "How much water should an adult typically drink each day?",
    keywords: ["how much water", "daily water", "water intake", "liters", "glasses of water", "hydration"],
    answer:
      "### Daily Water Intake Guidelines\nFluid needs vary by body size, climate, and activity level:\n- **General benchmark**: Many health organizations suggest roughly 2 to 3 liters (about 8–12 cups) of total fluids per day from water, beverages, and water-rich foods.\n- **Simple check**: Pale, light-yellow urine usually indicates good hydration, while dark yellow suggests you may need more fluids.\n- **Adjust upward**: Drink extra water during hot weather, exercise, or mild fever.\n\n*People with heart or kidney conditions should follow their doctor's specific fluid guidelines.*",
  },
  {
    id: "hyd-morning-water",
    category: "Nutrition",
    question: "Why is drinking water in the morning helpful?",
    keywords: ["morning water", "start your morning", "wake up water", "glass of water", "hydration morning"],
    answer:
      "### Why Morning Hydration Matters\nAfter 7–8 hours of sleep without fluids, your body naturally wakes slightly dehydrated:\n- **Restores fluid balance**: Replenishes water lost overnight through breathing and mild perspiration.\n- **Supports alertness**: Even mild dehydration can cause sluggishness or morning headaches.\n- **Aids digestion**: Drinking a glass of water before breakfast helps prepare the digestive tract.\n\n*Tip: Keep a glass or bottle near your desk or nightstand so it becomes an automatic morning habit.*",
  },
  {
    id: "hyd-dehydration-signs",
    category: "Nutrition",
    question: "What are common signs of mild dehydration?",
    keywords: ["dehydration", "dehydrated", "thirst", "dry mouth", "dark urine", "signs of dehydration"],
    answer:
      "### Common Signs of Mild Dehydration\nYour body sends early signals when fluid levels drop:\n- Thirst or a dry, sticky mouth\n- Darker yellow urine or urinating less frequently\n- Mild fatigue, trouble concentrating, or a dull headache\n- Mild dizziness when standing up quickly\n\n**When to seek medical care**: Severe dizziness, confusion, inability to keep fluids down, rapid heartbeat, or no urination for 8+ hours require prompt medical evaluation.",
  },
  {
    id: "hyd-electrolytes",
    category: "Nutrition",
    question: "When are electrolytes helpful compared to plain water?",
    keywords: ["electrolytes", "sports drink", "ors", "sweating", "sodium potassium", "hydration salt"],
    answer:
      "### Plain Water vs. Electrolytes\nFor everyday desk work and light exercise, plain water is usually enough:\n- **When plain water works best**: Normal daily hydration and workouts under 60 minutes.\n- **When electrolytes help**: Prolonged intense exercise (>60 minutes), heavy sweating in hot weather, or fluid loss from vomiting/diarrhea (oral rehydration solutions).\n- **Watch added sugar**: Many commercial sports drinks are high in sugar—check labels or choose low-sugar electrolyte options.",
  },
  {
    id: "hyd-caffeine-drinks",
    category: "Nutrition",
    question: "Do coffee and tea count toward daily hydration?",
    keywords: ["coffee hydration", "tea hydration", "caffeine dehydrate", "beverages count"],
    answer:
      "### Do Coffee and Tea Count Toward Hydration?\nYes—in moderate amounts, coffee and tea still contribute to daily fluid intake:\n- While caffeine has a mild diuretic effect, the water content in brewed coffee or tea typically outweighs fluid loss for regular drinkers.\n- **Best practice**: Make plain water your primary beverage throughout the day, and avoid relying heavily on sugary or highly caffeinated energy drinks.\n- Herbal teas (peppermint, chamomile, ginger) offer caffeine-free hydration.",
  },

  // ================= FITNESS (9) =================
  {
    id: "fit-beginner-habit",
    category: "Fitness",
    question: "How can a beginner start a safe 20-minute daily exercise habit?",
    keywords: ["beginner", "start exercise", "20-minute", "workout beginner", "fitness habit", "start working out"],
    answer:
      "### Starting a Safe 20-Minute Exercise Habit\nConsistency matters far more than high intensity when starting out:\n- **Minutes 0–3 (Warm-up)**: Gentle marching in place, shoulder rolls, and arm circles.\n- **Minutes 3–16 (Main movement)**: Brisk walking, cycling, or low-impact bodyweight moves (wall push-ups, chair squats, step-backs).\n- **Minutes 16–20 (Cool-down)**: Slow walking and gentle calf, hamstring, and shoulder stretches.\n- **Rule of thumb**: You should be able to speak in short sentences during moderate cardio.\n\n*If you have chest pain, dizziness, or chronic joint issues, consult a doctor before starting.*",
  },
  {
    id: "fit-weekly-guidelines",
    category: "Fitness",
    question: "How much weekly physical activity is recommended for adults?",
    keywords: ["weekly physical activity", "how much exercise", "150 minutes", "recommended exercise", "cardio minutes"],
    answer:
      "### Recommended Weekly Physical Activity\nMajor health guidelines generally recommend a mix of aerobic and strengthening activities:\n- **Aerobic activity**: At least 150 minutes of moderate-intensity movement (like brisk walking or cycling) per week—about 20–30 minutes a day—or 75 minutes of vigorous activity.\n- **Strength training**: Muscle-strengthening exercises (bodyweight, resistance bands, or weights) at least 2 days per week.\n- **Reduce sitting**: Break up long periods of sitting with brief standing or walking breaks.\n\n*Start gradually if you have been inactive and check with a healthcare provider if you have underlying medical conditions.*",
  },
  {
    id: "fit-neck-shoulder-stretches",
    category: "Fitness",
    question: "What stretches help relieve neck and shoulder stiffness from studying?",
    keywords: ["neck", "shoulder", "stiffness", "studying", "stretches", "desk stretch", "tight shoulders"],
    answer:
      "### Gentle Stretches for Neck & Shoulder Tension\nMove slowly and never stretch into sharp pain:\n- **Chin tucks**: Gently glide your chin straight back (like making a double chin) for 5 seconds, repeat 5 times.\n- **Upper trap stretch**: Sit tall, gently tilt your right ear toward your right shoulder for 20 seconds, then switch sides.\n- **Shoulder blade squeezes**: Pull shoulders back and down, squeezing shoulder blades together for 5 seconds.\n- **Chest opener**: Clasp hands behind your back or place forearms on a doorway to counter hunched posture.",
  },
  {
    id: "fit-rest-days",
    category: "Fitness",
    question: "Why are rest days important between workouts?",
    keywords: ["rest days", "recovery", "overtraining", "days off", "between workouts"],
    answer:
      "### Why Rest Days Are Essential\nMuscles do not grow stronger during the workout itself—they adapt during recovery:\n- **Tissue repair**: Exercise creates tiny microscopic stress in muscle fibers; rest allows your body to rebuild them stronger.\n- **Injury prevention**: Continuous training without recovery increases the risk of strains, joint pain, and burnout.\n- **Active recovery**: On rest days, light walking, gentle stretching, good hydration, and 7–9 hours of sleep speed recovery.",
  },
  {
    id: "fit-cardio-vs-strength",
    category: "Fitness",
    question: "Should I focus on cardio or strength training?",
    keywords: ["cardio", "strength training", "weights", "running", "lifting", "resistance"],
    answer:
      "### Cardio vs. Strength Training\nBoth offer complementary health benefits, so combining them works best:\n- **Cardio (walking, swimming, cycling)**: Strengthens heart and lung endurance, supports blood pressure, and boosts mood.\n- **Strength training (squats, push-ups, bands, weights)**: Preserves lean muscle mass, protects joints, supports bone density, and improves metabolism.\n- **Balanced week**: Try brisk walks 3–5 days a week plus two short 20-minute bodyweight strength sessions.",
  },
  {
    id: "fit-warmup-cooldown",
    category: "Fitness",
    question: "Why are warm-ups and cool-downs important before and after exercise?",
    keywords: ["warm-up", "warmup", "cool-down", "cooldown", "stretching before", "injury prevention"],
    answer:
      "### Warm-Ups & Cool-Downs Explained\n- **Warm-up (3–5 minutes before exercise)**: Light dynamic movement (arm swings, brisk walking, leg marches) gradually increases heart rate, warms muscles, and lubricates joints.\n- **Cool-down (3–5 minutes after exercise)**: Slowing your pace lets your heart rate and blood pressure return smoothly to baseline while gentle static stretches ease tight muscles.\n\n*Skipping both can make workouts feel harder and leave you feeling lightheaded or stiff afterward.*",
  },
  {
    id: "fit-muscle-soreness",
    category: "Fitness",
    question: "How does normal post-workout muscle soreness differ from injury warning signs?",
    keywords: ["muscle soreness", "doms", "sore muscles", "workout pain", "injury"],
    answer:
      "### Normal Muscle Soreness vs. Injury\n- **Normal soreness (DOMS)**: Feels like dull, symmetrical aching or stiffness 12–48 hours after new or harder exercise and improves with light movement over 2–4 days.\n- **Self-care**: Stay hydrated, walk gently, sleep well, and eat protein-rich foods.\n- **Injury warning signs**: Sharp, sudden, one-sided, or joint-localized pain during exercise, visible swelling, numbness, or dark urine.\n\n*Stop any movement that causes sharp pain and consult a healthcare professional if symptoms persist.*",
  },
  {
    id: "fit-post-meal-walk",
    category: "Fitness",
    question: "What are the benefits of a 10-minute walk after meals?",
    keywords: ["post-meal walk", "walk after eating", "10-minute walk", "walking", "steps"],
    answer:
      "### Benefits of a 10-Minute Post-Meal Walk\nA short, gentle walk after lunch or dinner is one of the easiest wellness habits:\n- **Supports blood sugar**: Working leg muscles use glucose for energy, smoothing out post-meal blood sugar spikes.\n- **Aids digestion**: Gentle upright movement stimulates normal gut motility and can ease mild fullness.\n- **Adds effortless steps**: Three 10-minute walks add 30 minutes of daily activity without needing gym gear.",
  },
  {
    id: "fit-desk-posture",
    category: "Fitness",
    question: "How often should I take movement breaks when sitting at a desk?",
    keywords: ["sitting", "desk posture", "posture", "sedentary", "movement breaks", "ergonomics"],
    answer:
      "### Desk Posture & Movement Breaks\nProlonged static sitting strains the neck, shoulders, and lower back:\n- **Every 30–45 minutes**: Stand up, roll your shoulders, and walk or stretch for 1–2 minutes.\n- **Ergonomic setup**: Keep your screen at eye level, feet flat on the floor, and elbows bent comfortably near 90 degrees.\n- **Hydration cue**: Using a smaller water glass naturally prompts you to stand up and refill it regularly.",
  },

  // ================= SLEEP (8) =================
  {
    id: "slp-hygiene-tips",
    category: "Sleep",
    question: "What are practical sleep hygiene tips for better rest?",
    keywords: ["sleep hygiene", "better sleep", "improve sleep", "sleep quality", "restful sleep", "deep sleep"],
    answer:
      "### Practical Sleep Hygiene Tips\nConsistent cues help your brain switch smoothly into rest mode:\n- **Keep a steady schedule**: Go to bed and wake up around the same time daily, even on weekends.\n- **Dim screens 45 minutes early**: Bright light delays natural melatonin release.\n- **Cool, dark, quiet room**: Most people sleep best in a cool (~18–20°C / 65–68°F), dark space.\n- **Wind-down routine**: Read a paper book, stretch gently, or journal before bed.\n\n*If insomnia, loud snoring, or daytime exhaustion lasts several weeks, speak with a healthcare professional.*",
  },
  {
    id: "slp-hours-needed",
    category: "Sleep",
    question: "How many hours of sleep do adults and students need?",
    keywords: ["hours of sleep", "how much sleep", "sleep duration", "7 hours", "8 hours", "9 hours"],
    answer:
      "### Recommended Sleep Duration\nSleep needs shift slightly across age groups:\n- **Adults (18+)**: Generally 7 to 9 hours of quality sleep per night.\n- **Teenagers (14–17)**: Usually 8 to 10 hours per night.\n- **Signs you need more rest**: Relying heavily on caffeine, waking groggy, afternoon brain fog, or catching up heavily on weekends.\n\n*Quality matters as much as quantity—uninterrupted sleep cycles support memory, mood, and immunity.*",
  },
  {
    id: "slp-caffeine-timing",
    category: "Sleep",
    question: "How does caffeine timing affect deep sleep?",
    keywords: ["caffeine", "coffee sleep", "caffeine cutoff", "espresso", "energy drink sleep"],
    answer:
      "### Caffeine Timing & Sleep Quality\nEven if you can fall asleep after evening coffee, caffeine still disrupts deep sleep stages:\n- **Long half-life**: Caffeine takes about 5–6 hours to drop by half in the body, meaning an afternoon drink can still be active at midnight.\n- **Practical cutoff**: Try finishing caffeinated coffee, tea, or soda at least 8–10 hours before bedtime.\n- **Evening swaps**: Switch to warm water, decaf, or caffeine-free herbal tea in the afternoon.",
  },
  {
    id: "slp-wake-time",
    category: "Sleep",
    question: "Why is waking up at the same time each day helpful?",
    keywords: ["waking up", "wake time", "circadian rhythm", "sleep schedule", "biological clock"],
    answer:
      "### Why a Consistent Wake Time Helps\nYour internal circadian clock anchors itself to your wake-up time and morning light:\n- **Predictable sleepiness**: Waking at a steady hour builds natural sleep pressure so you feel sleepy at the right time at night.\n- **Prevents 'social jetlag'**: Sleeping in 3+ hours late on weekends shifts your clock and makes Monday mornings feel sluggish.\n- **Pair with daylight**: Getting 10 minutes of outdoor light soon after waking reinforces your rhythm.",
  },
  {
    id: "slp-screens-blue-light",
    category: "Sleep",
    question: "How do screens before bedtime affect sleep quality?",
    keywords: ["screens", "blue light", "phone before bed", "dim screens", "melatonin", "scroll"],
    answer:
      "### Screens, Blue Light & Bedtime\nUsing phones or laptops right before sleep affects rest in two ways:\n- **Light suppression**: Blue-wavelength light signals daytime to your eyes, delaying natural melatonin release.\n- **Mental stimulation**: Fast-paced videos, messages, or late-night studying keep your nervous system alert.\n- **Easy habit**: Enable Night Shift/blue-light filters after sunset and park your phone across the room 30–45 minutes before bed.",
  },
  {
    id: "slp-bedroom-setup",
    category: "Sleep",
    question: "What makes a bedroom environment ideal for deep sleep?",
    keywords: ["bedroom", "cool room", "dark room", "pillow", "noise", "sleep environment"],
    answer:
      "### Optimizing Your Sleep Environment\nA calm physical environment reduces nighttime awakenings:\n- **Temperature**: A slightly cool room helps your core body temperature drop naturally to initiate sleep.\n- **Darkness**: Blackout curtains or a comfortable eye mask block streetlights and early sun.\n- **Sound**: Use earplugs or steady gentle background noise if outside sounds wake you.\n- **Bed association**: Keep your bed mainly for sleep rather than stressful late-night work.",
  },
  {
    id: "slp-naps",
    category: "Sleep",
    question: "Are short daytime naps helpful or harmful to night sleep?",
    keywords: ["nap", "naps", "napping", "power nap", "afternoon nap"],
    answer:
      "### Smart Daytime Napping Rules\nA well-timed nap can restore alertness without ruining nighttime rest:\n- **Keep it short**: Aim for a 15–20 minute 'power nap' so you wake before entering deep groggy sleep.\n- **Nap early**: Take naps before 2:00–3:00 PM; late-afternoon naps reduce your nighttime sleep drive.\n- **When to skip naps**: If you struggle to fall asleep at night, skipping daytime naps often helps reset your rhythm.",
  },
  {
    id: "slp-cant-sleep",
    category: "Sleep",
    question: "What gentle habits help when you cannot fall asleep?",
    keywords: ["can't sleep", "cannot fall asleep", "insomnia", "awake at night", "tossing and turning"],
    answer:
      "### When You Can't Fall Asleep\nForcing sleep often increases frustration and alertness:\n- **Slow breathing**: Try inhaling for 4 seconds and exhaling slowly for 6–8 seconds to calm your heart rate.\n- **20-minute rule**: If you are wide awake after ~20 minutes, step out of bed briefly in dim light and read something calm until sleepy.\n- **Brain dump**: Write tomorrow's to-do list on paper before bed so your mind stops rehearsing tasks.\n\n*Persistent insomnia lasting over a few weeks is worth discussing with a healthcare professional.*",
  },

  // ================= MENTAL WELLNESS & GENERAL WELLNESS (8) =================
  {
    id: "wel-stress-relief",
    category: "Wellness",
    question: "What are simple 5-minute techniques to manage daily stress?",
    keywords: ["stress", "manage stress", "5-minute", "anxiety", "calm down", "relax", "mental wellness"],
    answer:
      "### 5-Minute Stress Reset Techniques\nShort pauses during busy days help calm your nervous system:\n- **Slow exhale breathing**: Inhale through your nose for 4 seconds, exhale gently for 6 seconds for 2–3 minutes.\n- **Step outside**: Five minutes of fresh air and natural daylight shifts mental focus.\n- **Progressive muscle release**: Tense shoulders for 5 seconds, then completely drop and relax them.\n- **Single-tasking**: Pick just one small next step rather than worrying about the entire to-do list.\n\n*If stress or low mood feels overwhelming or persistent, consider reaching out to a counselor or healthcare provider.*",
  },
  {
    id: "wel-eye-strain-burnout",
    category: "Wellness",
    question: "How can students avoid eye strain and burnout during study sessions?",
    keywords: ["eye strain", "burnout", "study sessions", "20-20-20", "eyes hurt", "focus"],
    answer:
      "### Preventing Eye Strain & Study Burnout\n- **20-20-20 Rule**: Every 20 minutes of screen work, look at something 20 feet away for at least 20 seconds.\n- **Blink & adjust lighting**: Match screen brightness to room lighting and avoid sitting in total darkness with a bright monitor.\n- **Study blocks**: Work in focused 45–50 minute blocks followed by a 10-minute screen-free break (stretch, hydrate, grab fresh air).\n- **Protect sleep**: Pulling all-nighters impairs memory retention and increases stress.",
  },
  {
    id: "wel-immune-health",
    category: "Wellness",
    question: "What daily habits support long-term immune health?",
    keywords: ["immune", "immunity", "immune system", "stay healthy", "prevent illness"],
    answer:
      "### Everyday Habits That Support Immunity\nNo single food or pill supercharges immunity, but daily habits keep defenses resilient:\n- **Prioritize 7–9 hours of sleep**: Sleep is when immune signaling and cellular repair peak.\n- **Eat colorful produce & protein**: Vitamins A, C, D, zinc, and protein from whole foods support normal immune function.\n- **Move regularly**: Moderate daily activity improves circulation of immune cells.\n- **Hand hygiene & vaccines**: Regular handwashing and staying up to date on routine checkups reduce infection risk.",
  },
  {
    id: "wel-box-breathing",
    category: "Wellness",
    question: "How does box breathing help calm anxiety or stress?",
    keywords: ["box breathing", "breathing technique", "breathwork", "panic", "deep breathing"],
    answer:
      "### How Box Breathing Works\nBox breathing is a simple structured rhythm that signals safety to your nervous system:\n1. **Inhale** gently through your nose for **4 seconds**.\n2. **Hold** softly for **4 seconds**.\n3. **Exhale** slowly through your mouth or nose for **4 seconds**.\n4. **Hold** empty for **4 seconds**.\n\nRepeat 4–6 cycles. Lengthening and steadying your breath helps slow a racing heart rate and steady focus before exams or presentations.",
  },
  {
    id: "wel-exercise-mood",
    category: "Wellness",
    question: "How does regular movement affect mood and mental clarity?",
    keywords: ["mood", "mental clarity", "endorphins", "brain fog", "focus exercise", "mental health"],
    answer:
      "### Movement, Mood & Mental Clarity\nPhysical activity benefits your mind almost immediately:\n- **Boosts feel-good chemistry**: Even a 15-minute brisk walk releases endorphins and supports serotonin and dopamine balance.\n- **Clears brain fog**: Increased blood flow delivers oxygen and nutrients to brain regions involved in memory and attention.\n- **Improves stress resilience**: Regular movement helps burn off excess stress tension and supports better sleep at night.",
  },
  {
    id: "wel-screen-overload",
    category: "Wellness",
    question: "How can I reduce digital fatigue and screen overload?",
    keywords: ["digital fatigue", "screen overload", "phone addiction", "social media break", "screen time"],
    answer:
      "### Reducing Digital Fatigue\n- **Batch notifications**: Turn off non-essential alerts so your attention isn't fragmented every few minutes.\n- **Screen-free meals**: Eat meals away from phones or laptops to give your eyes and mind a natural reset.\n- **Device curfew**: Charge your phone outside arm's reach at night.\n- **Analog breaks**: Swap one scrolling break for a short walk, music, or stretching.",
  },
  {
    id: "wel-morning-sunlight",
    category: "Wellness",
    question: "Why is morning daylight exposure good for wellness?",
    keywords: ["morning sunlight", "daylight", "sunlight", "morning light", "energy morning"],
    answer:
      "### Benefits of Morning Daylight\nGetting 10–15 minutes of outdoor natural light within an hour of waking offers multiple benefits:\n- **Sets your circadian rhythm**: Tells your brain that daytime has begun, boosting morning alertness and supporting sleepiness 14–16 hours later.\n- **Supports mood**: Natural daylight exposure helps regulate mood-related brain pathways.\n- **Tip**: Even on cloudy days, outdoor light is much brighter than indoor bulbs—stand by an open window or walk outside briefly.",
  },
  {
    id: "wel-daily-routine",
    category: "Wellness",
    question: "How can I build a balanced daily routine for sleep, food, and movement?",
    keywords: ["daily routine", "balanced routine", "simple habits", "everyday health", "5 simple habits", "wellness routine"],
    answer:
      "### A Simple Balanced Daily Wellness Routine\nYou do not need a complicated schedule—focus on four anchors:\n- **Morning**: Drink a glass of water, get 10 minutes of daylight, and eat a breakfast with protein + fiber.\n- **Midday**: Take a 10-minute walk after lunch and take short posture breaks from screens.\n- **Afternoon**: Enjoy balanced whole-food snacks and pause caffeine 8+ hours before bed.\n- **Evening**: Eat a balanced dinner, dim screens 45 minutes before bed, and aim for 7–9 hours of sleep.\n\n*Pick one habit to practice this week before adding another.*",
  },

  // ================= COMMON HEALTH & SYMPTOM INFO (NON-DIAGNOSTIC) (8) =================
  {
    id: "sym-headache",
    category: "Wellness",
    question: "What general self-care helps with a mild tension headache?",
    keywords: ["headache", "tension headache", "head hurts", "migraine", "head pain"],
    answer:
      "### General Info: Mild Tension Headache\n*HealthBot AI does not diagnose conditions; this is general educational information.*\n- **Common everyday factors**: Dehydration, skipped meals, prolonged screen glare, neck/shoulder tension, or poor sleep.\n- **Supportive self-care**: Drink water, rest in a quiet dim room, apply a cool or warm compress, and gently stretch your neck.\n- **When to seek medical care**: Seek urgent care for a sudden severe 'thunderclap' headache, headache after a head injury, or headache with fever, stiff neck, confusion, vision loss, or weakness.",
  },
  {
    id: "sym-fatigue",
    category: "Wellness",
    question: "What are common lifestyle reasons for everyday fatigue and low energy?",
    keywords: ["fatigue", "tired", "low energy", "always tired", "sleepy", "exhausted"],
    answer:
      "### General Info: Everyday Fatigue & Low Energy\n*HealthBot AI provides general wellness education, not a medical diagnosis.*\n- **Common everyday factors**: Insufficient or irregular sleep, low hydration, skipped meals, high stress, or prolonged inactivity.\n- **Supportive habits**: Keep a steady sleep schedule, get morning daylight, eat iron- and protein-rich meals, and take light walks.\n- **When to see a doctor**: Consult a healthcare professional if fatigue lasts longer than two weeks despite good rest, or occurs with dizziness, shortness of breath, or unexplained weight changes.",
  },
  {
    id: "sym-sore-throat",
    category: "Wellness",
    question: "What safe soothing habits apply to a mild sore throat?",
    keywords: ["sore throat", "throat hurts", "scratchy throat", "swallowing", "throat irritation"],
    answer:
      "### General Info: Mild Sore Throat\n*For general education only—never a substitute for medical evaluation.*\n- **Common everyday factors**: Dry indoor air, mouth breathing while sleeping, seasonal irritation, voice strain, or mild seasonal viruses.\n- **Safe soothing habits**: Sip warm water, broth, or caffeine-free tea; gargle gently with warm salt water; rest your voice; and run a clean humidifier.\n- **Seek medical care promptly**: If you have difficulty breathing, trouble swallowing saliva, a high fever, severe pain, or symptoms worsening after several days.",
  },
  {
    id: "sym-bloating",
    category: "Wellness",
    question: "What general wellness habits help ease mild everyday bloating?",
    keywords: ["bloating", "stomach upset", "indigestion", "gas", "fullness", "stomach discomfort"],
    answer:
      "### General Info: Mild Bloating & Stomach Upset\n*Educational guidance only—not a medical diagnosis.*\n- **Common everyday factors**: Eating too quickly, carbonated beverages, heavy/greasy meals, sudden fiber increases, or stress.\n- **Supportive habits**: Eat slowly, sip warm water or peppermint/ginger tea, and take a gentle 10-minute walk after meals.\n- **Seek medical care**: Severe or sharp abdominal pain, persistent vomiting, fever, blood in stool, or inability to keep fluids down require prompt medical attention.",
  },
  {
    id: "sym-common-cold",
    category: "Wellness",
    question: "What general self-care supports comfort during a mild common cold?",
    keywords: ["cold", "common cold", "runny nose", "stuffy nose", "sneezing", "congestion", "fever"],
    answer:
      "### General Info: Comfort During a Mild Cold\n*HealthBot AI does not diagnose illnesses or prescribe medication.*\n- **Supportive self-care**: Prioritize extra rest, stay well hydrated with water or warm broth, use saline nasal spray or steam from a warm shower for congestion, and wash hands often.\n- **Medication caution**: Ask a pharmacist or doctor before combining over-the-counter cold medicines, especially if you take other prescriptions.\n- **When to see a doctor**: Seek care for trouble breathing, chest pain, persistent high fever, severe sinus/ear pain, or symptoms lasting beyond 10 days.",
  },
  {
    id: "sym-allergies",
    category: "Wellness",
    question: "What everyday habits help reduce mild seasonal allergy discomfort?",
    keywords: ["allergy", "allergies", "pollen", "itchy eyes", "seasonal allergy", "dust"],
    answer:
      "### General Info: Seasonal Allergy Comfort\n*General wellness tips only—consult a doctor or pharmacist for allergy treatment.*\n- **Everyday habits**: Keep bedroom windows closed during high-pollen mornings, shower and change clothes after spending time outdoors, wash bedding weekly in warm water, and use saline nasal rinses.\n- **When to seek urgent care**: Any throat tightness, tongue/lip swelling, wheezing, or difficulty breathing is a medical emergency—call emergency services immediately.",
  },
  {
    id: "sym-back-stiffness",
    category: "Fitness",
    question: "What gentle habits help ease mild lower back stiffness from sitting?",
    keywords: ["back pain", "lower back", "back stiffness", "stiff back", "backache"],
    answer:
      "### General Info: Mild Lower Back Stiffness\n*Educational info only—never a diagnosis.*\n- **Common everyday factors**: Long hours of slouched sitting, weak core support, or sudden lifting strain.\n- **Supportive habits**: Take short walking breaks every 30–45 minutes, apply gentle warmth for tight muscles, and adjust chair lumbar support.\n- **Seek medical care immediately**: If back pain follows a fall/injury, or comes with leg numbness, tingling, weakness, fever, or bowel/bladder changes.",
  },
  {
    id: "sym-emergency-signs",
    category: "Wellness",
    question: "What warning signs mean a symptom needs urgent medical care?",
    keywords: ["warning signs", "urgent medical care", "emergency", "when to go to er", "red flags", "911"],
    answer:
      "### Urgent Medical Red-Flag Warning Signs\nSkip online tools and call emergency services (**911** US/Canada, **112** EU/India, **999** UK) or go to the nearest ER right away for:\n- **Chest pain, pressure, or tightness**\n- **Difficulty breathing** or sudden shortness of breath\n- **Stroke signs**: Face drooping, arm weakness, slurred speech, or sudden confusion\n- **Severe bleeding**, head trauma, or loss of consciousness\n- **Severe allergic reaction**: Throat/lip swelling or hives with dizziness\n- **Mental health crisis**: Call or text **988** (US/Canada) or contact local emergency services.",
  },
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

function detectEmergency(text: string): boolean {
  const lower = text.toLowerCase();
  return EMERGENCY_KEYWORDS.some((keyword) => lower.includes(keyword));
}

function isGreeting(text: string): boolean {
  const clean = text.toLowerCase().replace(/[^a-z\s]/g, "").trim();
  if (!clean) return false;
  return GREETING_PATTERNS.some((pattern) => clean === pattern || clean.startsWith(`${pattern} `));
}

export function findBestHealthResponse(
  rawQuery: string,
  activeCategory: HealthCategoryId
): ChatMatchResult {
  const query = rawQuery.trim();
  const lower = query.toLowerCase();

  // 1. Emergency safety check always takes highest priority
  if (detectEmergency(lower)) {
    return {
      emergencyDetected: true,
      reply:
        "### Urgent Medical Safety Warning\n**Please call emergency services (911 in the US/Canada, 112 in EU/India, 999 in the UK) or go to the nearest emergency room immediately.**\n\nIf you are experiencing a mental health crisis, please call or text **988** (US/Canada) or contact your local crisis helpline right away.\n\n*HealthBot AI cannot evaluate emergencies or provide medical care. Please get immediate help from qualified emergency professionals.*",
    };
  }

  // 2. Friendly greeting handling
  if (isGreeting(lower) && query.split(/\s+/).length <= 5) {
    return {
      emergencyDetected: false,
      reply:
        "### Hello! I'm HealthBot AI\nI can share instant, general educational information across **Nutrition**, **Hydration**, **Fitness**, **Sleep**, **Mental Wellness**, and **Common Non-Diagnostic Symptoms**.\n\nTry asking a question like:\n- *\"What does a balanced everyday meal look like?\"*\n- *\"How can a beginner start a safe daily exercise habit?\"*\n- *\"What are practical sleep hygiene tips?\"*\n\n*Note: I provide general wellness education only and never diagnose or prescribe.*",
    };
  }

  // 3. Score predefined knowledge base using keyword & token matching
  const queryTokens = tokenize(query);
  let bestEntry: HealthQAEntry | null = null;
  let bestScore = 0;

  for (const entry of HEALTH_KNOWLEDGE_BASE) {
    let score = 0;

    // Exact question match
    if (entry.question.toLowerCase() === lower) {
      score += 50;
    }

    // Keyword phrase matching
    for (const kw of entry.keywords) {
      const kwLower = kw.toLowerCase();
      if (lower.includes(kwLower)) {
        score += kwLower.includes(" ") ? 6 : 3.5;
      }
    }

    // Token overlap against question & keywords
    const entryTokens = tokenize(`${entry.question} ${entry.keywords.join(" ")}`);
    for (const qToken of queryTokens) {
      if (entryTokens.includes(qToken)) {
        score += 1.75;
      } else if (
        qToken.length >= 4 &&
        entryTokens.some((eToken) => eToken.startsWith(qToken.slice(0, 4)) || qToken.startsWith(eToken.slice(0, 4)))
      ) {
        score += 0.9;
      }
    }

    // Slight boost if user filtered a specific category
    if (activeCategory !== "All" && entry.category === activeCategory && score > 0) {
      score += 1.25;
    }

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore >= 2.5) {
    return {
      emergencyDetected: false,
      matchedQuestion: bestEntry.question,
      reply: bestEntry.answer,
    };
  }

  // 4. Helpful non-diagnostic fallback when no strong match is found
  const suggested = HEALTH_KNOWLEDGE_BASE.filter(
    (entry) => activeCategory === "All" || entry.category === activeCategory
  )
    .slice(0, 3)
    .map((entry) => entry.question);

  return {
    emergencyDetected: false,
    suggestedFollowUps: suggested,
    reply:
      "### I Don't Have an Exact Match for That Question\nI work with a curated offline library of general **Nutrition**, **Hydration**, **Fitness**, **Sleep**, **Mental Wellness**, and **Everyday Symptom** topics—and I cannot diagnose medical conditions or prescribe treatments.\n\n**Try rephrasing with keywords** like *water, balanced meal, protein, exercise, stretching, sleep hygiene, stress, headache, fatigue,* or *sore throat*, or click one of the suggested topics below.\n\n*For personal symptoms, lab results, or medication questions, please consult a qualified doctor or healthcare professional.*",
  };
}
