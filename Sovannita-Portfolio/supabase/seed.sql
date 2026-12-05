-- seed.sql
-- Initial published portfolio data matching design-reference/WEB.pdf

-- 1. Profile
INSERT INTO public.profiles (
  id, brand_name, brand_subtitle, hero_title_top, hero_title_bottom, hero_highlight,
  availability_text, is_available, location_text, location_subtitle, hero_bio,
  about_paragraphs, avatar_url, resume_url, direct_email, telegram_handle, telegram_url, status
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Sovannita Touch',
  'FULL-STACK WEB DEV',
  'Turning Ideas',
  'Into Software',
  'Web & Mobile Apps',
  'Available for Hire',
  true,
  'Phnom Penh, Cambodia',
  'St. 150, Tuek L''ak 1, Tuol Kouk, Phnom Penh',
  'Hello! I''m Touch Sovannita, a passionate software developer from Cambodia. I transform complex ideas into clean, reliable, and user-friendly software using Spring Boot, Flutter, Python, and React.',
  ARRAY[
    'I am a fourth-year Management Information Systems (MIS) student with a strong passion for web development and building modern, responsive, and user-friendly applications. I have developed a solid foundation in frontend and backend development through academic learning and hands on projects, working with technologies such as HTML, CSS, JavaScript, Bootstrap, Angular, PHP, Laravel, Node.js, and WordPress, as well as database management using MySQL and MongoDB.',
    'I am passionate about problem-solving, exploring new technologies, and transforming ideas into practical digital solutions. With a strong willingness to learn, adaptability, and a commitment to writing clean and maintainable code, I am seeking an opportunity as an Intern or Junior Web Developer where I can apply my technical knowledge, contribute to real-world projects, and grow as a professional developer.'
  ],
  NULL,
  '#resume-placeholder',
  'sovannita188780@gmail.com',
  '@mcdonalddeu',
  'https://t.me/mcdonalddeu',
  'published'
) ON CONFLICT (id) DO NOTHING;

-- 2. Social Links
INSERT INTO public.social_links (id, platform, label, url, placement, display_order, status) VALUES
  ('10000000-0000-0000-0000-000000000001', 'github', 'GitHub', 'https://github.com/m0ohwwa', 'both', 1, 'published'),
  ('10000000-0000-0000-0000-000000000002', 'spotify', 'Spotify', 'https://open.spotify.com/user/31sj6qilthrxosnupbydd2auvnuq', 'both', 2, 'published'),
  ('10000000-0000-0000-0000-000000000003', 'instagram', 'Instagram', 'https://www.instagram.com/kkgum_/', 'both', 3, 'published'),
  ('10000000-0000-0000-0000-000000000004', 'facebook', 'Facebook', 'https://web.facebook.com/mcdonalddeu', 'both', 4, 'published')
ON CONFLICT (id) DO NOTHING;

-- 3. Languages
INSERT INTO public.languages (id, name, subtitle, badge_label, proficiency_label, percentage, description, display_order, status) VALUES
  ('20000000-0000-0000-0000-000000000001', 'Khmer', NULL, 'Mother Tongue', 'Native Proficiency', 100, 'Native language with complete fluency in verbal communication, reading, writing, and professional collaboration.', 1, 'published'),
  ('20000000-0000-0000-0000-000000000002', 'English', '(English)', 'Intermediate', 'Working Proficiency', 75, 'Able to read technical documentation, write code specifications, communicate in developer teams, and engage in professional conversations.', 2, 'published')
ON CONFLICT (id) DO NOTHING;

-- 4. Education
INSERT INTO public.education (id, institution, degree, period_label, status_text, focus_title, focus_points, tags_title, tags, display_order, status) VALUES
  (
    '30000000-0000-0000-0000-000000000001',
    'SETEC Institute',
    'Bachelor Degree in Management Information System (MIS)',
    '2026 (Expected)',
    'Status: In Progress (Expected Graduation 2026)',
    'ACADEMIC FOCUS AREAS:',
    ARRAY[
      'Focus on Software Engineering, Database Systems, Systems Analysis, and Management Information Systems.',
      'Hands on practical coursework in Java OOP, Database Administration, Web Architecture, and Mobile Computing.',
      'Active participant in academic software engineering teams and practical project development.'
    ],
    'Key Coursework:',
    ARRAY['Database Management (SQL)', 'Java OOP Systems', 'System Analysis & Design', 'Web Architecture', 'Network Fundamentals', 'Mobile Development'],
    1,
    'published'
  ),
  (
    '30000000-0000-0000-0000-000000000002',
    'Otapong High School',
    'Upper Secondary Education (BAC II)',
    '2022 - 2023',
    'Status: Completed',
    'ACADEMIC FOUNDATIONS:',
    ARRAY[
      'Successfully completed upper secondary education and passed the National High School Examination (BAC II).',
      'Built a strong foundation in mathematics, logical reasoning, and analytical thinking.',
      'Demonstrate academic discipline, consistent dedication, and problem solving abilities.'
    ],
    'Core Subjects & Strengths:',
    ARRAY['Mathematics', 'Physics', 'Chemistry', 'Khmer Literature', 'English Language', 'Logic & Analytical Reasoning'],
    2,
    'published'
  )
ON CONFLICT (id) DO NOTHING;

-- 5. Certificates
INSERT INTO public.certificates (id, title, issuer, completion_label, description, tags, display_order, status) VALUES
  (
    '40000000-0000-0000-0000-000000000001',
    'Basic & Advance C Programming and Project Course',
    'Etec Center',
    'Completed',
    'Completed in-depth coursework in fundamental and advanced C programming, data structures, algorithm problem solving, pointer logic, and end-of-course project development.',
    ARRAY['C Programming', 'Data Structures', 'Algorithms', 'Pointer Management', 'Console Projects'],
    1,
    'published'
  ),
  (
    '40000000-0000-0000-0000-000000000002',
    'Basic Computer, Networking & Installation',
    'Etec Center',
    'Completed',
    'Completed foundational training in computer hardware, OS installation, network topology setup, IP configuration, cabling, router administration, and hardware troubleshooting.',
    ARRAY['Computer Hardware', 'Networking Basics', 'OS Installation', 'Troubleshooting', 'LAN Setup'],
    2,
    'published'
  )
ON CONFLICT (id) DO NOTHING;

-- 6. Project Categories
INSERT INTO public.project_categories (id, slug, label, display_order, status) VALUES
  ('50000000-0000-0000-0000-000000000001', 'web-1', 'WEB I', 1, 'published'),
  ('50000000-0000-0000-0000-000000000002', 'web-2', 'WEB II', 2, 'published'),
  ('50000000-0000-0000-0000-000000000003', 'wbd-1', 'WBD I', 3, 'published'),
  ('50000000-0000-0000-0000-000000000004', 'wbd-2', 'WBD II', 4, 'published'),
  ('50000000-0000-0000-0000-000000000005', 'web-pj', 'WEB-PJ', 5, 'published'),
  ('50000000-0000-0000-0000-000000000006', 'flask', 'Flask', 6, 'published'),
  ('50000000-0000-0000-0000-000000000007', 'django', 'Django', 7, 'published'),
  ('50000000-0000-0000-0000-000000000008', 'ecommerce', 'Ecommerce Website', 8, 'published')
ON CONFLICT (slug) DO NOTHING;

-- 7. Technologies
INSERT INTO public.technologies (id, name, slug) VALUES
  ('60000000-0000-0000-0000-000000000001', 'HTML5', 'html5'),
  ('60000000-0000-0000-0000-000000000002', 'CSS3', 'css3'),
  ('60000000-0000-0000-0000-000000000003', 'Wordpress', 'wordpress')
ON CONFLICT (slug) DO NOTHING;

-- 8. Sample Projects (WEB I & WEB II from PDF)
INSERT INTO public.projects (id, category_id, title, subtitle, description, architecture_summary, live_url, github_url, display_order, status) VALUES
  ('70000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', 'SETEC Website', 'Responsive Online Presence & Developer Showcase', 'A responsive personal portfolio website that showcases my skills, projects, and experience as a Full-Stack Developer with interactive elements and dark/light mode.', 'Component-based responsive layout with semantic HTML structure and reusable card grids.', '#', '#', 1, 'published'),
  ('70000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000001', 'Map of cambodia', 'Responsive Online Presence & Developer Showcase', 'A responsive personal portfolio website that showcases my skills, projects, and experience as a Full-Stack Developer with interactive elements and dark/light mode.', 'Interactive regional showcase built with structured layout containers.', '#', '#', 2, 'published'),
  ('70000000-0000-0000-0000-000000000003', '50000000-0000-0000-0000-000000000001', 'Student''s Table', 'Responsive Online Presence & Developer Showcase', 'A responsive personal portfolio website that showcases my skills, projects, and experience as a Full-Stack Developer with interactive elements and dark/light mode.', 'Structured tabular data interface designed for readability across viewports.', '#', '#', 3, 'published'),
  ('70000000-0000-0000-0000-000000000004', '50000000-0000-0000-0000-000000000001', 'Drinks menu', 'Responsive Online Presence & Developer Showcase', 'A responsive personal portfolio website that showcases my skills, projects, and experience as a Full-Stack Developer with interactive elements and dark/light mode.', 'Menu showcase layout using CSS Grid/Flexbox cards.', '#', '#', 4, 'published'),
  ('70000000-0000-0000-0000-000000000005', '50000000-0000-0000-0000-000000000002', 'Wordpress Website', 'Responsive Online Presence & Developer Showcase', 'A responsive personal portfolio website that showcases my skills, projects, and experience as a Full-Stack Developer with interactive elements and dark/light mode.', 'WordPress CMS site with custom theme layout and responsive templates.', '#', '#', 1, 'published')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.project_technologies (project_id, technology_id, display_order) VALUES
  ('70000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001', 1),
  ('70000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000002', 2),
  ('70000000-0000-0000-0000-000000000002', '60000000-0000-0000-0000-000000000001', 1),
  ('70000000-0000-0000-0000-000000000002', '60000000-0000-0000-0000-000000000002', 2),
  ('70000000-0000-0000-0000-000000000003', '60000000-0000-0000-0000-000000000001', 1),
  ('70000000-0000-0000-0000-000000000003', '60000000-0000-0000-0000-000000000002', 2),
  ('70000000-0000-0000-0000-000000000004', '60000000-0000-0000-0000-000000000001', 1),
  ('70000000-0000-0000-0000-000000000004', '60000000-0000-0000-0000-000000000002', 2),
  ('70000000-0000-0000-0000-000000000005', '60000000-0000-0000-0000-000000000003', 1)
ON CONFLICT (project_id, technology_id) DO NOTHING;

-- 9. Experiences
INSERT INTO public.experience_categories (slug, label, display_order) VALUES
  ('admin-page', 'Admin page', 1),
  ('it-officer', 'IT Officer', 2),
  ('digital-marketing-assistant', 'Digital marketing assistant', 3),
  ('graphic-designer', 'Graphic Designer', 4),
  ('loading', 'Loading...', 5)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.experiences (id, experience_category_id, role_title, company_name, location, date_range, responsibilities, skills_used, is_loading_card, display_order, status) VALUES
  ('80000000-0000-0000-0000-000000000001', (SELECT id FROM public.experience_categories WHERE slug = 'admin-page'), 'Admin Page Manager', '(Water & Electrical Services)', 'Russey Keo, Phnom Penh, Cambodia', '17/01/24 - 30/08/24', ARRAY['Managed social media operations on Facebook, publishing updates and maintaining brand presence.', 'Handled customer service inquiries, direct messaging, communication, and customer booking coordination.'], ARRAY['Social Media Management', 'Facebook Page Admin', 'Customer Service', 'Online Communication'], false, 1, 'published'),
  ('80000000-0000-0000-0000-000000000002', (SELECT id FROM public.experience_categories WHERE slug = 'it-officer'), 'IT Officer', 'Lady Fashion Online Store', 'Sen Sok, Phnom Penh, Cambodia', '01/02/25 - 30/08/25', ARRAY['Boosted and optimized live streams to maximize organic reach, viewer retention, and audience engagement.', 'Provided end-to-end technical setup and rapid troubleshooting for hardware, audio, and network during live broadcast sessions.'], ARRAY['IT Support', 'Live Stream Optimization', 'Hardware Setup', 'Technical Troubleshooting', 'Broadcast Audio/Video'], false, 2, 'published'),
  ('80000000-0000-0000-0000-000000000003', (SELECT id FROM public.experience_categories WHERE slug = 'digital-marketing-assistant'), 'Digital Marketing Assistant', 'Edson Care', 'Toul kok, Phnom Penh, Cambodia', '05/09/25 - 30/11/25', ARRAY['Managed content creation, copywriting, and structured posting schedules across digital marketing channels.', 'Applied digital advertising strategies to expand brand visibility and customer reach.', 'Executed studio lighting setup, video shooting, professional video editing, and marketing script writing.'], ARRAY['Digital Marketing', 'Content Creation', 'Video Editing', 'Script Writing', 'Lighting & Shooting', 'Digital Advertising'], false, 3, 'published'),
  ('80000000-0000-0000-0000-000000000004', (SELECT id FROM public.experience_categories WHERE slug = 'graphic-designer'), 'Graphic Designer', 'Hongtal Yinshua', 'Chaom Chau 2, Phnom Penh, Cambodia', '16/12/25 - 12/10/26', ARRAY['Assisted in creating professional designs for print materials such as posters, vouchers, calendars, and product labels.', 'Applied industry standards for layout composition, typography hierarchy, and precise color selection for print production.', 'Coordinated proactively with team members and production staff to complete high quality design tasks on schedule.'], ARRAY['Graphic Design', 'Print Layout', 'Typography', 'Color Selection', 'Poster & Label Design', 'Team Coordination'], false, 4, 'published'),
  ('80000000-0000-0000-0000-000000000005', (SELECT id FROM public.experience_categories WHERE slug = 'loading'), 'Hire me', 'to see more', '', '70%', '{}', '{}', true, 5, 'published')
ON CONFLICT (id) DO NOTHING;

-- 10. Skill Categories
INSERT INTO public.skill_categories (id, slug, label, short_label, display_order) VALUES
  ('90000000-0000-0000-0000-000000000001', 'languages', 'Languages', 'LANGUAGES', 1),
  ('90000000-0000-0000-0000-000000000002', 'frontend', 'Frontend', 'FRONTEND', 2),
  ('90000000-0000-0000-0000-000000000003', 'backend', 'Backend', 'BACKEND', 3),
  ('90000000-0000-0000-0000-000000000004', 'database', 'Database', 'DATABASE', 4),
  ('90000000-0000-0000-0000-000000000005', 'mobile', 'Mobile', 'MOBILE', 5),
  ('90000000-0000-0000-0000-000000000006', 'cloud-devops', 'Cloud & DevOps', 'CLOUD', 6),
  ('90000000-0000-0000-0000-000000000007', 'tools', 'Tools', 'TOOLS', 7),
  ('90000000-0000-0000-0000-000000000008', 'version-control', 'Version Control', 'VERSION CONTROL', 8)
ON CONFLICT (slug) DO NOTHING;

-- 11. Sample Skills (Full set can be managed from Admin CMS later)
INSERT INTO public.skills (id, category_id, name, description, percentage, proficiency_level, dot_color, bar_color, has_left_accent, display_order, status) VALUES
  ('a0000000-0000-0000-0000-000000000001', '90000000-0000-0000-0000-000000000001', 'Java', 'Core OOP, Spring Boot APIs, and Android native apps', 85, 'Proficient', '#F97316', 'linear-gradient(90deg, #4F46E5 0%, #06B6D4 100%)', false, 1, 'published'),
  ('a0000000-0000-0000-0000-000000000002', '90000000-0000-0000-0000-000000000001', 'JavaScript', 'ES6+, DOM manipulation, async/await, and modern frameworks', 88, 'Proficient', '#F59E0B', 'linear-gradient(90deg, #4F46E5 0%, #06B6D4 100%)', false, 2, 'published'),
  ('a0000000-0000-0000-0000-000000000003', '90000000-0000-0000-0000-000000000002', 'Tailwind CSS', 'Utility-first responsive layouts, themes, and animations', 90, 'Proficient', '#06B6D4', 'linear-gradient(90deg, #4F46E5 0%, #06B6D4 100%)', false, 1, 'published'),
  ('a0000000-0000-0000-0000-000000000004', '90000000-0000-0000-0000-000000000003', 'Spring Boot', 'Robust Java enterprise REST APIs, Spring Security & MVC', 85, 'Proficient', '#10B981', 'linear-gradient(90deg, #4F46E5 0%, #06B6D4 100%)', false, 1, 'published'),
  ('a0000000-0000-0000-0000-000000000005', '90000000-0000-0000-0000-000000000004', 'PostgreSQL', 'Advanced relational SQL querying, transactions, and performance', 80, 'Intermediate', '#2563EB', 'linear-gradient(90deg, #6366F1 0%, #818CF8 100%)', false, 2, 'published'),
  ('a0000000-0000-0000-0000-000000000006', '90000000-0000-0000-0000-000000000005', 'Flutter', 'State management, custom UI widgets, and cross-platform apps', 88, 'Proficient', '#06B6D4', 'linear-gradient(90deg, #4F46E5 0%, #06B6D4 100%)', false, 1, 'published'),
  ('a0000000-0000-0000-0000-000000000007', '90000000-0000-0000-0000-000000000007', 'VS Code', 'Primary IDEs with debugging, extensions, and code formatting', 92, 'Proficient', '#2563EB', 'linear-gradient(90deg, #06B6D4 0%, #2563EB 100%)', true, 3, 'published'),
  ('a0000000-0000-0000-0000-000000000008', '90000000-0000-0000-0000-000000000008', 'Git', 'Branching, commit history, and merge conflict resolution', 90, 'Proficient', '#F97316', 'linear-gradient(90deg, #EA580C 0%, #F97316 100%)', false, 1, 'published')
ON CONFLICT (id) DO NOTHING;
