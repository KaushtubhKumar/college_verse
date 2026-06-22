import { PrismaClient, CollegeType, CourseLevel } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const states = [
  "Maharashtra", "Karnataka", "Tamil Nadu", "Delhi", "Telangana",
  "West Bengal", "Gujarat", "Rajasthan", "Uttar Pradesh", "Punjab",
  "Kerala", "Madhya Pradesh", "Andhra Pradesh", "Haryana", "Bihar"
];

const colleges = [
  { name: "Indian Institute of Technology Bombay", location: "Mumbai, Maharashtra", state: "Maharashtra", type: CollegeType.PUBLIC, feesMin: 220000, feesMax: 280000, rating: 4.8, naacGrade: "A++", nirfRank: 3, established: 1958, overview: "IIT Bombay is one of India's premier engineering institutions, known for cutting-edge research and a vibrant campus culture in the heart of Mumbai." },
  { name: "Indian Institute of Technology Delhi", location: "New Delhi, Delhi", state: "Delhi", type: CollegeType.PUBLIC, feesMin: 200000, feesMax: 270000, rating: 4.8, naacGrade: "A++", nirfRank: 2, established: 1961, overview: "IIT Delhi is a leading technical university in the national capital, offering world-class education in engineering, science, and technology." },
  { name: "Indian Institute of Technology Madras", location: "Chennai, Tamil Nadu", state: "Tamil Nadu", type: CollegeType.PUBLIC, feesMin: 210000, feesMax: 275000, rating: 4.9, naacGrade: "A++", nirfRank: 1, established: 1959, overview: "IIT Madras consistently ranks as India's top engineering institution with exceptional research output and industry connections." },
  { name: "BITS Pilani", location: "Pilani, Rajasthan", state: "Rajasthan", type: CollegeType.DEEMED, feesMin: 450000, feesMax: 550000, rating: 4.6, naacGrade: "A", nirfRank: 26, established: 1964, overview: "BITS Pilani is a premier deemed university known for its practice school program, strong alumni network, and industry-ready graduates." },
  { name: "Vellore Institute of Technology", location: "Vellore, Tamil Nadu", state: "Tamil Nadu", type: CollegeType.DEEMED, feesMin: 190000, feesMax: 320000, rating: 4.2, naacGrade: "A++", nirfRank: 11, established: 1984, overview: "VIT is one of India's largest private universities with strong placement records and a diverse international student community." },
  { name: "National Institute of Technology Trichy", location: "Tiruchirappalli, Tamil Nadu", state: "Tamil Nadu", type: CollegeType.PUBLIC, feesMin: 120000, feesMax: 160000, rating: 4.5, naacGrade: "A", nirfRank: 9, established: 1964, overview: "NIT Trichy is a top-ranked NIT with excellent academics, research facilities, and consistently strong placement statistics." },
  { name: "Manipal Institute of Technology", location: "Manipal, Karnataka", state: "Karnataka", type: CollegeType.PRIVATE, feesMin: 380000, feesMax: 450000, rating: 4.1, naacGrade: "A+", nirfRank: 43, established: 1957, overview: "MIT Manipal is a prestigious private engineering college with a global campus environment and strong industry connections." },
  { name: "SRM Institute of Science and Technology", location: "Chennai, Tamil Nadu", state: "Tamil Nadu", type: CollegeType.DEEMED, feesMin: 250000, feesMax: 380000, rating: 3.9, naacGrade: "A++", nirfRank: 35, established: 1985, overview: "SRM is one of the largest private universities in India with multiple campuses and a strong emphasis on innovation and entrepreneurship." },
  { name: "Amity University", location: "Noida, Uttar Pradesh", state: "Uttar Pradesh", type: CollegeType.PRIVATE, feesMin: 300000, feesMax: 450000, rating: 3.8, naacGrade: "A", nirfRank: 72, established: 2005, overview: "Amity University is a large private institution known for its diverse programs, modern infrastructure, and extensive industry partnerships." },
  { name: "PSG College of Technology", location: "Coimbatore, Tamil Nadu", state: "Tamil Nadu", type: CollegeType.PRIVATE, feesMin: 80000, feesMax: 150000, rating: 4.3, naacGrade: "A+", nirfRank: 29, established: 1951, overview: "PSG College of Technology is a well-regarded institution in Coimbatore with strong industry ties and an excellent placement record." },
  { name: "Delhi Technological University", location: "New Delhi, Delhi", state: "Delhi", type: CollegeType.PUBLIC, feesMin: 110000, feesMax: 165000, rating: 4.2, naacGrade: "A", nirfRank: 36, established: 1941, overview: "DTU (formerly DCE) is a renowned state university in Delhi offering quality technical education with excellent placement outcomes." },
  { name: "Jadavpur University", location: "Kolkata, West Bengal", state: "West Bengal", type: CollegeType.PUBLIC, feesMin: 30000, feesMax: 60000, rating: 4.4, naacGrade: "A++", nirfRank: 13, established: 1955, overview: "Jadavpur University is a premier public university in Kolkata with a strong research culture and highly competitive admissions." },
  { name: "RVCE Bangalore", location: "Bengaluru, Karnataka", state: "Karnataka", type: CollegeType.PRIVATE, feesMin: 150000, feesMax: 220000, rating: 4.2, naacGrade: "A+", nirfRank: 58, established: 1963, overview: "RV College of Engineering is one of Bangalore's most sought-after engineering colleges with strong ties to the tech industry." },
  { name: "PES University", location: "Bengaluru, Karnataka", state: "Karnataka", type: CollegeType.PRIVATE, feesMin: 400000, feesMax: 500000, rating: 4.0, naacGrade: "A", nirfRank: 86, established: 1988, overview: "PES University is known for its strong CSE and IT programs, modern campus, and excellent placement record in Bangalore's tech ecosystem." },
  { name: "Thapar Institute of Engineering & Technology", location: "Patiala, Punjab", state: "Punjab", type: CollegeType.DEEMED, feesMin: 280000, feesMax: 380000, rating: 4.2, naacGrade: "A", nirfRank: 27, established: 1956, overview: "Thapar Institute is a premier deemed university in Punjab with strong engineering programs, an active research culture, and excellent industry linkages." },
  { name: "KIIT University", location: "Bhubaneswar, Odisha", state: "Odisha", type: CollegeType.DEEMED, feesMin: 350000, feesMax: 450000, rating: 3.9, naacGrade: "A+", nirfRank: 51, established: 1992, overview: "KIIT is a prominent deemed university with a sprawling campus, diverse programs, and a strong focus on placements and entrepreneurship." },
  { name: "NIT Warangal", location: "Warangal, Telangana", state: "Telangana", type: CollegeType.PUBLIC, feesMin: 115000, feesMax: 155000, rating: 4.4, naacGrade: "A", nirfRank: 22, established: 1959, overview: "NIT Warangal is one of the oldest and most prestigious NITs, known for excellent academics and a vibrant campus life in Telangana." },
  { name: "Osmania University", location: "Hyderabad, Telangana", state: "Telangana", type: CollegeType.PUBLIC, feesMin: 20000, feesMax: 45000, rating: 3.8, naacGrade: "A", nirfRank: 95, established: 1918, overview: "Osmania University is one of the oldest universities in South India, offering a wide range of programs with rich academic heritage." },
  { name: "Anna University", location: "Chennai, Tamil Nadu", state: "Tamil Nadu", type: CollegeType.PUBLIC, feesMin: 50000, feesMax: 90000, rating: 4.1, naacGrade: "A++", nirfRank: 7, established: 1978, overview: "Anna University is the premier technical university in Tamil Nadu, affiliating hundreds of engineering colleges across the state." },
  { name: "SVNIT Surat", location: "Surat, Gujarat", state: "Gujarat", type: CollegeType.PUBLIC, feesMin: 110000, feesMax: 150000, rating: 4.0, naacGrade: "A", nirfRank: 62, established: 1961, overview: "SVNIT Surat is a well-established NIT in Gujarat with strong engineering programs and improving placement records." },
  { name: "Pune Institute of Computer Technology", location: "Pune, Maharashtra", state: "Maharashtra", type: CollegeType.PRIVATE, feesMin: 90000, feesMax: 130000, rating: 4.1, naacGrade: "A", nirfRank: 68, established: 1983, overview: "PICT Pune is a highly regarded private engineering college with consistently excellent placements and a strong alumni base in the IT industry." },
  { name: "College of Engineering Pune", location: "Pune, Maharashtra", state: "Maharashtra", type: CollegeType.PUBLIC, feesMin: 60000, feesMax: 100000, rating: 4.3, naacGrade: "A+", nirfRank: 38, established: 1854, overview: "COEP is one of the oldest and most prestigious engineering colleges in India, with a legacy of excellence and innovation." },
  { name: "NIT Karnataka Surathkal", location: "Mangalore, Karnataka", state: "Karnataka", type: CollegeType.PUBLIC, feesMin: 120000, feesMax: 160000, rating: 4.4, naacGrade: "A+", nirfRank: 17, established: 1960, overview: "NITK Surathkal is a premier NIT located on the picturesque Karnataka coast, known for strong academics and research output." },
  { name: "Sardar Patel Institute of Technology", location: "Mumbai, Maharashtra", state: "Maharashtra", type: CollegeType.PRIVATE, feesMin: 100000, feesMax: 150000, rating: 4.0, naacGrade: "A", nirfRank: 74, established: 1957, overview: "SPIT Mumbai is a well-known autonomous engineering institute affiliated to Mumbai University with strong industry connections." },
  { name: "IIT Hyderabad", location: "Hyderabad, Telangana", state: "Telangana", type: CollegeType.PUBLIC, feesMin: 230000, feesMax: 290000, rating: 4.6, naacGrade: "A++", nirfRank: 8, established: 2008, overview: "IIT Hyderabad is a second-generation IIT rapidly establishing itself as a research powerhouse with interdisciplinary focus areas." },
];

const courseTemplates: Record<string, { name: string; duration: number; fees: number; seats: number; level: CourseLevel }[]> = {
  PUBLIC: [
    { name: "B.Tech Computer Science & Engineering", duration: 4, fees: 80000, seats: 60, level: CourseLevel.UG },
    { name: "B.Tech Electronics & Communication", duration: 4, fees: 80000, seats: 60, level: CourseLevel.UG },
    { name: "B.Tech Mechanical Engineering", duration: 4, fees: 75000, seats: 60, level: CourseLevel.UG },
    { name: "M.Tech Computer Science", duration: 2, fees: 50000, seats: 30, level: CourseLevel.PG },
    { name: "M.Tech VLSI Design", duration: 2, fees: 50000, seats: 20, level: CourseLevel.PG },
    { name: "Ph.D Computer Science", duration: 4, fees: 30000, seats: 15, level: CourseLevel.PHD },
  ],
  PRIVATE: [
    { name: "B.Tech Computer Science & Engineering", duration: 4, fees: 180000, seats: 120, level: CourseLevel.UG },
    { name: "B.Tech Artificial Intelligence & ML", duration: 4, fees: 200000, seats: 60, level: CourseLevel.UG },
    { name: "B.Tech Information Technology", duration: 4, fees: 175000, seats: 90, level: CourseLevel.UG },
    { name: "B.Tech Electronics", duration: 4, fees: 170000, seats: 60, level: CourseLevel.UG },
    { name: "M.Tech Data Science", duration: 2, fees: 150000, seats: 40, level: CourseLevel.PG },
    { name: "MBA Technology Management", duration: 2, fees: 250000, seats: 60, level: CourseLevel.PG },
  ],
  DEEMED: [
    { name: "B.Tech Computer Science & Engineering", duration: 4, fees: 250000, seats: 180, level: CourseLevel.UG },
    { name: "B.Tech Data Science & AI", duration: 4, fees: 270000, seats: 90, level: CourseLevel.UG },
    { name: "B.Tech Electronics & Communication", duration: 4, fees: 240000, seats: 120, level: CourseLevel.UG },
    { name: "M.Tech Computer Science", duration: 2, fees: 200000, seats: 60, level: CourseLevel.PG },
    { name: "Ph.D Engineering", duration: 4, fees: 100000, seats: 20, level: CourseLevel.PHD },
    { name: "Diploma in Programming", duration: 1, fees: 80000, seats: 100, level: CourseLevel.DIPLOMA },
  ],
};

const placementData: Record<string, { avgPackage: number; highestPackage: number; placementRate: number; topRecruiters: string[] }> = {
  "Indian Institute of Technology Bombay": { avgPackage: 2100000, highestPackage: 25000000, placementRate: 94, topRecruiters: ["Google", "Microsoft", "Goldman Sachs", "McKinsey", "Amazon"] },
  "Indian Institute of Technology Delhi": { avgPackage: 2000000, highestPackage: 22000000, placementRate: 93, topRecruiters: ["Google", "Uber", "Microsoft", "Intel", "JP Morgan"] },
  "Indian Institute of Technology Madras": { avgPackage: 2200000, highestPackage: 26000000, placementRate: 95, topRecruiters: ["Apple", "Google", "Facebook", "Amazon", "Adobe"] },
  "BITS Pilani": { avgPackage: 1600000, highestPackage: 18000000, placementRate: 90, topRecruiters: ["Qualcomm", "Samsung", "Microsoft", "Cisco", "Oracle"] },
  "Vellore Institute of Technology": { avgPackage: 750000, highestPackage: 10000000, placementRate: 85, topRecruiters: ["TCS", "Infosys", "Wipro", "Amazon", "Cognizant"] },
  "National Institute of Technology Trichy": { avgPackage: 1200000, highestPackage: 14000000, placementRate: 92, topRecruiters: ["Amazon", "Samsung", "Qualcomm", "Microsoft", "Goldman Sachs"] },
  "Thapar Institute of Engineering & Technology": { avgPackage: 900000, highestPackage: 12000000, placementRate: 88, topRecruiters: ["Amazon", "Google", "Microsoft", "Adobe", "Nvidia"] },
};

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function main() {
  console.log("🌱 Seeding database...");

  await prisma.saved.deleteMany();
  await prisma.course.deleteMany();
  await prisma.placement.deleteMany();
  await prisma.college.deleteMany();
  await prisma.user.deleteMany();

  // Demo user
  const hash = await bcrypt.hash("demo1234", 12);
  await prisma.user.create({
    data: { email: "demo@college.dev", passwordHash: hash, name: "Demo User" },
  });
  console.log("✅ Demo user created: demo@college.dev / demo1234");

  // Colleges
  for (const college of colleges) {
    const slug = slugify(college.name);
    const courses = courseTemplates[college.type].map((c) => ({
      ...c,
      fees: Math.round(c.fees * (college.feesMin / 100000) * 0.8),
    }));

    const pData = placementData[college.name] ?? {
      avgPackage: Math.round((college.feesMin * 3.5) / 100) * 100,
      highestPackage: Math.round((college.feesMin * 12) / 100) * 100,
      placementRate: 70 + Math.round(college.rating * 4),
      topRecruiters: ["TCS", "Infosys", "Wipro", "Accenture", "HCL"],
    };

    await prisma.college.create({
      data: {
        name: college.name,
        slug,
        location: college.location,
        state: college.state,
        type: college.type,
        feesMin: college.feesMin,
        feesMax: college.feesMax,
        rating: college.rating,
        totalRatings: Math.floor(Math.random() * 2000) + 500,
        naacGrade: college.naacGrade,
        nirfRank: college.nirfRank,
        established: college.established,
        overview: college.overview,
        imageUrl: `https://api.dicebear.com/8.x/shapes/svg?seed=${slug}`,
        courses: { create: courses },
        placement: {
          create: {
            avgPackage: pData.avgPackage,
            highestPackage: pData.highestPackage,
            placementRate: pData.placementRate,
            topRecruiters: JSON.stringify(pData.topRecruiters),
            year: 2024,
          },
        },
      },
    });
    console.log(`  → ${college.name}`);
  }

  console.log(`\n✅ Seeded ${colleges.length} colleges successfully`);
}

main()
  .then(() => seedCommunities())
  .catch(console.error)
  .finally(() => prisma.$disconnect());

const communities = [
  { slug: "cse", subject: "Computer Science & Engineering", description: "Discuss CS programs, coding interviews, placements, and college choices for CSE/IT aspirants.", icon: "💻" },
  { slug: "mba", subject: "MBA & Management", description: "CAT prep, B-school comparisons, placements, and everything about MBA admissions in India.", icon: "📊" },
  { slug: "medical", subject: "Medical & MBBS", description: "NEET guidance, medical college reviews, MBBS vs BDS, and healthcare career discussions.", icon: "🏥" },
  { slug: "mechanical", subject: "Mechanical Engineering", description: "Core companies, GATE prep, M.Tech admissions, and mechanical engineering career paths.", icon: "⚙️" },
  { slug: "law", subject: "Law & LLB", description: "CLAT prep, top NLUs, law school experiences, and legal career opportunities.", icon: "⚖️" },
  { slug: "design", subject: "Design & Architecture", description: "NID, NIFT, SPA — entrance exams, portfolio tips, and creative career guidance.", icon: "🎨" },
  { slug: "data-science", subject: "Data Science & AI", description: "ML, AI, data science courses, college programs, and breaking into the field.", icon: "🤖" },
  { slug: "civil", subject: "Civil Engineering", description: "GATE civil, government jobs, PSU placements, and infrastructure career discussions.", icon: "🏗️" },
];

const sampleQuestions: Record<string, { authorName: string; title: string; body: string; answers: { authorName: string; body: string }[] }[]> = {
  cse: [
    {
      authorName: "Arjun Sharma",
      title: "IIT Bombay CSE vs BITS Pilani CS — which for placements?",
      body: "I have IIT Bombay CSE (JEE rank 312) and BITS Pilani CS option. My goal is a product role at a top tech company. Which would you choose and why?",
      answers: [
        { authorName: "Priya K", body: "IIT Bombay hands down for top product companies. Google, Meta, Uber all recruit heavily there. The peer network alone is worth it." },
        { authorName: "Rahul M", body: "Both are excellent. IIT Bombay has a slight edge for dream companies but BITS has the PS-2 advantage — you can intern at companies of your choice in your final year which is huge." },
      ],
    },
    {
      authorName: "Sneha Patel",
      title: "Is a 9.2 CGPA from a Tier-2 NIT enough for product companies?",
      body: "Studying at NIT Jaipur, 6th semester, 9.2 CGPA. I've been grinding DSA for 8 months (450+ LeetCode). What are my realistic chances at Amazon/Microsoft?",
      answers: [
        { authorName: "Vikram B", body: "Very strong profile honestly. Amazon doesn't filter hard on college tier — the OA and system design rounds are what matter. Keep grinding and apply." },
      ],
    },
  ],
  mba: [
    {
      authorName: "Neha Gupta",
      title: "CAT 99 percentile — IIM A/B/C or ISB?",
      body: "Scored 99.2 in CAT. 5 years work experience in consulting. Should I go IIM ABC or wait for ISB's one-year MBA? Cost vs brand vs network — help me think this through.",
      answers: [
        { authorName: "Rohit S", body: "With 5 years exp ISB's one-year actually makes more sense — you lose less salary, the alumni network is incredible, and for consulting laterals it's equally respected." },
        { authorName: "Aditi R", body: "IIM A if you get it. The 2-year program gives you time to pivot industries if needed. ISB is better only if you're committed to your current track." },
      ],
    },
  ],
  "data-science": [
    {
      authorName: "Karan V",
      title: "Which colleges have the best B.Tech Data Science programs in India?",
      body: "Looking at DS/AI undergrad programs. Seen VIT, Manipal, SRM all offer it now. Are these legit or just rebranded CSE? Which NIT/IIT has the best dedicated DS program?",
      answers: [
        { authorName: "Meera J", body: "IIT Hyderabad's B.Tech in AI is genuinely differentiated — it's research-heavy and not just rebranded CSE. For private, VIT's DS program has decent placements but the curriculum is surface-level." },
      ],
    },
  ],
};

async function seedCommunities() {
  await prisma.answer.deleteMany();
  await prisma.question.deleteMany();
  await prisma.community.deleteMany();

  for (const community of communities) {
    const created = await prisma.community.create({ data: community });
    const questions = sampleQuestions[community.slug] || [];
    for (const q of questions) {
      await prisma.question.create({
        data: {
          communityId: created.id,
          authorName: q.authorName,
          title: q.title,
          body: q.body,
          answers: {
            create: q.answers.map((a) => ({ authorName: a.authorName, body: a.body })),
          },
        },
      });
    }
    console.log(`  → Community: ${community.subject}`);
  }
  console.log(`✅ Seeded ${communities.length} communities`);
}

// seedCommunities().catch(console.error);
