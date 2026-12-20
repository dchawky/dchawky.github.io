/* ═══════════════════════════════════════════════════════════════
   TOUT TON CONTENU EST ICI.
   Tu n'as presque jamais besoin de toucher à main.js : modifie ce
   fichier, enregistre, et recharge la page.
   ═══════════════════════════════════════════════════════════════ */
window.PORTFOLIO = {

  /* ───────── Identité ───────── */
  name: 'Anavai Delecheneau',
  role: '3D Character Artist',
  email: 'ton.email@exemple.com',
  available: true,                 // affiche la pastille « Open to work » en bas à gauche
  availableText: 'Open to work',

  socials: [
    { label: 'ArtStation', url: 'https://www.artstation.com/' },
    { label: 'Instagram',  url: 'https://www.instagram.com/' },
    { label: 'LinkedIn',   url: 'https://www.linkedin.com/' },
    { label: 'Sketchfab',  url: 'https://sketchfab.com/' },
  ],

  /* ───────── Vidéos de fond ─────────
     Mets tes vidéos dans le dossier  videos/  (mp4 H.264, sans son, 5 à 15 s en boucle,
     idéalement < 10 Mo chacune, 1280×720 suffit : le fond est assombri et flouté).
     • home      : fond de l'accueil
     • me / character / enviro / print / jam : fond quand on survole ou ouvre la section
     Si un fichier n'existe pas, le site utilise « home », ou le fond animé de couleurs.
     Mets null pour désactiver une vidéo. */
  videos: {
    // L'accueil alterne entre ces vidéos (ajoute-en autant que tu veux). Une section à null reprend celle de l'accueil.
    home:      ['videos/character.mp4', 'videos/jam.mp4'],
    me:        null,
    character: 'videos/character.mp4',
    enviro:    null,
    print:     null,
    jam:       'videos/jam.mp4',
  },


  /* ───────── Section « Me » ───────── */
  about: {
    photo: null,                   // ex: 'images/moi.jpg' (sinon, ton portrait « 3D Artist » de l'accueil est affiché)
    bio: [
      "Hi, I'm Anavai, a 3D artist focused on characters. I sculpt, retopologize, texture and render creatures and people with a lot of personality.",
      "Replace these lines with your own story: your studies, what drives you, what kind of projects you're looking for.",
    ],
    skills:   ['Character sculpting', 'Retopology', 'UV & texturing', 'Stylized & realistic', 'Rendering'],
    software: ['Blender', 'ZBrush', 'Substance Painter', 'Maya', 'Marmoset Toolbag'],
    cv: null,                      // ex: 'cv.pdf' (affiche un bouton « Download CV »)
  },

  /* ───────── Sections de travaux ─────────
     Chaque item peut avoir UN média :
       model : 'vampire.glb'            → lecteur 3D interactif (model-viewer)
       video : 'videos/turntable.mp4'   → vidéo (lue au survol)
       image : 'images/mon-rendu.jpg'   → image (cliquable en grand)
     Sans média, une case « à remplir » s'affiche.
     tall: true → carte au format portrait. */
  sections: {

    character: {
      title: 'Character book',
      intro: 'Characters and creatures, from sculpt to final render. Drag the models to rotate them.',
      items: [
        { title: 'Vampire',  meta: 'Sculpt · Retopo · Texturing', model: 'vampire.glb' },
        { title: 'Cheetah', meta: 'AOTR · Final render', video: 'videos/character.mp4' },
        { title: 'Character 03', meta: 'Add your description here', image: null, tall: true },
        { title: 'Character 04', meta: 'Add your description here', video: null },
      ],
    },

    enviro: {
      title: 'Enviro book',
      intro: 'Environments and props. Mood, light and storytelling.',
      items: [
        { title: 'Environment 01', meta: 'Add your description here', image: null },
        { title: 'Environment 02', meta: 'Add your description here', image: null },
        { title: 'Environment 03', meta: 'Add your description here', image: null },
      ],
    },

    print: {
      title: 'Print',
      intro: 'Illustrations and printed pieces.',
      items: [
        { title: 'Print 01', meta: 'Add your description here', image: null, tall: true },
        { title: 'Print 02', meta: 'Add your description here', image: null, tall: true },
        { title: 'Print 03', meta: 'Add your description here', image: null, tall: true },
      ],
    },

    jam: {
      title: 'Jam',
      intro: 'Game jams: short, intense, and always a good story.',
      items: [
        // link : page itch.io / projet ; image : aperçu qui suit la souris au survol
        { title: 'The Chronos Weaver', meta: 'Gameplay · Role: 3D artist', year: '2026', link: null, image: null },
        { title: 'Jam name 01', meta: 'Theme · Role: 3D artist · Team of 4', year: '2026', link: 'https://itch.io/', image: null },
        { title: 'Jam name 02', meta: 'Theme · Role: 3D artist · Team of 5', year: '2025', link: 'https://itch.io/', image: null },
        { title: 'Jam name 03', meta: 'Theme · Role: 3D artist · Team of 3', year: '2025', link: 'https://itch.io/', image: null },
      ],
    },
  },
};
