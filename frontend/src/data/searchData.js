import tests from "../tests/data/tests";

/* 🧠 TESTS */
const testResults = tests.map((test) => ({
  id: test.id,
  title: test.title,
  description: test.description,
  path: `/test/${test.id}`,
  type: "Test",
}));

/* 📚 BLOGS */
const blogs = [
  {
    id: 1,
    title: "Understanding Anxiety",
    description: "Learn symptoms and coping methods.",
    path: "/blogs",
    type: "Blog",
  },

  {
    id: 2,
    title: "Managing Depression",
    description: "Daily strategies for mental wellness.",
    path: "/blogs",
    type: "Blog",
  },
];

/* 👩‍⚕️ PROFESSIONALS */
const professionals = [
  {
    id: 1,
    title: "Dr Sarah Ahmed",
    description: "Anxiety & Trauma Specialist",
    path: "/professionals",
    type: "Professional",
  },

  {
    id: 2,
    title: "Dr Ali Raza",
    description: "Depression & ADHD Therapist",
    path: "/professionals",
    type: "Professional",
  },
];

/* 🌿 FINAL SEARCH DATA */
const searchData = [
  ...testResults,
  ...blogs,
  ...professionals,
];

export default searchData;