/* Seeds the same starter data as the original database/seed.sql. Safe to re-run (upserts, not inserts). */
import 'dotenv/config';
import connectDB from '../config/db.js';
import Category from '../models/Category.js';
import Course from '../models/Course.js';
import Instructor from '../models/Instructor.js';
import Setting from '../models/Setting.js';
import mongoose from 'mongoose';

const categories = [
  { slug: 'english', name: 'English Courses', description: 'Build spoken and professional English for study, work and daily life.', sortOrder: 1 },
  { slug: 'safety', name: 'Safety Courses', description: 'Workplace health and safety training.', sortOrder: 2 },
  { slug: 'computer-it', name: 'Computer & IT Courses', description: 'Practical computer, design, programming and digital skills.', sortOrder: 3 },
  { slug: 'study-abroad', name: 'Study Abroad Preparation', description: 'Preparation for English proficiency tests and university interviews.', sortOrder: 4 },
];

const coursesByCategory = {
  english: [
    ['spoken-english', 'Spoken English', 'Practise speaking clearly and confidently in everyday and professional situations.'],
    ['special-grammar', 'Special Grammar', 'Strengthen grammar so you can write and speak accurately.'],
    ['business-english-for-the-office', 'Business English for the Office', 'English for workplace communication, meetings, emails and office tasks.'],
    ['special-conversation', 'Special Conversation', 'Guided conversation practice to build fluency and confidence.'],
    ['english-for-professionals', 'English for Professionals', 'English communication skills for working professionals.'],
  ],
  safety: [
    ['nebosh', 'NEBOSH', 'Workplace safety training. Qualification titles and provider details will be confirmed by IPES.'],
    ['osha', 'OSHA', 'Workplace safety training. Qualification titles and provider details will be confirmed by IPES.'],
    ['iosh', 'IOSH', 'Workplace safety training. Qualification titles and provider details will be confirmed by IPES.'],
  ],
  'computer-it': [
    ['basic-computer-skills', 'Basic Computer Skills', 'Start with the essentials of using a computer confidently.'],
    ['ms-office-basic', 'MS Office — Basic', 'Core skills in the MS Office applications.'],
    ['ms-office-advanced', 'MS Office — Advanced', 'Advanced features of the MS Office applications for work and study.'],
    ['graphic-design', 'Graphic Design', 'Learn the fundamentals of designing graphics.'],
    ['python-and-cpp', 'Python and C++', 'Introduction to programming with Python and C++.'],
    ['web-development', 'Web Development', 'Learn to build websites.'],
    ['typing', 'Typing', 'Improve typing speed and accuracy.'],
    ['video-editing', 'Video Editing', 'Learn to edit videos.'],
    ['ai-content-creation', 'AI Content Creation', 'Use AI tools to create content.'],
    ['social-media-monetization', 'Social Media Monetization', 'Understand how social media channels can be monetised.'],
  ],
  'study-abroad': [
    ['ielts', 'IELTS', 'Preparation classes for the IELTS test.'],
    ['oxford-ellt', 'Oxford ELLT', 'Preparation classes for the Oxford ELLT.'],
    ['languagecert-b1', 'LanguageCert B1', 'Preparation classes for LanguageCert B1.'],
    ['languagecert-b2', 'LanguageCert B2', 'Preparation classes for LanguageCert B2.'],
    ['languagecert-c1', 'LanguageCert C1', 'Preparation classes for LanguageCert C1.'],
    ['duolingo-english-test', 'Duolingo English Test', 'Preparation classes for the Duolingo English Test.'],
    ['toefl-ibt', 'TOEFL iBT', 'Preparation classes for TOEFL iBT.'],
    ['university-internal-english-tests', 'University Internal English Tests', 'Preparation for English tests set by universities.'],
    ['credibility-interview-preparation', 'Credibility Interview Preparation', 'Separate preparation service for university credibility interviews.'],
  ],
};

const instructors = [
  {
    name: 'Syed Shahab Ud Din', role: 'CEO and Founder of IPES Peshawar',
    qualifications: 'Master’s in English, Bahauddin Zakariya University, Multan',
    bio: 'Syed Shahab Ud Din is the CEO and Founder of IPES Peshawar and a Lecturer in English at Government Commerce College of Management Sciences, Ghallanai. He is an English proficiency exam preparation and IELTS trainer.',
    subjects: 'English proficiency exam preparation, IELTS', teachingModes: 'Physical and Online',
    photoPath: 'uploads/instructors/shahab.jpg', sortOrder: 1,
  },
  {
    name: 'Dr. Inam Ullah (PhD)', role: 'Professor at Bacha Khan University, Charsadda',
    qualifications: 'PhD in English Linguistics',
    bio: 'Dr. Inam Ullah holds a PhD in English Linguistics, is a Professor at Bacha Khan University, Charsadda, and teaches IELTS.',
    subjects: 'IELTS', teachingModes: 'Physical and Online', photoPath: null, sortOrder: 2,
  },
];

const settings = {
  institute_name: 'Institute for Professional English Studies (IPES)',
  address: 'Near TCS Office, House 2, University Road, Peshawar, Pakistan',
  whatsapp_main: '+92 309 5599544',
  phone_2: '+92 344 5858101',
  email: 'ipes.peshawar@gmail.com',
  tiktok: 'https://www.tiktok.com/@ipes.peshawar',
  facebook: 'https://www.facebook.com/share/1LqbiUmmQe/',
  hours: 'Monday–Saturday|9:00 AM–9:00 PM\nSunday|Closed',
};

async function run() {
  await connectDB();

  const catDocs = {};
  for (const c of categories) {
    catDocs[c.slug] = await Category.findOneAndUpdate({ slug: c.slug }, c, { upsert: true, returnDocument: 'after' });
  }
  console.log(`[seed] ${Object.keys(catDocs).length} categories`);

  let courseCount = 0;
  for (const [catSlug, list] of Object.entries(coursesByCategory)) {
    for (let i = 0; i < list.length; i++) {
      const [slug, name, summary] = list[i];
      await Course.findOneAndUpdate(
        { slug },
        { slug, name, summary, category: catDocs[catSlug]._id, sortOrder: i + 1 },
        { upsert: true, returnDocument: 'after' },
      );
      courseCount += 1;
    }
  }
  console.log(`[seed] ${courseCount} courses`);

  for (const i of instructors) {
    await Instructor.findOneAndUpdate({ name: i.name }, i, { upsert: true, returnDocument: 'after' });
  }
  console.log(`[seed] ${instructors.length} instructors`);

  for (const [key, value] of Object.entries(settings)) {
    await Setting.findOneAndUpdate({ key }, { value }, { upsert: true });
  }
  console.log(`[seed] ${Object.keys(settings).length} settings`);

  await mongoose.disconnect();
  console.log('[seed] done');
}

run().catch((err) => { console.error(err); process.exit(1); });
