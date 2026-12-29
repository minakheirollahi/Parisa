// Replace null image paths with local files (for example, "./assets/cover.jpg").
// Sample audio is an instrumental placeholder. Replace each path with a recording.
window.albumContent = {
  title: "A Little Book of You",
  cover: {
    titleLine: "A Little Book",
    titleAccent: "of You",
    dedication: "For someone very special",
    subtitle: "A collection of little moments & big love",
    photo: { src: null, label: "Your cover photo", caption: "the birthday star" }
  },
  introduction: {
    heading: "Dear Parisa,",
    paragraphs: [
      "[Write a personal opening letter here. A few words about why this little book was made.]",
      "[Tell the birthday person what you hope they feel as they turn these pages.]"
    ],
    signoff: "With love, [Mina and Minu]",
    photo: { src: null, label: "Introduction photo", caption: "a little moment to hold onto" }
  },
  chapters: [
    {
      name: "[Person 01]", relationship: "[Relationship]", theme: "rose", layout: "stack",
      message: "[Add a personal message from this person here. A favourite memory, a little thank you, or something they want to say to the birthday person.]",
      photos: [
        { src: null, label: "Main photo", caption: "[Memory caption]" },
        { src: null, label: "Photo two", caption: "[Caption]" },
        { src: null, label: "Photo three", caption: "[Caption]" }
      ], audio: "./assets/sample-message.wav"
    },
    {
      name: "[Person 02]", relationship: "[Relationship]", theme: "sage", layout: "grid",
      message: "[Add a birthday wish and a personal note from this person here.]",
      photos: [
        { src: null, label: "Main photo", caption: "[Memory caption]" },
        { src: null, label: "Photo two", caption: "[Caption]" },
        { src: null, label: "Photo three", caption: "[Caption]" }
      ], audio: "./assets/sample-message.wav"
    },
    {
      name: "[Person 03]", relationship: "[Relationship]", theme: "honey", layout: "diagonal",
      message: "[Add a short letter or a meaningful detail from this person here.]",
      photos: [
        { src: null, label: "Main photo", caption: "[Memory caption]" },
        { src: null, label: "Photo two", caption: "[Caption]" },
        { src: null, label: "Photo three", caption: "[Caption]" }
      ], audio: "./assets/sample-message.wav"
    },
    {
      name: "[Person 04]", relationship: "[Relationship]", theme: "lilac", layout: "grid",
      message: "[Add a personal message and the birthday wishes from this person here.]",
      photos: [
        { src: null, label: "Main photo", caption: "[Memory caption]" },
        { src: null, label: "Photo two", caption: "[Caption]" },
        { src: null, label: "Photo three", caption: "[Caption]" }
      ], audio: "./assets/sample-message.wav"
    },
    {
      name: "[Person 05]", relationship: "[Relationship]", theme: "rose", layout: "diagonal",
      message: "[Add this person's letter, favorite shared memory, or birthday wish here.]",
      photos: [
        { src: null, label: "Main photo", caption: "[Memory caption]" },
        { src: null, label: "Photo two", caption: "[Caption]" },
        { src: null, label: "Photo three", caption: "[Caption]" }
      ], audio: "./assets/sample-message.wav"
    }
  ],
  final: {
    heading: "Here’s to you.",
    letter: "[Write your final birthday letter here. Leave them with something they can come back to whenever they need a little love.]",
    closing: "Happy birthday, always.",
    photo: { src: null, label: "Final personal photo", caption: "to many more little moments" }
  }
};
