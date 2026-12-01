// Demo people and projects used by the seed script.
export const DEMO_PEOPLE = [
  {
    name: 'Asha Rao', email: 'asha@demo.test', bio: 'Node and APIs', availability: 'full',
    skills: [{ name: 'backend', level: 5 }, { name: 'ml', level: 2 }],
    hackathons: [{ name: 'Campus Hack 1', year: 2025 }],
  },
  {
    name: 'Rohan Mehta', email: 'rohan@demo.test', bio: 'React developer', availability: 'full',
    skills: [{ name: 'frontend', level: 4 }, { name: 'design', level: 1 }],
    hackathons: [{ name: 'Campus Hack 1', year: 2025 }, { name: 'Campus Hack 2', year: 2024 }],
  },
  {
    name: 'Priya Nair', email: 'priya@demo.test', bio: 'Models and data pipelines', availability: 'full',
    skills: [{ name: 'ml', level: 4 }, { name: 'backend', level: 2 }],
    hackathons: [{ name: 'Campus Hack 1', year: 2025 }, { name: 'Campus Hack 2', year: 2024 }, { name: 'Campus Hack 3', year: 2023 }],
  },
  {
    name: 'Kabir Singh', email: 'kabir@demo.test', bio: 'Product designer, Figma', availability: 'full',
    skills: [{ name: 'design', level: 5 }, { name: 'frontend', level: 2 }],
    hackathons: [{ name: 'Campus Hack 1', year: 2025 }, { name: 'Campus Hack 2', year: 2024 }],
  },
  {
    name: 'Meera Iyer', email: 'meera@demo.test', bio: 'NLP enthusiast', availability: 'partial',
    skills: [{ name: 'ml', level: 5 }],
    hackathons: [{ name: 'Campus Hack 1', year: 2025 }, { name: 'Campus Hack 2', year: 2024 }, { name: 'Campus Hack 3', year: 2023 }, { name: 'Campus Hack 4', year: 2022 }],
  },
  {
    name: 'Arjun Das', email: 'arjun@demo.test', bio: 'Flutter and React Native', availability: 'full',
    skills: [{ name: 'mobile', level: 5 }, { name: 'backend', level: 3 }],
    hackathons: [{ name: 'Campus Hack 1', year: 2025 }],
  },
  {
    name: 'Sana Sheikh', email: 'sana@demo.test', bio: 'UI and prototypes', availability: 'partial',
    skills: [{ name: 'design', level: 3 }, { name: 'mobile', level: 3 }],
    hackathons: [],
  },
  {
    name: 'Vikram Joshi', email: 'vikram@demo.test', bio: 'Arduino, Raspberry Pi', availability: 'full',
    skills: [{ name: 'hardware', level: 5 }, { name: 'backend', level: 2 }],
    hackathons: [{ name: 'Campus Hack 1', year: 2025 }, { name: 'Campus Hack 2', year: 2024 }, { name: 'Campus Hack 3', year: 2023 }],
  },
  {
    name: 'Neha Gupta', email: 'neha@demo.test', bio: 'Data visualisation', availability: 'full',
    skills: [{ name: 'ml', level: 3 }, { name: 'frontend', level: 3 }, { name: 'design', level: 2 }],
    hackathons: [{ name: 'Campus Hack 1', year: 2025 }],
  },
  {
    name: 'Dev Patel', email: 'dev@demo.test', bio: 'Full stack', availability: 'unavailable',
    skills: [{ name: 'backend', level: 4 }, { name: 'frontend', level: 4 }],
    hackathons: [{ name: 'Campus Hack 1', year: 2025 }, { name: 'Campus Hack 2', year: 2024 }, { name: 'Campus Hack 3', year: 2023 }, { name: 'Campus Hack 4', year: 2022 }, { name: 'Campus Hack 5', year: 2021 }],
  },
];

export const DEMO_PROJECTS = [
  {
    title: 'Crop Disease Detector',
    idea: 'Farmers photograph a leaf and get a diagnosis with treatment advice.',
    categories: ['ml'], teamSize: 4,
    owner: 'asha@demo.test', members: ['asha@demo.test', 'rohan@demo.test'],
  },
  {
    title: 'Campus SOS',
    idea: 'A mobile app that alerts nearby volunteers during emergencies.',
    categories: ['mobile'], teamSize: 4,
    owner: 'arjun@demo.test', members: ['arjun@demo.test'],
  },
  {
    title: 'Smart Bin Network',
    idea: 'Sensor-equipped bins that report fill level and plan pickup routes.',
    categories: ['hardware', 'web'], teamSize: 5,
    owner: 'vikram@demo.test', members: ['vikram@demo.test', 'neha@demo.test'],
  },
];
