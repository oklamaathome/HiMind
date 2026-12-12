const options = [
  { label: "😌 Never", value: 0 },
  { label: "🙂 Rarely", value: 1 },
  { label: "😐 Sometimes", value: 2 },
  { label: "😟 Often", value: 3 },
  { label: "😭 Always", value: 4 },
];

const tests = [

  {
    id: "depression",

    title: "🌧️ Depression Test",

    description:
      "Measure symptoms related to depression and emotional wellbeing.",

    questions: [

      {
        q: "I feel sad most of the time.",

        options: [
          "😌 Never",
          "🙂 Sometimes",
          "😟 Often",
          "😭 Almost Always",
        ],
      },

      {
        q: "I have lost interest in activities.",

        options: [
          "😌 Never",
          "🙂 Sometimes",
          "😟 Often",
          "😭 Almost Always",
        ],
      },

      {
        q: "I feel tired even after resting.",

        options: [
          "😌 Never",
          "🙂 Sometimes",
          "😟 Often",
          "😭 Almost Always",
        ],
      },

      {
        q: "I struggle to concentrate.",

        options: [
          "😌 Never",
          "🙂 Sometimes",
          "😟 Often",
          "😭 Almost Always",
        ],
      },

      {
        q: "I feel hopeless about the future.",

        options: [
          "😌 Never",
          "🙂 Sometimes",
          "😟 Often",
          "😭 Almost Always",
        ],
      },

    ],
  },

  {
    id: "anxiety",

    title: "🌿 Anxiety Test",

    description:
      "Check symptoms related to anxiety and stress.",

    questions: [

      {
        q: "I worry excessively about daily life.",

        options: [
          "😌 Never",
          "🙂 Sometimes",
          "😟 Often",
          "😭 Always",
        ],
      },

      {
        q: "I feel nervous without reason.",

        options: [
          "😌 Never",
          "🙂 Sometimes",
          "😟 Often",
          "😭 Always",
        ],
      },

      {
        q: "I overthink situations.",

        options: [
          "😌 Never",
          "🙂 Sometimes",
          "😟 Often",
          "😭 Always",
        ],
      },

      {
        q: "I struggle to relax.",

        options: [
          "😌 Never",
          "🙂 Sometimes",
          "😟 Often",
          "😭 Always",
        ],
      },

      {
        q: "I fear something bad may happen.",

        options: [
          "😌 Never",
          "🙂 Sometimes",
          "😟 Often",
          "😭 Always",
        ],
      },

    ],
  },

  {
  id: "adhd",
  title: "🧠 ADHD Self-Assessment",
  description: "Focus, attention & impulsivity check",
  questions: [
    {
      id: 1,
      text: "I struggle to stay focused on tasks.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    },
    {
      id: 2,
      text: "I get distracted very easily.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    },
    {
      id: 3,
      text: "I often forget important things.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    },
    {
      id: 4,
      text: "I find it hard to finish tasks.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    },
    {
      id: 5,
      text: "I feel restless or fidgety often.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    },
    {
      id: 6,
      text: "I switch tasks without completing them.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    },
    {
      id: 7,
      text: "I procrastinate even when tasks are urgent.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    },
    {
      id: 8,
      text: "I struggle with organizing daily activities.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    }
  ]
},


{
  id: "ocd",
  title: "🔁 OCD Self-Assessment",
  description: "Intrusive thoughts & repetitive behaviors",
  questions: [
    { 
      id: 1, 
      text: "I have unwanted repetitive thoughts.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },

    { id: 2, 
      
      text: "I feel the need to repeat actions (checking, cleaning)." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    },
    { id: 3, text: "I get anxious if things are not 'just right'." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    },
    { id: 4, text: "I spend a lot of time on small details." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    },
    { id: 5, text: "I feel unable to stop certain thoughts.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 6, text: "I repeat actions until I feel relieved." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    },
    { id: 7, text: "I fear something bad will happen if I don't repeat actions.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 8, text: "These thoughts interfere with my daily life." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    }
  ]
},

{
  id: "ptsd",
  title: "🌪 PTSD Self-Assessment",
  description: "Trauma response & emotional triggers",
  questions: [
    { id: 1, text: "I have unwanted memories of a traumatic event.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 2, text: "I avoid places or reminders of past trauma.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 3, text: "I feel constantly on edge or alert." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    },
    { id: 4, text: "I get nightmares about past events.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 5, text: "I feel emotionally numb sometimes.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 6, text: "I get sudden emotional reactions to triggers.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 7, text: "I find it hard to trust people." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
    },
    { id: 8, text: "I feel like the past is still happening.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     }
  ]
},

{
  id: "burnout",
  title: "🔥 Burnout Self-Assessment",
  description: "Emotional & mental exhaustion check",
  questions: [
    { id: 1, text: "I feel emotionally drained most days.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 2, text: "I struggle to stay motivated.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 3, text: "Even small tasks feel overwhelming.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 4, text: "I feel exhausted even after resting.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 5, text: "I feel disconnected from my work or studies.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 6, text: "I feel less productive than before.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 7, text: "I feel mentally overloaded.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     },
    { id: 8, text: "I struggle to care about responsibilities.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]
     }
  ]
},

{
  id: "high_functioning_depression",
  title: "🌫 High-Functioning Depression Check",
  description: "Hidden sadness while appearing normal",
  questions: [
    { id: 1, text: "I feel sad even when everything seems fine." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]},
    { id: 2, text: "I hide my emotions from others.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 3, text: "I feel empty despite being productive." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]},
    { id: 4, text: "I smile even when I don't feel happy." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]},
    { id: 5, text: "I feel emotionally exhausted most of the time.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 6, text: "I struggle to enjoy things I used to like.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 7, text: "I feel disconnected from people around me.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 8, text: "I feel like I'm just 'functioning', not living." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]}
  ]
},

{
  id: "panic_disorder",
  title: "😨 Panic Disorder Self-Check",
  description: "Sudden anxiety & panic symptoms",
  questions: [
    { id: 1, text: "I experience sudden intense fear or panic." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]},
    { id: 2, text: "My heart races without clear reason.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 3, text: "I feel shortness of breath during anxiety.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 4, text: "I fear losing control during panic episodes.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 5, text: "I avoid situations that might trigger panic.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 6, text: "I feel dizzy or shaky during anxiety.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 7, text: "I worry about having panic attacks.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 8, text: "Panic affects my daily life.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] }
  ]
},

{
  id: "autism",
  title: "🧩 Autism Traits Self-Assessment",
  description: "Social & sensory behavior patterns",
  questions: [
    { id: 1, text: "I find social interactions tiring." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]},
    { id: 2, text: "I prefer routines and dislike changes.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 3, text: "I get overwhelmed by loud sounds or lights." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]},
    { id: 4, text: "I prefer being alone over socializing." ,
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ]},
    { id: 5, text: "I find it hard to understand social cues.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 6, text: "I focus deeply on specific interests.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 7, text: "I feel uncomfortable in crowded places.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] },
    { id: 8, text: "I prefer predictable environments.",
      options: [
        "😌 Never",
        "🙂 Rarely",
        "😐 Sometimes",
        "😟 Often",
        "😭 Always"
      ] }
  ]
},



];

export default tests;