// The six axes of the radar chart.
export const SKILLS = ['ml', 'backend', 'mobile','frontend', 'devops', 'design', 'hardware'];

export const SKILL_LABELS = {
  ml: 'ML / Data',
  backend: 'Backend',
  frontend: 'Frontend',
  devops: 'DevOps',
  design: 'Design',
  hardware: 'Hardware',
  mobile: 'App Dev',
  web: 'Web',
};

// Ideal skill mix for each project category. Every row must sum to 1.
export const CATEGORY_WEIGHTS = {
  ml:       { ml: 0.40, backend: 0.25, frontend: 0.20, design: 0.15 },
  web:      { frontend: 0.35, backend: 0.35, design: 0.20, ml: 0.10 },
  backend:  { backend: 0.45, devops: 0.20, frontend: 0.15, ml: 0.10, design: 0.10 },
  mobile:   { mobile: 0.45, backend: 0.25, design: 0.20, frontend: 0.10 },
  design:   { design: 0.45, frontend: 0.35, backend: 0.10, mobile: 0.10 },
  hardware: { hardware: 0.45, backend: 0.20, mobile: 0.15, ml: 0.10, design: 0.10 },
  devops:   { devops: 0.50, backend: 0.30, frontend: 0.10, ml: 0.10 },
};

export const CATEGORIES = Object.keys(CATEGORY_WEIGHTS);
