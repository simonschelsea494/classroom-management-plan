(function () {
  if (!location.pathname.endsWith('saviors-way.html')) return;
  const main = document.querySelector('main');
  if (!main || main.querySelector('.personal-reflection-section')) return;
  const section = document.createElement('section');
  section.className = 'content-section personal-reflection-section';
  section.innerHTML = `
    <h2>My Personal Reflection</h2>
    <p>Loving as the Savior did is the most important to me because each student should feel loved and feel like they can trust their teacher. Having an environment where they feel loved is important also because you never know where they come from.</p>
    <h3>Supporting Students When They Struggle</h3>
    <p>When a student is struggling, I will show patience and love by helping them when it is appropriately needed and also giving them some space to take some time to recover if some things get too much for them.</p>
    <h3>Correcting Students With Encouragement</h3>
    <p>When I am correcting a student, I want to let them know that I see their progress and they are doing a great job. We will try again so we can keep going and keep learning.</p>
    <h3>Meeting Different Needs Fairly</h3>
    <p>When there is a student that has different needs, I will also treat the other students fairly by allowing them to do some similar things that I give them to do.</p>
    <h3>Working With Families</h3>
    <p>When working with families, I want to show my love for the students, so I will communicate with them in a loving way and share what I love about their students. When there is something I need to tell them, I will communicate it with them in a good way.</p>
    <h3>Working With Other Teachers</h3>
    <p>I will show this love when talking to other teachers by keeping their dignity safe and only sharing the appropriate things when needed. I will also share it in a loving way.</p>
    <h3>Connection to Classroom Management</h3>
    <p>When I look at the Savior’s example, I see that He is loving toward all no matter what they are dealing with. He is patient and still loves them for who they are. With this example, I will be patient and take the time to appropriately meet the needs of my students and help them the best that I can.</p>
    <p>I hope that my students will feel safe and loved and feel like they can trust me as a teacher and are willing to do things to be involved in the classroom. I also want them to feel like it is okay to mess up. We all make mistakes, and it will not change how I feel about them. I want them to keep trying.</p>
  `;
  main.appendChild(section);
})();
