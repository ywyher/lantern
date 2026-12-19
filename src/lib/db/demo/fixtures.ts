import type { Profile } from "../../community";

export const members = [
  ["Sunbird", "Bread and quiet mornings."],
  ["PaperBoat", "Learning three chords at a time."],
  [
    "جنى",
    "طالبة طب. أحب المذاكرة وتايلور سويفت. مزاجي ليس في أفضل حالاته هذه الأيام.",
  ],
  ["قمر", "أجمع وصفات جدتي وأكتب قصصًا قصيرة."],
] as const;

// [author, reader, post, reply, author's follow-up]
// Numbers index into `members`. Author and reader always share a language.
export const threads = [
  [
    0,
    1,
    "I finally made bread with that starter my neighbour gave me. It’s a little flat but the crust sounds perfect.",
    "Fresh bread is the best smell in the world.",
    "I ate the first slice standing by the oven.",
  ],
  [
    1,
    0,
    "What’s the first song on your walking playlist? I’m putting one together for the long way home.",
    "Anything by Fairuz.",
    "That takes me back to the kitchen radio at home.",
  ],
  [
    1,
    0,
    "I’m new here. It helps to see other people talking about their everyday lives.",
    "Welcome. It took me a few weeks to write anything.",
    "Thanks for saying that. I almost deleted this.",
  ],
  [
    0,
    1,
    "Does anyone else have a Sunday ritual with their family?",
    "We call my aunt while we cook.",
    "That sounds lovely. I might call my sister tonight.",
  ],
  [
    1,
    0,
    "I can finally change chords without stopping to look at my fingers.",
    "Which song are you practicing?",
    "A little tune my brother wrote.",
  ],
  [
    0,
    1,
    "Does anyone else keep a notebook of sentences they want to remember?",
    "I write them on the back of old tickets.",
    "What a beautiful way to reuse them.",
  ],
  // 6: جنى posts, قمر replies
  [
    2,
    3,
    "حقا لا فائده من الدراسه, لماذا اتعب كل هذا وانا لا احقق النتائج التي اتمناها.",
    "نتائجك حقا جميله, لا تقللي من نجاحاتك",
    "ما الفائده ان لم تعجبني.",
  ],
  // 7: قمر posts, جنى replies
  [
    3,
    2,
    "ما أول وصفة تعلمتموها من العائلة؟ أنا بدأت بشوربة العدس.",
    "المحشي. وصرت أطبخ حين أكون غاضبة، فالبيت كله يأكل جيدًا هذا الأسبوع.",
    "إذن أتمنى أن تبقي غاضبة قليلًا!",
  ],
  // 8: جنى posts, قمر replies
  [
    2,
    3,
    "لست في افضل حالاتي هذه الايام, لا اريد الكلام مع احد.",
    "اتفهم هذا حقا, لكن اريدك ان تعلمي ان بامكانك التواصل معي في اي وقت اردتي",
    "شكرا لك, سأخبرك حين اكون مستعدة للكلام.",
  ],
  // 9: قمر posts, جنى replies
  [
    3,
    2,
    "أحيانًا أحتاج من يسمعني فقط. كيف تطلبون ذلك من العائلة؟",
    "أقول لهم: لا أريد حلولًا الآن، فقط ابقوا معي. وأحيانًا لا أقولها وأغلق الباب.",
    "على الأقل أنتِ تعرفين ما تحتاجين. شكرًا لك.",
  ],
  // 10: جنى posts, قمر replies
  [
    2,
    3,
    "أعدت سماع ألبومات تايلور سويفت القديمة وأنا أذاكر. حين أكون غاضبة تنفع الأغاني الحزينة أكثر.",
    "أي ألبوم الليلة؟",
    "أطولها، فأمامي فصل كامل في علم التشريح.",
  ],
  // 11: قمر posts, جنى replies
  [
    3,
    2,
    "وجدت اليوم دفتر وصفات جدتي القديم بخط يدها.",
    "محظوظة. لا أجد وقتًا إلا للكتب هذه الأيام، لكن احتفظي لي بوصفة.",
    "سأحتفظ لك بكعك العيد، وبعد امتحاناتك نطبخه معًا.",
  ],
] as const;

// Extra profile fields per member, same order as `members`.
export const profiles: Partial<Profile>[] = [
  // Sunbird: living with hepatitis B, open to chatting
  {
    role: "I have hepatitis",
    type: "B",
    course: "Chronic",
    stage: "Managing long term",
    intents: ["Make friends", "Share my experience"],
    messageRequests: true,
    visible: ["role", "stage", "interests"],
  },
  // PaperBoat: a friend learning how to support someone
  {
    role: "Family or friend",
    type: "Not sure",
    course: "Not sure",
    stage: "Prefer not to say",
    intents: ["Ask questions", "Find understanding"],
    messageRequests: false,
    visible: ["role", "interests"],
  },
  // جنى: medical student, recovered from acute hepatitis A, not in her best mood
  {
    role: "Here to learn",
    interests: ["Music", "Taylor Swift", "Cooking", "Studying"],
    intents: ["Find understanding", "Share my experience"],
    messageRequests: true,
    matching: true,
    visible: ["role", "interests", "spaces", "intents"],
  },
  // قمر: caregiver, keeps things private, no notifications
  {
    role: "Caregiver",
    intents: ["Find understanding", "Just browse"],
    messageRequests: false,
    notify: false,
    visible: ["role", "interests"],
  },
];

// Space for each thread's post, by thread index.
export const threadSpaces: Record<number, string> = {
  0: "Cooking", // bread
  1: "Music", // walking playlist
  2: "Family & Caregivers", // PaperBoat (a friend) is new here
  3: "Family & Caregivers", // Sunday family ritual
  4: "Music", // guitar chords
  5: "Books", // notebook of sentences
  6: "Studying", // جنى: no point in studying
  7: "Cooking", // قمر: first family recipe
  8: "Studying", // جنى: not at my best, exam stress
  9: "Family & Caregivers", // قمر: needing someone to just listen
  10: "Music", // جنى: Taylor Swift while studying
  11: "Cooking", // قمر: grandmother's recipe notebook
};
