export type HealthCategoryId = "All" | "Nutrition" | "Fitness" | "Sleep" | "Wellness";

export interface CategoryInfo {
  id: Exclude<HealthCategoryId, "All">;
  title: string;
  summary: string;
  focusAreas: string[];
  sampleQuestions: string[];
}

export interface DailyTip {
  id: string;
  title: string;
  category: Exclude<HealthCategoryId, "All">;
  tip: string;
  actionStep: string;
  source?: "curated" | "ai";
}

export interface SymptomTopic {
  id: string;
  name: string;
  overview: string;
  commonFactors: string[];
  selfCareSteps: string[];
  seekCareWhen: string[];
  aiPrompt: string;
}

export interface EmergencySign {
  title: string;
  description: string;
}

export const HEALTH_CATEGORIES: CategoryInfo[] = [
  {
    id: "Nutrition",
    title: "Nutrition",
    summary: "Balanced meals, hydration habits, micronutrients, and sustainable everyday eating patterns.",
    focusAreas: ["Balanced plate proportions", "Daily hydration needs", "Fiber & gut health"],
    sampleQuestions: [
      "What does a balanced everyday meal look like?",
      "How much water should an adult typically drink each day?",
      "What are simple high-fiber breakfast ideas?",
    ],
  },
  {
    id: "Fitness",
    title: "Fitness",
    summary: "Safe physical activity routines, strength fundamentals, mobility, and recovery basics.",
    focusAreas: ["Weekly cardio targets", "Beginner strength training", "Desk posture & stretching"],
    sampleQuestions: [
      "How can a beginner start a safe 20-minute daily exercise habit?",
      "What stretches help relieve neck and shoulder stiffness from studying?",
      "Why are rest days important between workouts?",
    ],
  },
  {
    id: "Sleep",
    title: "Sleep",
    summary: "Sleep hygiene, circadian rhythm alignment, evening wind-down habits, and daytime energy.",
    focusAreas: ["Consistent sleep schedule", "Screen & light hygiene", "Restful bedroom habits"],
    sampleQuestions: [
      "What are practical sleep hygiene tips for better rest?",
      "How does caffeine timing affect deep sleep?",
      "Why is waking up at the same time each day helpful?",
    ],
  },
  {
    id: "Wellness",
    title: "Wellness",
    summary: "Stress management, mindfulness, preventive checkups, and holistic daily well-being.",
    focusAreas: ["Stress breathing techniques", "Screen break habits", "Preventive wellness routines"],
    sampleQuestions: [
      "What are simple 5-minute techniques to manage daily stress?",
      "How can students avoid eye strain and burnout during study sessions?",
      "What daily habits support long-term immune health?",
    ],
  },
];

export const CURATED_DAILY_TIPS: DailyTip[] = [
  {
    id: "tip-hydration",
    title: "Start Your Morning with Water",
    category: "Nutrition",
    tip: "After 7–8 hours of sleep, your body wakes mildly dehydrated. Drinking water early supports alertness, digestion, and steady energy before caffeine.",
    actionStep: "Keep a full glass of water by your desk and drink it within 20 minutes of waking up.",
    source: "curated",
  },
  {
    id: "tip-movement",
    title: "Take a 10-Minute Post-Meal Walk",
    category: "Fitness",
    tip: "Light walking after meals helps support healthy blood sugar regulation, eases digestion, and breaks up long periods of sitting.",
    actionStep: "Walk around your room, hallway, or outdoors for 10 minutes after lunch today.",
    source: "curated",
  },
  {
    id: "tip-sleep",
    title: "Dim Screens 45 Minutes Before Bed",
    category: "Sleep",
    tip: "Bright blue-spectrum light late at night delays natural melatonin release and makes it harder for your brain to transition into restful sleep.",
    actionStep: "Switch devices to night mode and set a wind-down alarm 45 minutes before bedtime.",
    source: "curated",
  },
  {
    id: "tip-wellness",
    title: "Use the 20-20-20 Eye Reset",
    category: "Wellness",
    tip: "Continuous close-up screen focus fatigues eye muscles and can trigger tension headaches during study or work sessions.",
    actionStep: "Every 20 minutes, look at an object 20 feet away for at least 20 seconds.",
    source: "curated",
  },
  {
    id: "tip-protein-fiber",
    title: "Pair Carbohydrates with Protein & Fiber",
    category: "Nutrition",
    tip: "Combining whole-food fiber and protein with carbohydrates slows digestion and helps prevent mid-afternoon energy crashes.",
    actionStep: "Add nuts, yogurt, seeds, or beans to your next snack or meal.",
    source: "curated",
  },
  {
    id: "tip-posture",
    title: "Reset Desk Posture Every 45 Minutes",
    category: "Fitness",
    tip: "Prolonged slouching tightens upper-back and neck muscles. Brief movement breaks restore circulation and reduce stiffness.",
    actionStep: "Stand up, roll your shoulders back 5 times, and stretch for 60 seconds every 45 minutes.",
    source: "curated",
  },
  {
    id: "tip-caffeine",
    title: "Set an Afternoon Caffeine Cutoff",
    category: "Sleep",
    tip: "Caffeine stays active in the body for hours and can reduce deep sleep even if you fall asleep on time.",
    actionStep: "Switch to water or caffeine-free herbal tea at least 8 hours before bedtime.",
    source: "curated",
  },
  {
    id: "tip-breathing",
    title: "Practice 4-Second Box Breathing",
    category: "Wellness",
    tip: "Slow, steady breathing signals your nervous system to relax and helps clear mental clutter during busy days.",
    actionStep: "Inhale 4s, hold 4s, exhale 4s, and hold 4s for four calm cycles before your next task.",
    source: "curated",
  },
];

export const SYMPTOM_TOPICS: SymptomTopic[] = [
  {
    id: "headache",
    name: "Tension Headache",
    overview: "A common mild-to-moderate aching or tight band sensation around the forehead, temples, or back of the neck.",
    commonFactors: [
      "Dehydration or skipped meals",
      "Prolonged screen glare or neck posture strain",
      "Mental stress or irregular sleep",
    ],
    selfCareSteps: [
      "Drink a glass of water and rest in a quiet, dimly lit space",
      "Apply a cool compress to the forehead or warm compress to tight neck muscles",
      "Take a screen break and gently stretch shoulders",
    ],
    seekCareWhen: [
      "Sudden, severe 'thunderclap' headache",
      "Headache with fever, stiff neck, confusion, vision loss, or weakness",
      "Headache following a head injury",
    ],
    aiPrompt: "Can you share general educational information about common causes of tension headaches, safe everyday relief tips, and warning signs to see a doctor?",
  },
  {
    id: "fatigue",
    name: "General Fatigue & Low Energy",
    overview: "Persistent tiredness or lack of physical and mental energy that affects focus or daily motivation.",
    commonFactors: [
      "Insufficient or fragmented sleep duration",
      "Low hydration or irregular meal timing",
      "High academic/work stress or prolonged inactivity",
    ],
    selfCareSteps: [
      "Aim for a consistent sleep and wake window",
      "Get 10–15 minutes of morning daylight exposure",
      "Include balanced protein, iron-rich foods, and light daily movement",
    ],
    seekCareWhen: [
      "Fatigue lasts longer than two weeks despite adequate rest",
      "Accompanied by shortness of breath, dizziness, or unexplained weight changes",
      "Interferes significantly with daily functioning",
    ],
    aiPrompt: "What are common lifestyle reasons for everyday fatigue, and when should someone consult a doctor about ongoing tiredness?",
  },
  {
    id: "sore-throat",
    name: "Mild Sore Throat",
    overview: "Scratchiness, dryness, or mild discomfort when swallowing, often linked to irritation or common seasonal bugs.",
    commonFactors: [
      "Dry indoor air or mouth breathing during sleep",
      "Common viral upper respiratory irritation",
      "Seasonal allergies or voice strain",
    ],
    selfCareSteps: [
      "Sip warm water, caffeine-free tea, or broth to stay hydrated",
      "Gargle gently with warm salt water",
      "Rest your voice and use a clean humidifier if air is dry",
    ],
    seekCareWhen: [
      "Difficulty breathing, swallowing saliva, or opening your mouth fully",
      "High fever, severe pain, or symptoms worsening after several days",
      "Swollen glands with rash or persistent ear pain",
    ],
    aiPrompt: "What general non-diagnostic information and safe soothing habits apply to a mild sore throat, and what warning signs mean I should see a doctor?",
  },
  {
    id: "muscle-soreness",
    name: "Post-Exercise Muscle Soreness",
    overview: "Dull aching stiffness appearing 12 to 48 hours after unfamiliar or intense physical activity.",
    commonFactors: [
      "Starting a new workout routine or increasing intensity quickly",
      "Skipping warm-ups or inadequate hydration",
      "Prolonged static sitting after exertion",
    ],
    selfCareSteps: [
      "Engage in gentle active recovery such as walking or light mobility work",
      "Stay hydrated and include protein-rich foods for muscle repair",
      "Prioritize 7–9 hours of quality sleep",
    ],
    seekCareWhen: [
      "Sharp, sudden joint or localized pain during movement",
      "Severe swelling, dark urine, or inability to bear weight",
      "Pain that does not gradually improve after 4–5 days",
    ],
    aiPrompt: "How does normal post-workout muscle soreness differ from injury warning signs, and what recovery habits help?",
  },
  {
    id: "digestive-discomfort",
    name: "Mild Bloating & Stomach Upset",
    overview: "Temporary fullness, mild cramping, or digestive sluggishness following meals or schedule changes.",
    commonFactors: [
      "Eating quickly, carbonated drinks, or heavy/greasy meals",
      "Sudden shifts in dietary fiber intake",
      "Stress or disrupted meal schedules",
    ],
    selfCareSteps: [
      "Eat slowly and chew food thoroughly in calm settings",
      "Sip warm water or ginger/peppermint tea if tolerated",
      "Take a gentle 10-minute walk after eating",
    ],
    seekCareWhen: [
      "Severe, sharp, or worsening abdominal pain",
      "Persistent vomiting, fever, blood in stool, or inability to keep fluids down",
      "Unexplained weight loss or ongoing symptoms",
    ],
    aiPrompt: "What general wellness habits help ease mild everyday bloating or stomach discomfort, and what symptoms require medical evaluation?",
  },
];

export const EMERGENCY_WARNING_SIGNS: EmergencySign[] = [
  {
    title: "Chest Pain or Pressure",
    description: "Squeezing, fullness, or pain in the center of the chest, especially spreading to the arm, neck, jaw, or back.",
  },
  {
    title: "Severe Trouble Breathing",
    description: "Sudden shortness of breath, gasping, bluish lips, or inability to speak in full sentences.",
  },
  {
    title: "Stroke Warning Signs",
    description: "Sudden facial drooping, arm weakness or numbness on one side, slurred speech, or sudden confusion.",
  },
  {
    title: "Severe Bleeding or Trauma",
    description: "Uncontrolled bleeding, deep wounds, major head injury, or sudden loss of consciousness.",
  },
  {
    title: "Severe Allergic Reaction",
    description: "Swelling of the lips, tongue, or throat, widespread hives, or dizziness after a sting, food, or medication.",
  },
  {
    title: "Mental Health Crisis",
    description: "Thoughts of self-harm or suicide—call or text 988 (US/Canada) or contact your local emergency crisis line immediately.",
  },
];

export const DEFAULT_STARTER_PROMPTS: Record<HealthCategoryId, string[]> = {
  All: [
    "What are 5 simple habits for better everyday health?",
    "How can I build a balanced daily routine for sleep, food, and movement?",
    "What general self-care helps with a mild tension headache?",
    "What warning signs mean a symptom needs urgent medical care?",
  ],
  Nutrition: HEALTH_CATEGORIES[0].sampleQuestions,
  Fitness: HEALTH_CATEGORIES[1].sampleQuestions,
  Sleep: HEALTH_CATEGORIES[2].sampleQuestions,
  Wellness: HEALTH_CATEGORIES[3].sampleQuestions,
};
