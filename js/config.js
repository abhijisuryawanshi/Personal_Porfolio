/* ==========================================================================
   config.js: your details in one place. Edit the text between the quotes,
   save, and refresh the page.

   Links:  - still containing YOUR_USERNAME: clicking says it isn't added yet
           - left empty (''): the link is hidden from the site
   ========================================================================== */
const SITE_CONFIG = {
  // ---------- About you ----------
  name: 'Abhijit Suryawanshi',
  initials: 'AS',                          // logo, loader and photo placeholder
  location: 'Bangalore, India',
  availability: 'Open to Opportunities',   // badge on the photo; '' hides it

  // ---------- Current job ----------
  // Shown beside your photo in About. Your work history is in index.html (Experience section).
  jobTitle: 'Software Engineer',
  company: 'Energy Exemplar',

  // Roles typed out one after another in the hero
  typedRoles: ['Full-Stack Developer', 'Backend Engineer', 'Agentic AI Engineer', 'Software Engineer'],

  // ---------- Contact and profiles ----------
  email: 'your.email@example.com',
  links: {
    github: 'https://github.com/YOUR_USERNAME',
    linkedin: 'https://www.linkedin.com/in/YOUR_USERNAME',
    leetcode: 'https://leetcode.com/u/YOUR_USERNAME',
    codechef: 'https://www.codechef.com/users/YOUR_USERNAME',
    codeforces: 'https://codeforces.com/profile/YOUR_USERNAME'
  },

  // ---------- Files ----------
  photo: 'assets/images/profile.jpg',
  resume: 'assets/resume.pdf',
  resumeDownloadName: 'Abhijit-Suryawanshi-Resume.pdf',

  // ---------- Contact form ----------
  // Optional: a form service URL (for example Formspree) that accepts JSON POSTs.
  // Leave empty to open the visitor's email app instead.
  formEndpoint: ''
};
