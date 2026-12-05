const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
toggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(isOpen));
});
document.querySelectorAll('.main-nav a').forEach((link) => link.addEventListener('click', () => nav.classList.remove('open')));

const sidebarToggle = document.querySelector('.sidebar-toggle');
sidebarToggle?.addEventListener('click', () => {
  const isCollapsed = document.body.classList.toggle('sidebar-collapsed');
  sidebarToggle.setAttribute('aria-expanded', String(!isCollapsed));
  sidebarToggle.textContent = isCollapsed ? 'Open sidebar' : 'Close sidebar';
});

const pageRoot = document.querySelector('main');
const pageKey = `classroom-plan:${location.pathname}`;
const savedPage = localStorage.getItem(pageKey);
if (pageRoot && savedPage) pageRoot.innerHTML = savedPage;

const editBar = document.createElement('div');
editBar.className = 'edit-bar';
editBar.innerHTML = '<button class="edit-toggle" type="button">Edit page</button><button class="edit-save" type="button" hidden>Save changes</button><button class="edit-image" type="button" hidden>Change header picture</button><button class="edit-reset" type="button" hidden>Reset page</button><input class="edit-file" type="file" accept="image/*" hidden>';
document.body.appendChild(editBar);

const editToggle = editBar.querySelector('.edit-toggle');
const editSave = editBar.querySelector('.edit-save');
const editImage = editBar.querySelector('.edit-image');
const editReset = editBar.querySelector('.edit-reset');
const editFile = editBar.querySelector('.edit-file');
const editableSelectors = 'main h1, main h2, main h3, main p, main li';

function setEditing(isEditing) {
  document.body.classList.toggle('editing', isEditing);
  pageRoot?.querySelectorAll(editableSelectors).forEach((element) => {
    element.contentEditable = String(isEditing);
    element.spellcheck = isEditing;
  });
  editToggle.hidden = isEditing;
  editSave.hidden = !isEditing;
  editImage.hidden = !isEditing;
  editReset.hidden = !isEditing;
}

editToggle.addEventListener('click', () => setEditing(true));
editSave.addEventListener('click', () => {
  if (pageRoot) localStorage.setItem(pageKey, pageRoot.innerHTML);
  setEditing(false);
});
pageRoot?.addEventListener('input', () => {
  if (document.body.classList.contains('editing')) localStorage.setItem(pageKey, pageRoot.innerHTML);
});
editReset.addEventListener('click', () => {
  if (confirm('Reset this page to the original wording and layout?')) {
    localStorage.removeItem(pageKey);
    location.reload();
  }
});
editImage.addEventListener('click', () => editFile.click());
editFile.addEventListener('change', () => {
  const file = editFile.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.addEventListener('load', () => {
    const image = String(reader.result);
    document.body.style.setProperty('--custom-header-image', `url("${image}")`);
    localStorage.setItem(`${pageKey}:header-image`, image);
  });
  reader.readAsDataURL(file);
});
const savedImage = localStorage.getItem(`${pageKey}:header-image`);
if (savedImage) document.body.style.setProperty('--custom-header-image', `url("${savedImage}")`);

function addPlanResources(page, items) {
  if (!location.pathname.endsWith(page)) return;
  if (!document.body || !document.querySelector('main')) {
    document.addEventListener('DOMContentLoaded', () => addPlanResources(page, items), { once: true });
    return;
  }
  const heading = [...document.querySelectorAll('main h1, main h2, main h3, main h4')].find(el => /^\s*(supporting\s+)?resources\s*$/i.test(el.textContent || ''));
  let article = heading?.closest('article, section') || heading?.parentElement;
  const oldList = article?.querySelector('.filled-list');
  if (oldList) oldList.remove();
  if (!article) {
    article = document.createElement('section');
    article.className = 'content-section resources-section';
    document.querySelector('main')?.appendChild(article);
  }
  if (!article.querySelector('h2, h3')) article.innerHTML = '<h2>Resources</h2>';
  const list = document.createElement('ul');
  list.className = 'filled-list';
  list.innerHTML = items.map(item => `<li>${item}</li>`).join('');
  const note = article.querySelector('p');
  if (note) note.textContent = 'These resources helped me connect my plan to research, course learning, and classroom practice.';
  article.appendChild(list);
  list.querySelectorAll('a[href]').forEach(link => {
    const url = document.createElement('div');
    url.className = 'resource-url';
    url.innerHTML = `<span>Link: </span><a href="${link.href}" target="_blank" rel="noopener">${link.href}</a>`;
    link.closest('li')?.appendChild(url);
  });
}

// Keep the Resources areas limited to public websites rather than submitted class files.
document.querySelectorAll('.filled-list li').forEach(item => {
  if (/course|class assignment|lost at school|acting out cycle|loom|reading insight|teacher practice card|untitled document|practicum challenge/i.test(item.textContent || '')) item.remove();
});

// Light proofreading for common spelling and grammar errors in the existing page text.
(function proofreadVisibleText() {
  if (!document.body) {
    document.addEventListener('DOMContentLoaded', proofreadVisibleText, { once: true });
    return;
  }
  const replacements = [
    [/discusiion/gi, 'discussion'], [/explicitely/gi, 'explicitly'], [/immideatly/gi, 'immediately'],
    [/reqard/gi, 'reward'], [/genrally/gi, 'generally'], [/routing/gi, 'routine'],
    [/transiions/gi, 'transitions'], [/necomes/gi, 'becomes'], [/npisey/gi, 'noisy'],
    [/envolved/gi, 'involved'], [/ans sharpen/gi, 'and sharpen'], [/their are/gi, 'there are'],
    [/students' workshop over/gi, 'students trip over'], [/when it is appropriately needed/gi, 'when it is needed'],
    [/feel save/gi, 'feel safe'], [/more farely/gi, 'more fairly'], [/towards/gi, 'toward']
  ];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => replacements.forEach(([pattern, replacement]) => {
    node.nodeValue = node.nodeValue.replace(pattern, replacement);
  }));
})();

// Final presentation mode: remove editing controls and use an auto-hiding sidebar.
(function enablePresentationMode() {
  if (!document.body) {
    document.addEventListener('DOMContentLoaded', enablePresentationMode, { once: true });
    return;
  }
  const removeEditingControls = () => {
    document.querySelectorAll('button, a, [role="button"], [class*="edit" i], [id*="edit" i], .edit-bar, .edit-toolbar, .edit-controls').forEach(el => {
      const label = `${el.textContent || ''} ${el.getAttribute('aria-label') || ''}`.toLowerCase();
      if (/edit page|save changes|change header picture|reset page|change picture/.test(label) || /edit-bar|edit-toolbar|edit-controls/.test(el.className || '') || el.matches('[class*="edit" i], [id*="edit" i]')) {
        el.remove();
      }
    });
    document.querySelectorAll('[contenteditable="true"]').forEach(el => el.removeAttribute('contenteditable'));
  };
  removeEditingControls();
  new MutationObserver(removeEditingControls).observe(document.body, { childList: true, subtree: true });

  const sidebar = document.querySelector('.sidebar, #sidebar, aside.sidebar');
  if (sidebar) {
    const closeButton = sidebar.querySelector('button[aria-label*="close" i], button[title*="close" i], .sidebar-close, .sidebar-toggle');
    if (closeButton) closeButton.remove();
    sidebar.classList.add('auto-hide-sidebar');
    sidebar.addEventListener('mouseenter', () => sidebar.classList.remove('sidebar-collapsed'));
    sidebar.addEventListener('mouseleave', () => sidebar.classList.add('sidebar-collapsed'));
  }

  document.querySelectorAll('figcaption, .image-caption, .image-label, .picture-caption, .photo-caption').forEach(el => el.remove());
})();

addPlanResources('accountability.html', [
  `<a href="https://ies.ed.gov/ncee/WWC/PracticeGuide/31/i" target="_blank" rel="noopener">Teacher-Delivered Behavioral Interventions in Grades K–5 — What Works Clearinghouse</a> — This website is helpful because it shows how to teach expectations, support predictable routines, use praise and feedback, and respond consistently to student behavior.`,
  `<a href="https://ies.ed.gov/ncee/WWC/PracticeGuide/4" target="_blank" rel="noopener">Reducing Behavior Problems in the Elementary School Classroom — What Works Clearinghouse</a> — This is a really good website because it helps guide and support prevention through positive teacher-student relationships and family relationships.`,
  `<a href="https://iris.peabody.vanderbilt.edu/module/beh2-sec/" target="_blank" rel="noopener">Behavior Management: Consequences — The IRIS Center</a> — This resource was helpful because it helped me think more about how consequences should be fair and logical instead of only relying on punishment.`,
  `<a href="https://iris.peabody.vanderbilt.edu/module/beh1/cresource/q2/p08/" target="_blank" rel="noopener">Developing a Comprehensive Behavior Management Plan — The IRIS Center</a> — This resource is also helpful because it can help us create clear expectations, teach routines, reinforce behavior, and use a plan more consistently.`,
  `<a href="https://www.pbis.org/pbis/what-is-pbis" target="_blank" rel="noopener">What Is PBIS? — Center on PBIS</a> — This website is good because it connects classroom systems and practices with student outcomes and supports proactive behavior.`,
  `<a href="https://iris.peabody.vanderbilt.edu/module/beh1/cresource/q2/p05/" target="_blank" rel="noopener">Create a Positive Climate — The IRIS Center</a> — This website is really good because it supports communication, praise, student voice, and family contact as parts of a behavior-support system.`
]);

addPlanResources('environment.html', [
  `<a href="https://ies.ed.gov/ncee/WWC/PracticeGuide/31/i" target="_blank" rel="noopener">Teacher-Delivered Behavioral Interventions in Grades K–5 — What Works Clearinghouse</a> — This website is helpful because it shows how to teach expectations, support predictable routines, use praise and feedback, and respond consistently to student behavior.`,
  `<a href="https://casel.org/fundamentals-of-sel/what--is-the-casel-framework/" target="_blank" rel="noopener">What Is the CASEL Framework?</a> — This framework supports cooperative learning, student voice, belonging in the classroom, a safe classroom environment, and safe relationships.`,
  `<a href="https://iris.peabody.vanderbilt.edu/module/beh1/cresource/q2/p05/" target="_blank" rel="noopener">Create a Positive Climate — The IRIS Center</a> — This website is really good because it supports communication, praise, student voice, and family contact as parts of a behavior-support system.`,
  `<a href="https://www.pbis.org/pbis/what-is-pbis" target="_blank" rel="noopener">What Is PBIS? — Center on PBIS</a> — This website is good because it connects classroom systems and practices with student outcomes and supports proactive behavior.`
]);

addPlanResources('saviors-way.html', [
  `<a href="https://www.churchofjesuschrist.org/study/manual/teaching-in-the-saviors-way-2022/07-part-2/08-love-those-you-teach?lang=eng" target="_blank" rel="noopener">Teaching in the Savior’s Way: Love Those You Teach</a> — I love this website because it shows us how we as teachers should love those we are teaching the way that Christ did.`,
  `<a href="https://www.churchofjesuschrist.org/study/manual/teaching-in-the-saviors-way-2022/01-introduction/03a-overview-of-christlike-teaching?lang=eng" target="_blank" rel="noopener">Overview of Christlike Teaching</a> — This website is good because it can help learners recognize the Lord’s love, power, and mercy.`,
  `<a href="https://www.churchofjesuschrist.org/study/manual/teaching-in-the-saviors-way-2022?lang=eng" target="_blank" rel="noopener">Teaching in the Savior’s Way: For All Who Teach</a> — This manual is great because it provides principles for teaching as Christ did.`,
  `<a href="https://www.churchofjesuschrist.org/study/manual/teaching-in-the-saviors-way-2022/04-part-1/06-help-learners-come-unto-christ?lang=eng" target="_blank" rel="noopener">Help Learners Come unto Jesus Christ</a> — This resource can help learners feel the Savior’s love, power, and mercy.`
]);

setTimeout(() => {
  if (location.pathname.endsWith('relationships.html')) {
    document.querySelectorAll('.filled-list').forEach(list => {
      [...list.querySelectorAll(':scope > li')].slice(4).forEach(item => item.remove());
    });
  }
  document.querySelectorAll('.filled-list li a[href]').forEach(link => {
    const item = link.closest('li');
    if (!item || item.querySelector('.resource-url')) return;
    const url = document.createElement('div');
    url.className = 'resource-url';
    url.innerHTML = `<span>Link: </span><a href="${link.href}" target="_blank" rel="noopener">${link.href}</a>`;
    item.appendChild(url);
  });
}, 100);

if (location.pathname.endsWith('saviors-way.html')) {
  const main = document.querySelector('main');
  if (main && !main.querySelector('.personal-reflection-section')) {
    const section = document.createElement('section');
    section.className = 'content-section personal-reflection-section';
    section.innerHTML = `<h2>My Personal Reflection</h2>
      <p>Loving as the Savior did is the most important quality to me because every student should feel loved and know that they can trust their teacher. Creating an environment where students feel loved matters because we do not always know what they may be experiencing outside of the classroom.</p>
      <h3>Supporting Students When They Struggle</h3><p>When a student is struggling, I will show patience and love by helping when support is needed and giving the student space to take time to recover if things become too overwhelming.</p>
      <h3>Correcting Students With Encouragement</h3><p>When I correct a student, I want them to know that I see their progress and that they are doing a great job. I will encourage them to try again so they can keep going and continue learning.</p>
      <h3>Meeting Different Needs Fairly</h3><p>When a student has different needs, I will provide the support that student needs while also treating the other students fairly. When appropriate, I will give other students similar opportunities and choices so that everyone feels included.</p>
      <h3>Working With Families</h3><p>When working with families, I will show my love for their students by communicating in a caring way and sharing what I appreciate about their child. When there is a concern I need to discuss, I will communicate it respectfully and focus on how we can support the student together.</p>
      <h3>Working With Other Teachers</h3><p>I will show this love when talking with other teachers by protecting students’ dignity, sharing only appropriate information when it is needed, and speaking about students in a caring and respectful way.</p>
      <h3>Connection to Classroom Management</h3><p>When I look at the Savior’s example, I see that He is loving toward everyone, no matter what they are dealing with. He is patient and continues to love people for who they are. Following this example will help me remain patient, take time to understand my students’ needs, and help them in the best way I can.</p>
      <p>I hope my students will feel safe, loved, and able to trust me as their teacher. I want them to feel comfortable participating in the classroom and to understand that it is okay to make mistakes. Mistakes will not change how I feel about them, and I will encourage them to keep trying.</p>
      <h2>Resources</h2><ul class="filled-list"><li><a href="https://www.churchofjesuschrist.org/study/manual/teaching-in-the-saviors-way-2022/07-part-2/08-love-those-you-teach?lang=eng" target="_blank" rel="noopener">Teaching in the Savior’s Way: Love Those You Teach</a> — This resource teaches that love should motivate our teaching. It encourages teachers to see learners as God sees them, learn about their circumstances and needs, create a safe environment, and help every learner feel valued.</li></ul>`;
    main.appendChild(section);
  }
}

if (location.pathname.endsWith('relationships.html')) {
    const resourceArticle = [...document.querySelectorAll('main article')].find(article => article.textContent.includes('Resources'));
    if (resourceArticle && !resourceArticle.querySelector('.filled-list')) {
      resourceArticle.innerHTML = `<h2>Resources</h2><p>These resources helped me connect my relationship-building strategies to research and classroom practice.</p><ul class="filled-list">
        <li><a href="https://ies.ed.gov/sites/default/files/rel-northwest/document/2026/08/RELNW_Developing_Positive_Relationships_Practice_Brief.pdf" target="_blank" rel="noopener">Developing Positive Relationships — Institute of Education Sciences</a> — This website is good because it shows us that there is a practice brief that gives examples such as positive greetings, regular check-ins, and one-on-one time.</li>
        <li><a href="https://casel.org/fundamentals-of-sel/what--is-the-casel-framework/" target="_blank" rel="noopener">What Is the CASEL Framework?</a> — This resource is great because it explains that social and emotional learning is important and that caring relationships, student voice, cooperative learning, and explicit SEL instruction are supportive for students.</li>
        <li><a href="https://developingchild.harvard.edu/key-concept/serve-and-return/" target="_blank" rel="noopener">Serve and Return — Center on the Developing Child at Harvard University</a> — This is a great website because it explains how responsive back-and-forth interactions can support children’s development, learning, and relationships.</li>
        <li><a href="https://www.cdc.gov/healthyyouth/parent-resources/parent-engagement/index.htm" target="_blank" rel="noopener">Parent Engagement in Schools — CDC</a> — This is a great resource because it shows how families can be engaged with school staff and involved in knowing what is going on with their student at school.</li>
        <li><a href="https://ies.ed.gov/ncee/WWC/PracticeGuide/4" target="_blank" rel="noopener">Reducing Behavior Problems in the Elementary School Classroom — What Works Clearinghouse</a> — This guide connects positive teacher-student interactions, family partnerships, classroom supports, and student engagement to behavior support.</li>
        <li><a href="https://iris.peabody.vanderbilt.edu/module/beh1/cresource/q2/p05/" target="_blank" rel="noopener">Create a Positive Climate — The IRIS Center</a> — This resource emphasizes communication, praise, family contact, student voice, and choice when creating a positive classroom climate.</li>
        <li><a href="https://www.loom.com/share/c649b5e52de94fd6a3571e54c144d413?sid=ab7080ea-373a-4f30-af95-972819007ba6" target="_blank" rel="noopener">Course Loom Notes</a> — This class resource connects relationship-building, classroom routines, and student support to the practices I plan to use.</li>
      </ul>`;
    }
  const familySection = [...document.querySelectorAll('main article')].find((article) => article.querySelector('h2')?.textContent.includes('Family partnerships'));
  const familyList = familySection?.querySelector('ul');
  if (familyList && !familyList.querySelector('.family-progress-note')) {
    const familyNote = document.createElement('li');
    familyNote.className = 'family-progress-note';
    familyNote.innerHTML = '<strong>Share student progress.</strong><br>I will send positive notes so parents can see their child’s progress.';
    familyList.appendChild(familyNote);
  }
  const grid = document.querySelector('.blank-grid');
  if (grid && !grid.querySelector('.conflict-repair-section')) {
    const article = document.createElement('article');
    article.className = 'blank-block full conflict-repair-section';
    article.innerHTML = '<h2>Conflict repair</h2><p>How students will repair disagreements respectfully</p><ul class="filled-list"><li><strong>Repair conflicts respectfully.</strong><br>I will give students time to calm down when they are upset. I will talk to each student privately and help guide them to talk through what happened calmly. I will have the students explain what happened, remind them to use respectful words and listen to each other, and ask what they can do to help fix the problem. They may apologize, repair the situation, or practice the expected behavior. Then they can return to the group without being embarrassed.</li></ul>';
    const resources = [...grid.querySelectorAll('article')].find((item) => item.querySelector('h2')?.textContent.includes('Supporting resources'));
    grid.insertBefore(article, resources || null);
  }
}
