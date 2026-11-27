export type Entry = {
  name: string;
  role: string;
  /** Domain used to fetch a small favicon. */
  domain?: string;
  href?: string;
  /** HTML allowed. */
  body: string;
};

export const work: Entry[] = [
  {
    name: 'Harrison AI',
    role: 'Graduate Machine Learning Engineer',
    domain: 'harrison.ai',
    href: 'https://harrison.ai',
    body: `<p>Since June 2025, I've been working on the AI team at Harrison AI building models for clinicians. My work has included:</p>
<ul>
  <li>Algorithm development relating to data-efficient sampling for training deep learning models as the subject of my honours research thesis.</li>
  <li>Feature detection algorithms implemented for Harrison AI CT Chest.</li>
</ul>`,
  },
  {
    name: 'Mitti',
    role: 'SWE Intern',
    domain: 'mitti.com',
    body: `<p>Software Engineering Intern, December 2024 to February 2025.</p>
<ul>
  <li>Developed several customer-facing React components.</li>
  <li>Developed a bulk export feature over complex structured data in ASP.NET, reducing access time from hours to seconds.</li>
  <li>Built an Agentic AI system using Bedrock, allowing users to more easily interact with the platform and carry out tasks.</li>
</ul>`,
  },
  {
    name: 'Hexle AI',
    role: 'Founder, Engineer',
    domain: 'hexle.ai',
    body: `<p>I spent 8 months developing an AI SaaS platform to enhance literature search and provide researchers with a productive workflow tool. This was my first startup venture and whilst we've hit the brakes for now, you can try out our product <a href="https://hexle-search.vercel.app/">here</a>. I consider developing Hexle to have been one of my most valuable learning experiences as both an engineer and founder.</p>`,
  },
  {
    name: 'IDE Group',
    role: 'Engineering Intern',
    domain: 'ide.group',
    body: `<p>During the 2023-2024 Summer, I completed an internship at IDE. My responsibilities included conducting FEA simulations, operating 3D printers, performing tensile tests, and analysing experimental data to identify the root cause of faulty mechanical system.</p>`,
  },
  {
    name: 'WiseTech Global',
    role: 'Software Engineer',
    domain: 'wisetechglobal.com',
    body: `<p>Just a few days after completing my final high school exams, I joined the Data Science and Machine Learning team as a software development intern. I built out an anomaly detection system for parquet files and this inspired me to continue furthering my DS/ML knowledge. Following this, I joined the company part-time for 2 years where I conducted several data analyses for product teams, optimised LLM inference times and worked on a couple R&D projects.</p>`,
  },
];

export const projects: Entry[] = [
  {
    name: 'Neurospike',
    role: 'Student Researcher',
    domain: 'neurospike.vercel.app',
    body: `<p>After my introductory bioelectronics course, I couldn't help but wonder if there was a more intuitive way for computational neuronal modelling to be taught. This led me to create <a href="https://neurospike.vercel.app/">Neurospike</a> - a beautiful neuron simulator for educators, leveraging webassembly for client-side simulation.</p>`,
  },
  {
    name: 'SYNCS',
    role: 'Industry Liaison',
    domain: 'syncs.org.au',
    body: `<p>During my time at SYNCS, I held various roles including Undergraduate Representative, Industry Liaison, and Industry Subcommittee member, contributing to the growth and success of the student society through event planning, sponsorship, and community engagement. This was a great way for me to share my passion for computer science with other students.</p>`,
  },
];
