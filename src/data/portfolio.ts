/**
 * Portfolio data — single source of truth for all sections.
 * Synchronized with content from https://vijaykumardvk.netlify.app/
 */

export const profile = {
  name: 'Vijay Kumar DVK',
  title: 'Senior Software Developer',
  tagline: 'Passionate about creating exceptional web experiences with modern technologies. Specializing in building responsive, user-friendly applications that drive business value.',
  email: 'vijay.dvk96@gmail.com',
  phone: '+91 7373849255',
  location: 'Bengaluru, Karnataka, India',
  website: 'https://vijaykumardvk.netlify.app',
  github: 'https://github.com/VijayKumarDVK96',
  linkedin: 'https://linkedin.com/in/vijaykumardvk',
  twitter: 'https://twitter.com/vijaykumardvk',
  instagram: 'https://instagram.com/vijaykumardvk',
  summary:
    "From debugging complex code to deploying dynamic web applications, my career in development has been driven by a simple principle: understanding and solving the client's problem. " +
    "With over 5+ years of experience across various sectors, including FinOps, Travel, and E-Commerce, I approach each project with a blend of analytical and creative thinking that transforms challenges into successful digital solutions. " +
    "Whether it's enhancing user interfaces with React, TypeScript, Material UI, and JavaScript or optimizing back-end processes with PHP, Laravel, and MySQL, I bring a broad skill set spanning the full development lifecycle. " +
    "My relentless drive is to refine, restructure, and revitalize existing codebases for peak efficiency, scalability, and performance.",
  avatar: '/avatar.jpg',
}

export const specializations = [
  {
    title: 'Frontend Development',
    description:
      'Building responsive, data-driven user interfaces and FinOps dashboards with React, TypeScript, Material UI, and Tailwind CSS.',
    icon: 'FaReact',
    color: '#38BDF8',
  },
  {
    title: 'Backend Development',
    description:
      'Architecting scalable REST APIs, backend services, and database schemas with Node.js, PostgreSQL, PHP, Laravel, and MySQL.',
    icon: 'FaServer',
    color: '#A855F7',
  },
  {
    title: 'Cloud Computing & DevOps',
    description:
      'Deploying containerized applications and FinOps-aware cloud workloads on AWS using Docker, Nginx, and automated CI/CD pipelines.',
    icon: 'FaCloud',
    color: '#EC4899',
  },
  {
    title: 'Full Stack Solutions',
    description:
      'Delivering end-to-end SaaS, FinOps, and AI-integrated products from PostgreSQL schema design to production-ready React interfaces.',
    icon: 'FaLayerGroup',
    color: '#10B981',
  },
]

export const education = [
  {
    degree: 'Bachelor of Engineering (B.E.) in Computer Science',
    institution: 'PSNA College of Engineering and Technology',
    location: 'Dindigul, Tamil Nadu, India',
    period: '2013 — 2017',
    highlights: [
      'Graduated in Computer Science and Engineering with a focus on core software engineering and algorithmic problem solving.',
      'Active participant in technical symposiums, web design workshops, and collaborative development projects.',
    ],
  },
  {
    degree: 'Higher Secondary Certificate (12th Grade)',
    institution: 'Ideal Higher Secondary School',
    location: 'Erode, Tamil Nadu, India',
    period: '2011 — 2013',
    highlights: [
      'Completed Higher Secondary education with specialization in Mathematics, Physics, Chemistry, and Computer Science.',
    ],
  },
]

export const experience = [
  {
    role: 'Senior Software Developer',
    company: 'CloudFX',
    location: 'Bengaluru, India',
    period: '2023 — 2025',
    type: 'Full-time',
    highlights: [
      'Orchestrated the development of advanced UI components using React, TypeScript, and Material UI, accelerating project completion by 80%.',
      'Demonstrated deep proficiency in FinOps Assessment operations through hands-on technical architecture and delivery.',
      'Collaborated closely with stakeholders and cross-functional teams to translate complex financial and cloud metrics into intuitive user dashboards.',
    ],
    technologies: ['React', 'TypeScript', 'Material UI', 'FinOps', 'JavaScript', 'REST APIs'],
  },
  {
    role: 'Senior PHP Developer',
    company: 'Trawex Technologies',
    location: 'Bengaluru, India',
    period: '2019 — 2023',
    type: 'Full-time',
    highlights: [
      'Engineered and deployed over 10 high-performance travel web applications using the LAMP stack, PHP, MySQL, Laravel, and CodeIgniter.',
      'Architected custom Extranet solutions for Flight and Hotel Booking, integrating payment gateways (Stripe, RazorPay, Square, Coinpayments) and third-party travel APIs.',
      'Amplified application performance by 80% through rigorous code restructuring and advanced query optimization.',
    ],
    technologies: ['PHP', 'Laravel', 'CodeIgniter', 'MySQL', 'REST APIs', 'Stripe', 'RazorPay'],
  },
  {
    role: 'Web Developer',
    company: '3P WEB',
    location: 'Madurai, India',
    period: '2017 — 2019',
    type: 'Full-time',
    highlights: [
      'Spearheaded the development of 20+ web applications across diverse industries including job consulting, real estate, CRM, and E-commerce.',
      'Transformed several static websites into dynamic, responsive platforms using scalable, reusable codebases, enhancing performance and maintainability.',
      'Migrated a core enterprise project from Core PHP to Laravel 7, achieving a 90% improvement in scalability, security, and performance.',
    ],
    technologies: ['PHP', 'Laravel', 'MySQL', 'JavaScript', 'jQuery', 'Bootstrap', 'E-Commerce'],
  },
]

export const skills = {
  languages: [
    { name: 'JavaScript', level: 95, icon: 'SiJavascript', color: '#F7DF1E' },
    { name: 'TypeScript', level: 88, icon: 'SiTypescript', color: '#3178C6' },
    { name: 'PHP', level: 95, icon: 'SiPhp', color: '#777BB4' },
    { name: 'HTML5', level: 95, icon: 'SiHtml5', color: '#E34F26' },
    { name: 'CSS3', level: 92, icon: 'FaCss3Alt', color: '#1572B6' },
    { name: 'SQL / MySQL', level: 90, icon: 'SiMysql', color: '#4479A1' },
  ],
  frontend: [
    { name: 'React', level: 92, icon: 'SiReact', color: '#61DAFB' },
    { name: 'Tailwind CSS', level: 90, icon: 'SiTailwindcss', color: '#06B6D4' },
    { name: 'Material UI', level: 90, icon: 'SiMui', color: '#007FFF' },
    { name: 'Bootstrap', level: 90, icon: 'SiBootstrap', color: '#7952B3' },
    { name: 'jQuery', level: 88, icon: 'SiJquery', color: '#0769AD' },
    { name: 'Responsive Web Design', level: 95, icon: 'FaLaptopCode', color: '#38BDF8' },
  ],
  backend: [
    { name: 'Laravel', level: 92, icon: 'SiLaravel', color: '#FF2D20' },
    { name: 'CodeIgniter', level: 90, icon: 'FaCode', color: '#EF4223' },
    { name: 'PHP Core / OOP', level: 95, icon: 'SiPhp', color: '#777BB4' },
    { name: 'Node.js', level: 82, icon: 'SiNodedotjs', color: '#5FA04E' },
    { name: 'PostgreSQL', level: 85, icon: 'SiPostgresql', color: '#4169E1' },
    { name: 'RESTful APIs', level: 94, icon: 'FaServer', color: '#A855F7' },
  ],
  cloudDevops: [
    { name: 'Docker', level: 80, icon: 'SiDocker', color: '#2496ED' },
    { name: 'AWS Cloud', level: 78, icon: 'FaAws', color: '#FF9900' },
    { name: 'CI / CD Workflows', level: 82, icon: 'FaCloud', color: '#00C7B7' },
    { name: 'Jenkins', level: 80, icon: 'SiJenkins', color: '#D24939' },
    { name: 'Apache / Nginx Web Servers', level: 85, icon: 'SiNginx', color: '#009639' },
  ],
  testing: [
    { name: 'API Testing (Postman)', level: 92, icon: 'SiPostman', color: '#FF6C37' },
    { name: 'Unit & Integration Testing', level: 84, icon: 'FaCheckCircle', color: '#10B981' },
    { name: 'Browser Cross-Compatibility', level: 90, icon: 'FaGlobe', color: '#3B82F6' },
  ],
  tools: [
    { name: 'Git & GitHub', level: 94, icon: 'SiGithub', color: '#F05032' },
    { name: 'VS Code', level: 95, icon: 'VscVscode', color: '#007ACC' },
    { name: 'Postman', level: 90, icon: 'SiPostman', color: '#FF6C37' },
    { name: 'Chrome DevTools', level: 92, icon: 'SiGooglechrome', color: '#4285F4' },
  ],
}

export type Project = {
  id: number
  title: string
  description: string
  longDescription: string[]
  tech: string[]
  repoUrl: string
  liveUrl?: string | null
  featured: boolean
  image: string
  images?: string[]
  category: string
}

export const projects: Project[] = [
  {
    id: 1,
    title: 'Kukulkan — Recruitment & Staffing Platform',
    description:
      'Recruitment and staffing solutions consultant platform based in Madurai with 13 years of leadership in talent acquisition across Southern India.',
    longDescription: [
      'Engineered an enterprise job portal facilitating candidate onboarding, resume submissions, and corporate hiring workflows.',
      'Built with PHP, Laravel, MySQL, JavaScript, jQuery, and Bootstrap for high availability and responsive UX.',
      'Implemented candidate tracking, search filters, and comprehensive administrative dashboards.',
      'Optimized database queries and asset delivery for high-speed browsing.',
    ],
    tech: ['PHP', 'Laravel', 'MySQL', 'JavaScript', 'jQuery', 'Bootstrap', 'HTML', 'CSS'],
    repoUrl: 'https://github.com/VijayKumarDVK96',
    liveUrl: 'https://www.kukulkan.in/',
    featured: true,
    image: 'https://vijaykumardvk.duckdns.org/images/projects/thumbnail/64b4c884d542a.png',
    category: 'Job Portal',
  },
  {
    id: 2,
    title: 'Annai Fathima College — Admissions Portal',
    description:
      'A robust web-based admissions platform designed to streamline and automate the student application process across undergraduate and postgraduate courses.',
    longDescription: [
      'Automated online prospective student admission applications, document submissions, and administrative verification.',
      'Engineered on CodeIgniter PHP with secure transactional databases and multi-step validation forms.',
      'Significantly reduced application turnaround time and administrative workload during annual admission drives.',
    ],
    tech: ['PHP', 'CodeIgniter', 'MySQL', 'JavaScript', 'HTML', 'CSS'],
    repoUrl: 'https://github.com/VijayKumarDVK96',
    liveUrl: 'https://annaifathimacollege.edu.in/application/',
    featured: true,
    image: 'https://vijaykumardvk.duckdns.org/images/projects/thumbnail/64b4c87102a93.png',
    category: 'Education',
  },
]

export const certifications = [
  {
    name: 'Generative AI Foundations Certificate Program',
    issuer: 'upGrad',
    date: '2025',
    expiry: null,
    credentialId: 'Gen-AI-zuNvkAoybEUMKq3o',
    url: 'https://certificates.upgrad.com/d21113af-7901-44be-8560-355a616195f1-Gen-AI-zuNvkAoybEUMKq3o.jpeg',
  },
  {
    name: 'Making an Impact 2023 - 24 (Award)',
    issuer: 'CloudFX',
    date: '2024',
    expiry: null,
    credentialId: 'CLOUDFX-AWARD-2024',
    url: 'https://www.cloudfx.com/',
  },
  {
    name: 'MERN Stack Developer E-Degree Program',
    issuer: 'Eduonix',
    date: '2024',
    expiry: null,
    credentialId: '70b3fbe55f',
    url: 'https://www.eduonix.com/certificate/70b3fbe55f',
  },
  {
    name: 'Docker Essentials: A Developer Introduction',
    issuer: 'IBM',
    date: '2024',
    expiry: null,
    credentialId: '19047cc2-3b8e-488b-a834-dc637fa54852',
    url: 'https://www.credly.com/badges/19047cc2-3b8e-488b-a834-dc637fa54852/linked_in_profile',
  },
]

export const contact = {
  email: 'vijay.dvk96@gmail.com',
  phone: '+91 7373849255',
  location: 'Bengaluru, Karnataka, India',
  availability: 'Open to senior/lead developer roles and consulting',
  preferredContact: 'Email or LinkedIn',
  responseTime: 'Usually within 24 hours',
  github: 'https://github.com/VijayKumarDVK96',
  linkedin: 'https://linkedin.com/in/vijaykumardvk',
  twitter: 'https://twitter.com/vijaykumardvk',
  website: 'https://vijaykumardvk.netlify.app',
}