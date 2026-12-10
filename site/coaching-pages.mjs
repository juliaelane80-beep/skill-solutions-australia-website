// V6 SEO landing pages, reached from the Job Seekers service links (not in the main navigation).
// Copy and metadata follow the "V6 developer change list" (27 November 2026), word for word.
import { enquiryHref } from './content.mjs';
import { btn, faqList } from './helpers.mjs';
import { programFaqs, individualFaqs, internationalFaqs } from './faqs.mjs';

const breadcrumb = (current) => `<nav class="ssa-breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li><a href="index.html">Home</a></li>
          <li><a href="job-seekers.html">Job Seekers</a></li>
          <li aria-current="page">${current}</li>
        </ol>
      </nav>`;

/** Hero with a real <img> (alt text, dimensions, responsive WebP, high fetch priority). */
const hero = ({ id, title, intro, cta, image }) => `  <section class="ssa-jobs-hero ssa-hero-centred ssa-hero-img" aria-labelledby="${id}">
    <img class="ssa-hero-photo" src="assets/images/heroes/${image.slug}-${image.large}.webp" srcset="assets/images/heroes/${image.slug}-800.webp 800w, assets/images/heroes/${image.slug}-${image.large}.webp ${image.large}w" sizes="100vw" width="${image.large}" height="${image.height}" alt="${image.alt}" fetchpriority="high" decoding="async">
    <div class="ssa-jobs-wrap">
      ${breadcrumb(title)}
      <h1 id="${id}">${title}</h1>
      ${intro ? `<p class="ssa-jobs-intro">${intro}</p>` : ''}
      <div class="ssa-jobs-actions">
        ${btn('Enquire Now', cta, 'ssa-jobs-explore')}
      </div>
    </div>
  </section>`;

const components = (items, plain = false) => `<ol class="ssa-components${plain ? ' ssa-components--plain' : ''}">
${items.map(([h, p]) => `      <li><h3>${h}</h3><p>${p}</p></li>`).join('\n')}
    </ol>`;

const whySsa = `  <section class="ssa-jobs-benefits" aria-labelledby="why-title">
    <div class="ssa-jobs-wrap ssa-jobs-benefits-inner">
      <h2 id="why-title">Why Skills Solutions Australia?</h2>
      <ul>
        <li><h3>More than 15 years of experience working with Australian employers</h3></li>
        <li><h3>Personalised one-on-one support</h3></li>
        <li><h3>Established industry, higher education and professional relationships</h3></li>
        <li><h3>Practical guidance tailored to your qualifications and aspirations</h3></li>
      </ul>
    </div>
  </section>`;

const moreServices = (skip) => {
  const all = [
    ['career-coaching-internships', 'Job Search, Career Coaching &amp; Internships'],
    ['individual-career-coaching', 'Individual Career Coaching Services'],
    ['international-career-coaching', 'International Career Coaching'],
  ].filter(([slug]) => slug !== skip);
  return `  <section class="ssa-jobs-wrap ssa-coach-section" aria-labelledby="more-title">
    <h2 id="more-title">More ways we can help</h2>
    <p>${all.map(([slug, name]) => `<a href="${slug}.html">${name}</a>`).join(' &middot; ')}</p>
    <p class="ssa-back-link"><a href="job-seekers.html">&larr; Back to Job Seekers</a></p>
  </section>`;
};

const faqSection = (id, title, items, cta, ariaLabel) => `  <section class="ssa-jobs-wrap ssa-coach-section ssa-faqs" aria-labelledby="${id}">
    <h2 id="${id}">${title}</h2>
    ${faqList(items)}
    <p class="ssa-faq-cta">${btn('Enquire Now', cta, '', `aria-label="${ariaLabel}"`)}</p>
  </section>`;

const careerCoachingInternships = {
  file: 'career-coaching-internships.html',
  path: '/career-coaching-internships',
  key: 'career-coaching-internships',
  title: 'Career Coaching & Graduate Internships Australia | SSA',
  description:
    'Develop a targeted job search with personalised career coaching, application support and professional internship opportunities in Australia.',
  cta: enquiryHref('job-search-coaching'),
  heading: 'Job Search, Career Coaching & Internships',
  parent: { name: 'Job Seekers', path: '/job-seekers' },
  service: { type: 'Career coaching and graduate internship placement', audience: 'Graduates, early-career professionals and experienced job seekers' },
  heroImage: { slug: 'career-coaching-internships-australia', large: 1600, height: 819 },
  body: `  <div class="ssa-jobs ssa-coach">
${hero({
  id: 'coach-title',
  title: 'Job Search, Career Coaching &amp; Internships',
  intro:
    'Build your confidence, strengthen your job search and take the next step towards professional employment. Our personalised career coaching and internship programs help graduates, early-career professionals and experienced job seekers navigate the Australian employment market.',
  cta: enquiryHref('job-search-coaching'),
  image: { slug: 'career-coaching-internships-australia', large: 1600, height: 819, alt: 'Four young adults talking beside a waterfront.' },
})}

  <section class="ssa-jobs-wrap ssa-coach-section" aria-labelledby="support-title">
    <h2 id="support-title">Choose the support that suits you</h2>
    <div class="ssa-jobs-services ssa-two">
      <article>
        <h3>Job Search &amp; Career Coaching Program</h3>
        <p>Personalised ongoing support incorporating the seven components below.</p>
        <a class="ssa-button" href="${enquiryHref('job-search-coaching')}" aria-label="Enquire Now about the Job Search and Career Coaching Program">Enquire Now</a>
      </article>
      <article>
        <h3>Internship Placement &amp; Career Coaching Program</h3>
        <p>All seven components combined with a structured professional internship, subject to eligibility and host availability.</p>
        <a class="ssa-button" href="${enquiryHref('internship-coaching')}" aria-label="Enquire Now about the Internship Placement and Career Coaching Program">Enquire Now</a>
      </article>
    </div>
  </section>

  <section class="ssa-jobs-wrap ssa-coach-section" aria-labelledby="included-title">
    <h2 id="included-title">What’s included in our career coaching program?</h2>
    ${components([
      ['Career planning and job search strategy', 'Developing a targeted approach to your job search, identifying suitable career pathways, employers and opportunities aligned with your qualifications, experience and career aspirations.'],
      ['Professional CV development', 'Creating a strong, Australian-standard CV that effectively showcases your technical skills, experience, achievements and transferable capabilities.'],
      ['LinkedIn profile optimisation', 'Strengthening your professional profile, increasing your visibility and building your personal brand within your chosen industry.'],
      ['Job application reviews and feedback', 'Before you submit an application, we personally review your CV, cover letter and selection criteria against the position description and employer requirements. We provide detailed feedback and practical recommendations to strengthen your application, highlight your suitability and improve your chances of being shortlisted for an interview.'],
      ['Interview preparation and mock interviews', 'Preparing you for specific interviews, developing responses to behavioural and competency-based questions, conducting mock interviews and providing personalised feedback to improve your confidence and performance.'],
      ['Professional networking and industry connections', 'Helping you build meaningful industry connections and expand your professional network. Where you have secured an interview with an organisation where we have an established professional relationship, we may make contact where appropriate. We do not provide proactive employer outreach or guarantee employment.'],
      ['Ongoing personalised career guidance and support', 'Providing individual feedback, advice and practical guidance throughout your job search, reviewing your progress and refining your approach to improve your employment prospects.'],
    ])}
  </section>

  <section class="ssa-jobs-wrap ssa-coach-section" aria-labelledby="internship-title">
    <h2 id="internship-title">Internship placement</h2>
    <p>Bridge the gap between qualifications and professional employment through practical industry experience and personalised career coaching.</p>
    <ul class="ssa-bullets">
      <li>Structured professional internship: 12 weeks, three days per week, fully mentored with a structured training plan for Australian workplace exposure and skill development.</li>
      <li>Placement matching based on qualifications, skills and career aspirations, subject to eligibility and host availability.</li>
      <li>Practical workplace experience, industry mentoring and professional networking.</li>
      <li>All seven career coaching components and ongoing transition support.</li>
    </ul>
    <p>Internships do not guarantee subsequent employment.</p>
  </section>

${faqSection('program-faq-title', 'Program FAQs', programFaqs, enquiryHref('job-search-coaching'), 'Enquire Now about career coaching and internships')}

${whySsa}

  <section class="ssa-jobs-wrap ssa-coach-section" aria-labelledby="where-title">
    <h2 id="where-title">Online coaching across Australia</h2>
    <p>Based in Hobart, Tasmania, we provide online coaching across Australia, including all eight capitals, Launceston, Gold Coast, Sunshine Coast, Newcastle, Wollongong, Geelong and regional Australia.</p>
  </section>

${moreServices('career-coaching-internships')}
  </div>`,
};

const individualCareerCoaching = {
  file: 'individual-career-coaching.html',
  path: '/individual-career-coaching',
  key: 'individual-career-coaching',
  title: 'Resume Reviews, Interview & Career Coaching | SSA',
  description:
    'Get personalised CV, LinkedIn, selection criteria, job application and interview support through flexible online career coaching across Australia.',
  cta: enquiryHref('individual-coaching'),
  heading: 'Individual Career Coaching Services',
  parent: { name: 'Job Seekers', path: '/job-seekers' },
  service: { type: 'Individual career coaching, CV review and interview preparation', audience: 'Job seekers across Australia' },
  heroImage: { slug: 'individual-career-coaching-australia', large: 1536, height: 1024 },
  body: `  <div class="ssa-jobs ssa-coach">
${hero({
  id: 'individual-title',
  title: 'Individual Career Coaching Services',
  intro: 'Get personalised CV, LinkedIn, selection criteria, job application and interview support through flexible online career coaching across Australia.',
  cta: enquiryHref('individual-coaching'),
  image: { slug: 'individual-career-coaching-australia', large: 1536, height: 1024, alt: 'Two women reviewing a document together at a desk.' },
})}

  <section class="ssa-jobs-wrap ssa-coach-section" aria-labelledby="personalised-title">
    <h2 id="personalised-title">Personalised support for your next career move</h2>
    <p>Whether you are struggling to secure interviews, preparing for an upcoming interview or looking to improve your professional profile, our individual services provide targeted support tailored to your needs. With more than 15 years of experience working with Australian employers, we understand what organisations look for and how to help you communicate your capabilities.</p>
    ${btn('Enquire Now', enquiryHref('individual-coaching'), '', 'aria-label="Enquire Now about individual career coaching"')}
  </section>

  <section class="ssa-jobs-wrap ssa-coach-section" aria-labelledby="services-title">
    <h2 id="services-title">Individual coaching services</h2>
    ${components(
      [
        ['Individual career coaching', 'Personalised guidance on career planning, job search strategies and navigating the Australian employment market.'],
        ['Professional CV development and reviews', 'Creating a strong, Australian-standard CV that effectively showcases your technical skills, experience, achievements and transferable capabilities.'],
        ['LinkedIn profile optimisation', 'Strengthening your professional profile, increasing your visibility and building your personal brand within your chosen industry.'],
        ['Job application and cover letter reviews', 'Before you submit an application, we personally review your CV, cover letter and selection criteria against the position description and employer requirements. We provide detailed feedback and practical recommendations to strengthen your application, highlight your suitability and improve your chances of being shortlisted for an interview.'],
        ['Selection criteria assistance', 'Guidance on addressing selection criteria for government and private sector opportunities, structuring responses and developing relevant examples.'],
        ['Interview preparation and mock interviews', 'Preparing you for specific interviews, developing responses to behavioural and competency-based questions, conducting mock interviews and providing personalised feedback to improve your confidence and performance.'],
        ['Flexible support', 'Choose the online support you need without committing to a full career coaching program.'],
      ],
      true,
    )}
  </section>

${faqSection('individual-faq-title', 'Individual coaching FAQs', individualFaqs, enquiryHref('individual-coaching'), 'Enquire Now about individual career coaching')}

${whySsa}

  <section class="ssa-jobs-wrap ssa-coach-section" aria-labelledby="where-title">
    <h2 id="where-title">Online coaching across Australia</h2>
    <p>Based in Hobart, Tasmania, we provide online coaching across Australia.</p>
  </section>

${moreServices('individual-career-coaching')}
  </div>`,
};

const internationalCareerCoaching = {
  file: 'international-career-coaching.html',
  path: '/international-career-coaching',
  key: 'international-career-coaching',
  title: 'Find a Job in Australia from Overseas | SSA',
  description:
    'Prepare for your Australian career from overseas with personalised job search coaching, Australian CV guidance and interview preparation.',
  cta: enquiryHref('international-coaching'),
  heading: 'International Career Coaching',
  parent: { name: 'Job Seekers', path: '/job-seekers' },
  service: { type: 'Online career coaching for overseas professionals seeking work in Australia', audience: 'Overseas professionals planning an Australian career' },
  heroImage: { slug: 'international-career-coaching-australia', large: 1600, height: 819 },
  body: `  <div class="ssa-jobs ssa-coach">
${hero({
  id: 'international-title',
  title: 'International Career Coaching',
  intro: 'Prepare for your Australian career from overseas with personalised job search coaching, Australian CV guidance and interview preparation.',
  cta: enquiryHref('international-coaching'),
  image: { slug: 'international-career-coaching-australia', large: 1600, height: 819, alt: 'Career coach taking notes during a video call with Sydney Harbour in the background.' },
})}

  <section class="ssa-jobs-wrap ssa-coach-section" aria-labelledby="prepare-title">
    <h2 id="prepare-title">Prepare for your Australian career</h2>
    <p>Finding employment in Australia from overseas can be challenging, particularly when you are unfamiliar with Australian recruitment processes, workplace culture and employer expectations. Our online International Career Coaching Program helps overseas professionals develop a targeted job search strategy and position their international qualifications, skills and experience.</p>
    ${btn('Enquire Now', enquiryHref('international-coaching'), '', 'aria-label="Enquire Now about international career coaching"')}
  </section>

  <section class="ssa-jobs-wrap ssa-coach-section" aria-labelledby="across-title">
    <h2 id="across-title">Explore career opportunities across Australia</h2>
    <p>Whether you are looking to establish your career in Sydney, Melbourne, Brisbane, Perth, Adelaide, Canberra, Hobart, Darwin or regional Australia, we help you understand the employment market and develop a targeted approach before relocating.</p>
  </section>

  <section class="ssa-jobs-wrap ssa-coach-section" aria-labelledby="international-included-title">
    <h2 id="international-included-title">What’s included in the international program?</h2>
    ${components([
      ['Australian career planning and job search strategy', 'Developing a targeted approach to finding employment in Australia, identifying suitable career pathways, industries, employers and opportunities aligned with your international qualifications, experience and aspirations. We help you understand regional opportunities, recruitment practices and employer expectations.'],
      ['Australian-standard professional CV development', 'Creating a CV tailored to the Australian job market that showcases your international experience, qualifications, technical skills, achievements and transferable capabilities in a format familiar to Australian employers.'],
      ['LinkedIn profile optimisation', 'Strengthening your profile, increasing visibility within the Australian employment market and building your personal brand to connect with Australian employers, recruiters and industry professionals.'],
      ['Australian job application reviews and feedback', 'Before submission, we personally review your CV, cover letter and selection criteria against the position description and Australian employer requirements. We provide detailed feedback to help communicate international experience, demonstrate suitability and improve your chances of being shortlisted.'],
      ['Australian interview preparation and mock interviews', 'Helping you understand Australian interview practices, workplace communication and employer expectations. We prepare you for specific interviews, develop behavioural and competency-based responses, conduct online mock interviews and provide personalised feedback.'],
      ['Professional networking and industry connections', 'Helping you establish Australian professional connections, identify industry associations and develop networking strategies before and after relocating. Where you have secured an interview with an organisation where we have an established professional relationship, we may make contact where appropriate.'],
      ['Ongoing personalised career guidance and support', 'Providing individual feedback, advice and practical guidance throughout your Australian job search, reviewing progress and refining your approach based on employer feedback, market conditions and opportunities.'],
    ])}
  </section>

${faqSection('international-faq-title', 'International coaching FAQs', internationalFaqs, enquiryHref('international-coaching'), 'Enquire Now about international career coaching')}

${whySsa}

${moreServices('international-career-coaching')}
  </div>`,
};

export const coachingPages = [careerCoachingInternships, individualCareerCoaching, internationalCareerCoaching];
