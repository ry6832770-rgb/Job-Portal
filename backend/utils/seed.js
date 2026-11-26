const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');

const createSamplePdf = (filename) => {
  const resumesDir = path.join(__dirname, '..', 'uploads', 'resumes');
  if (!fs.existsSync(resumesDir)) {
    fs.mkdirSync(resumesDir, { recursive: true });
  }
  const filePath = path.join(resumesDir, filename);
  if (!fs.existsSync(filePath)) {
    // Minimal valid single-page PDF document for demo resume downloads
    const pdfContent = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 68 >> stream
BT /F1 16 Tf 72 720 Td (Sample Candidate Resume - CareerBridge Portal) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000359 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
429
%%EOF`;
    fs.writeFileSync(filePath, pdfContent);
  }
  return `/uploads/resumes/${filename}`;
};

const seedDatabase = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in backend/.env');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Promise.all([
      User.deleteMany({}),
      Company.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
      SavedJob.deleteMany({}),
    ]);

    const sampleResume = createSamplePdf('alex-rivera-sample-resume.pdf');

    const [admin, recruiter1, recruiter2, recruiter3, seeker1, seeker2] = await User.create([
      {
        name: 'Platform Admin',
        email: 'admin@jobportal.com',
        password: 'Admin@123',
        role: 'admin',
        phone: '+1 (555) 100-0001',
        location: 'San Francisco, CA',
        headline: 'Portal Administrator',
      },
      {
        name: 'Sarah Jenkins',
        email: 'sarah@techpulse.io',
        password: 'Recruiter@123',
        role: 'recruiter',
        phone: '+1 (555) 210-4400',
        location: 'San Francisco, CA',
        headline: 'Head of Talent at TechPulse Systems',
      },
      {
        name: 'David Chen',
        email: 'david@cloudscale.dev',
        password: 'Recruiter@123',
        role: 'recruiter',
        phone: '+1 (555) 340-8890',
        location: 'Austin, TX',
        headline: 'Engineering Recruiter at CloudScale Labs',
      },
      {
        name: 'Priya Nair',
        email: 'priya@finbridge.com',
        password: 'Recruiter@123',
        role: 'recruiter',
        phone: '+1 (555) 490-1200',
        location: 'New York, NY',
        headline: 'Talent Partner at FinBridge Solutions',
      },
      {
        name: 'Alex Rivera',
        email: 'alex@example.com',
        password: 'Seeker@123',
        role: 'jobseeker',
        phone: '+1 (555) 780-2211',
        location: 'Seattle, WA',
        headline: 'Full Stack MERN Developer',
        bio: 'Passionate full-stack engineer with 3+ years of experience building scalable React and Node.js applications.',
        skills: ['React', 'Node.js', 'MongoDB', 'Express', 'TypeScript', 'Tailwind CSS'],
        experience: '3-5 Years',
        resume: sampleResume,
      },
      {
        name: 'Maya Patel',
        email: 'maya@example.com',
        password: 'Seeker@123',
        role: 'jobseeker',
        phone: '+1 (555) 650-9910',
        location: 'Chicago, IL',
        headline: 'Senior Product Designer',
        bio: 'Human-centered UX/UI designer crafting accessible enterprise web apps and design systems.',
        skills: ['Figma', 'UI/UX', 'Design Systems', 'User Research', 'Prototyping'],
        experience: '3-5 Years',
        resume: sampleResume,
      },
    ]);

    const [techPulse, cloudScale, finBridge] = await Company.create([
      {
        companyName: 'TechPulse Systems',
        description:
          'TechPulse builds AI-powered developer productivity platforms and cloud analytics tools used by engineering teams worldwide.',
        website: 'https://techpulse.example.com',
        location: 'San Francisco, CA',
        industry: 'Software & AI',
        companySize: '201-500 employees',
        recruiterId: recruiter1._id,
      },
      {
        companyName: 'CloudScale Labs',
        description:
          'CloudScale Labs empowers high-growth startups with resilient distributed infrastructure, Kubernetes orchestration, and edge networking.',
        website: 'https://cloudscale.example.com',
        location: 'Austin, TX',
        industry: 'Cloud Infrastructure',
        companySize: '51-200 employees',
        recruiterId: recruiter2._id,
      },
      {
        companyName: 'FinBridge Solutions',
        description:
          'FinBridge delivers modern B2B payment rails, automated treasury workflows, and real-time compliance reporting for global enterprises.',
        website: 'https://finbridge.example.com',
        location: 'New York, NY',
        industry: 'FinTech',
        companySize: '501-1000 employees',
        recruiterId: recruiter3._id,
      },
    ]);

    const jobs = await Job.create([
      {
        title: 'Senior Full Stack Developer (MERN)',
        company: techPulse._id,
        companyName: techPulse.companyName,
        description:
          'We are seeking a Senior Full Stack Developer to architect and deliver customer-facing web applications using React, Node.js, Express, and MongoDB. You will collaborate closely with product designers and platform engineers to ship high-reliability features.',
        location: 'San Francisco, CA',
        salary: 145000,
        salaryMax: 170000,
        category: 'Software Engineering',
        experience: '3-5 Years',
        employmentType: 'Full-Time',
        skills: ['React', 'Node.js', 'MongoDB', 'Express', 'REST APIs', 'Tailwind CSS'],
        recruiterId: recruiter1._id,
        status: 'approved',
        isFeatured: true,
      },
      {
        title: 'Frontend React Engineer',
        company: cloudScale._id,
        companyName: cloudScale.companyName,
        description:
          'Join our core dashboard team to craft fast, intuitive interfaces for real-time infrastructure telemetry. Strong command of React, state management, accessibility, and modern CSS is essential.',
        location: 'Remote',
        salary: 120000,
        salaryMax: 140000,
        category: 'Software Engineering',
        experience: '1-3 Years',
        employmentType: 'Remote',
        skills: ['React', 'JavaScript', 'Tailwind CSS', 'Vite', 'REST APIs'],
        recruiterId: recruiter2._id,
        status: 'approved',
        isFeatured: true,
      },
      {
        title: 'Lead Product Designer',
        company: techPulse._id,
        companyName: techPulse.companyName,
        description:
          'Own end-to-end UX/UI design for our flagship enterprise analytics suite. You will lead design critiques, evolve our component library, and partner directly with engineering leads.',
        location: 'San Francisco, CA',
        salary: 138000,
        salaryMax: 160000,
        category: 'Design & UX',
        experience: '5+ Years',
        employmentType: 'Full-Time',
        skills: ['Figma', 'Design Systems', 'UX Research', 'Prototyping'],
        recruiterId: recruiter1._id,
        status: 'approved',
        isFeatured: true,
      },
      {
        title: 'Backend Node.js & API Architect',
        company: finBridge._id,
        companyName: finBridge.companyName,
        description:
          'Design secure, low-latency financial APIs and event-driven microservices. Experience with Node.js, MongoDB aggregations, JWT security, and automated testing is required.',
        location: 'New York, NY',
        salary: 155000,
        salaryMax: 185000,
        category: 'Software Engineering',
        experience: '5+ Years',
        employmentType: 'Full-Time',
        skills: ['Node.js', 'Express', 'MongoDB', 'Microservices', 'Security'],
        recruiterId: recruiter3._id,
        status: 'approved',
        isFeatured: true,
      },
      {
        title: 'Data Analyst - Growth & Revenue',
        company: finBridge._id,
        companyName: finBridge.companyName,
        description:
          'Turn large transactional datasets into actionable business insights. Build executive dashboards, cohort analyses, and attribution models.',
        location: 'New York, NY',
        salary: 98000,
        salaryMax: 115000,
        category: 'Data & Analytics',
        experience: '1-3 Years',
        employmentType: 'Full-Time',
        skills: ['SQL', 'Python', 'Tableau', 'Excel', 'Statistics'],
        recruiterId: recruiter3._id,
        status: 'approved',
        isFeatured: false,
      },
      {
        title: 'DevOps & Cloud Platform Engineer',
        company: cloudScale._id,
        companyName: cloudScale.companyName,
        description:
          'Automate CI/CD pipelines, manage multi-region Kubernetes clusters, and strengthen observability across production workloads.',
        location: 'Austin, TX',
        salary: 140000,
        salaryMax: 165000,
        category: 'Cloud & DevOps',
        experience: '3-5 Years',
        employmentType: 'Full-Time',
        skills: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD'],
        recruiterId: recruiter2._id,
        status: 'approved',
        isFeatured: true,
      },
      {
        title: 'Product Marketing Manager',
        company: techPulse._id,
        companyName: techPulse.companyName,
        description:
          'Craft compelling positioning, launch playbooks, and technical sales enablement assets for our B2B SaaS products.',
        location: 'Remote',
        salary: 115000,
        salaryMax: 132000,
        category: 'Marketing',
        experience: '3-5 Years',
        employmentType: 'Remote',
        skills: ['B2B SaaS', 'Content Strategy', 'Product Launches', 'SEO'],
        recruiterId: recruiter1._id,
        status: 'approved',
        isFeatured: false,
      },
      {
        title: 'Junior Software Engineer (Internship)',
        company: cloudScale._id,
        companyName: cloudScale.companyName,
        description:
          'Summer/Fall engineering internship working alongside senior mentors on developer CLI tools and web dashboards.',
        location: 'Austin, TX',
        salary: 58000,
        salaryMax: 65000,
        category: 'Software Engineering',
        experience: 'Entry Level',
        employmentType: 'Internship',
        skills: ['JavaScript', 'React', 'Git', 'HTML/CSS'],
        recruiterId: recruiter2._id,
        status: 'approved',
        isFeatured: false,
      },
      {
        title: 'Financial Compliance Specialist',
        company: finBridge._id,
        companyName: finBridge.companyName,
        description:
          'Oversee AML/KYC audits, regulatory reporting, and risk assessment frameworks across North American payment partners.',
        location: 'New York, NY',
        salary: 92000,
        salaryMax: 110000,
        category: 'Finance',
        experience: '1-3 Years',
        employmentType: 'Full-Time',
        skills: ['Compliance', 'Risk Management', 'Auditing', 'FinTech'],
        recruiterId: recruiter3._id,
        status: 'approved',
        isFeatured: false,
      },
      {
        title: 'Technical Product Manager',
        company: techPulse._id,
        companyName: techPulse.companyName,
        description:
          'Define product roadmap, prioritize customer feedback, and partner with engineering squads to deliver enterprise workflow automation.',
        location: 'San Francisco, CA',
        salary: 150000,
        salaryMax: 175000,
        category: 'Product Management',
        experience: 'Lead / Manager',
        employmentType: 'Full-Time',
        skills: ['Roadmapping', 'Agile', 'SQL', 'Stakeholder Management'],
        recruiterId: recruiter1._id,
        status: 'approved',
        isFeatured: true,
      },
      {
        title: 'Cybersecurity Operations Analyst',
        company: cloudScale._id,
        companyName: cloudScale.companyName,
        description:
          'Monitor cloud security posture, triage SIEM alerts, and lead incident response drills across distributed systems.',
        location: 'Austin, TX',
        salary: 118000,
        salaryMax: 135000,
        category: 'Cybersecurity',
        experience: '1-3 Years',
        employmentType: 'Contract',
        skills: ['SIEM', 'SOC', 'Cloud Security', 'Incident Response'],
        recruiterId: recruiter2._id,
        status: 'pending',
        isFeatured: false,
      },
      {
        title: 'Customer Success Associate',
        company: finBridge._id,
        companyName: finBridge.companyName,
        description:
          'Onboard mid-market finance teams, conduct quarterly business reviews, and ensure long-term customer retention.',
        location: 'Remote',
        salary: 74000,
        salaryMax: 85000,
        category: 'Operations',
        experience: 'Entry Level',
        employmentType: 'Part-Time',
        skills: ['Customer Success', 'CRM', 'Communication', 'SaaS'],
        recruiterId: recruiter3._id,
        status: 'pending',
        isFeatured: false,
      },
    ]);

    await Application.create([
      {
        jobId: jobs[0]._id,
        applicantId: seeker1._id,
        recruiterId: recruiter1._id,
        resume: sampleResume,
        coverLetter:
          'I have 4 years of production experience with React, Node.js, and MongoDB and would love to contribute to TechPulse Systems.',
        status: 'shortlisted',
      },
      {
        jobId: jobs[1]._id,
        applicantId: seeker1._id,
        recruiterId: recruiter2._id,
        resume: sampleResume,
        coverLetter:
          'Excited about building high-performance React telemetry dashboards at CloudScale Labs.',
        status: 'pending',
      },
      {
        jobId: jobs[2]._id,
        applicantId: seeker2._id,
        recruiterId: recruiter1._id,
        resume: sampleResume,
        coverLetter:
          'Over 5 years leading B2B SaaS design systems in Figma.',
        status: 'reviewed',
      },
    ]);

    await SavedJob.create([
      { userId: seeker1._id, jobId: jobs[3]._id },
      { userId: seeker1._id, jobId: jobs[5]._id },
    ]);

    console.log('Database seeded successfully!');
    console.log('Demo Accounts:');
    console.log('  Admin:     admin@jobportal.com / Admin@123');
    console.log('  Recruiter: sarah@techpulse.io  / Recruiter@123');
    console.log('  Seeker:    alex@example.com    / Seeker@123');
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
