import { goodKidSound } from "./goodKidSound";
import type { TFilm, TShot } from "./types";

function shot(name: string, width: number, height: number, alt: string, focus?: string): TShot {
  return { src: `/creative/good-kid/${name}.webp`, width, height, alt, focus };
}

/**
 * good kid, m.A.A.d city, the fan film. The words are Shashwat's, approved line
 * by line (docs/superpowers/specs/2026-12-24-creative-section-design.md): it is
 * about feeling, not plot, and no thought is said twice.
 */
export const goodKid: TFilm = {
  slug: "good-kid",
  number: "01",
  title: "good kid, m.A.A.d city",
  date: "2026-12-24",
  minutesToRead: 3,
  line: "One good kid, one borrowed car, and two kinds of friends.",
  share: {
    title: "good kid, m.A.A.d city: an animated fan film",
    description: "One good kid, one borrowed car, and two kinds of friends. A 12-minute animated film, and why I chose its songs, its silence and its colour.",
  },
  ask: "Who do you let sit beside you?",
  lede: "One good kid, one borrowed car, and two kinds of friends. I wrote and directed it. Claude drew every frame in code.",
  poster: shot("poster", 1600, 900, "Ro laughing on a yellow side, Curt and Dez on a grey side, and Eli between them, half in colour and half in grey"),
  video: { youtubeId: "c20FuN2qhj4", minutes: 12, seconds: 26 },
  sections: [
    {
      kind: "album",
      title: "Why this album",
      lead: "Kendrick Lamar made *good kid, m.A.A.d city* like a film: one day in Compton, seen by the teenager living it. Under the noise it is about growing up in a place that pulls you every way at once, and finding your way back to yourself.",
      text: "Our spin keeps the streets and the songs, and hands them to two friends, Eli and Ro.",
      shots: [
        shot("barber", 960, 402, "A barbershop with a hand-painted sign"),
        shot("lowrider", 960, 402, "A lowrider hopping in front of a crowd"),
        shot("double-dutch", 960, 402, "Kids skipping double dutch in the street"),
        shot("dominoes", 960, 402, "Three men playing dominoes"),
      ],
      caption: "Before the plot, the neighbourhood.",
    },
    {
      kind: "people",
      title: "Two hands on one shoulder",
      lead: {
        name: "Eli",
        lines: [
          "Compton, 2004. A pen, a pair of headphones, and a kid writing himself into a scene that does not know his name yet.",
          "He hears the music in everything, and the warning in nothing. Hold a door open and he is already inside, finding out later what kind of room it is.",
        ],
        shot: shot("eli", 960, 402, "Eli at his desk with headphones on"),
      },
      say: "One says “I got you.” The other says “you a good kid.” Both sound like love.",
      pair: [
        {
          side: "good",
          label: "The good influence",
          name: "Ro",
          text: "Ro looks at a blank wall and sees tomorrow on it. He paints shopfronts by the gig, and dreams of an agency of his own and a better life for his people. When he looks at Eli, he sees something waiting to be made.",
          shot: shot("ro", 1280, 536, "Ro, in warm colour, smiling at Eli. The subtitle reads: I got you."),
        },
        {
          side: "bad",
          label: "The bad influence",
          name: "Curt and Dez",
          text: "It never feels like being held back. It feels like an arm around you. And slowly you go blind to the good your own life could hold.",
          shot: shot("curt-dez", 809, 506, "Curt and Dez at the car window in dark grey, laughing at being told no"),
        },
      ],
    },
    {
      kind: "songs",
      title: "Why these songs",
      text: "I chose each one for the feeling it leaves in the room. Real is the only one I moved, from near the end to the very first minute.",
      soundLabel: "How loud the film is from start to end, and which parts have a song. No song plays just before the gunshot, after the drive home, or just before the ending.",
      sound: goodKidSound,
      songs: [
        { feeling: "Honesty", song: "Sherane, then Real", at: "0:00", tint: "#a8674c", line: "Warm, and in no hurry. Everything about these people is real, so it had to start here.", shot: shot("honesty", 960, 402, "The COMPTON title over the street in grey") },
        { feeling: "Joy", song: "Bitch, Don’t Kill My Vibe", at: "1:54", tint: "#e39152", line: "Something this light never knows it is about to end.", shot: shot("joy", 960, 364, "Ro and Eli laughing in the car at sunset") },
        { feeling: "Belonging", song: "The Art of Peer Pressure", at: "3:09", tint: "#8f9352", line: "The beat creeps, the way bad decisions do. Nothing snaps. You just keep nodding along.", shot: shot("belonging", 960, 385, "Curt leaning on the car with Dez behind him") },
        { feeling: "Longing", song: "Money Trees", at: "4:44", tint: "#8d7a9b", line: "A thought you have with your eyes half shut. It never tells you which road gets you there.", shot: shot("longing", 960, 402, "Eli in the rear-view mirror twice: once in jail clothes, once with headphones") },
        { feeling: "Dread", song: "good kid", at: "5:56", tint: "#5d6b78", line: "Real fear is not loud. It is your own pulse.", shot: shot("dread", 960, 373, "Ro and Eli waiting in the dark car") },
        { feeling: "Panic", song: "m.A.A.d city", at: "6:58", tint: "#cc4f38", line: "A heart that has run ahead of its body.", shot: shot("panic", 960, 350, "Eli in shock with Curt and Dez shouting behind him") },
        { feeling: "Grief", song: "Sing About Me, I’m Dying of Thirst", at: "8:28", tint: "#9fb4c0", line: "Only the voices are left, the way a room sounds when you have stopped listening.", shot: shot("grief", 960, 358, "Police and an ambulance outside a house, almost all white") },
        { feeling: "Promise", song: "Black Boy Fly", at: "9:04", tint: "#6f9c82", line: "Watching someone from your own streets grow wings.", shot: shot("promise", 960, 350, "Eli at Ro’s portrait, with one yellow sunflower") },
        { feeling: "Pride", song: "Compton", at: "11:32", tint: "#f4b400", line: "I did not want to leave on sadness. This one stands up tall.", shot: shot("pride", 960, 258, "The yellow title on black"), whole: true },
      ],
    },
    {
      kind: "quiet",
      title: "When to turn it down",
      text: "Loud is easy. Most of the feeling is in what we took away.",
      rules: [
        { how: "muffled", name: "Muffled", why: "for distance", text: "Life is happening on the other side of something. You can feel it, but you cannot reach it." },
        { how: "low", name: "Low", why: "for closeness", text: "When two friends really talk, the world turns itself down." },
        { how: "wordless", name: "No words", why: "for respect", text: "There are lyrics you would never play in front of your mother. So we did not." },
        { how: "none", name: "Nothing", why: "for loss", text: "Music tells you how to feel. Some moments should not be told. “It’s okay to have some silence in life.”" },
      ],
    },
    {
      kind: "yellow",
      title: "What yellow means",
      say: "Yellow is sunshine. Everyone has one person who walks in and brings the light with them.",
      lead: "For Eli, that is Ro. They both want out: away from everyone pulling them down, and into something good they made themselves.",
      text: "Ro has already drawn it, with both their names over the door. When everything else goes grey, that yellow stays.",
      shot: shot("agency", 1280, 536, "Ro’s drawing of a shop front. The sign says Eli and Ro, creative agency, with a desk for each of them."),
    },
    {
      kind: "strip",
      title: "Why the colour comes and goes",
      text: "Eli takes his colour from whoever is beside him. This is the whole film in one strip.",
      strip: shot("strip", 1492, 90, "Every half second of the film side by side: grey, warm orange, dark grey, a burst of colour, dark, white, then colour and solid yellow"),
      ends: ["0:00", "12:26"],
      steps: [
        { name: "Grey", text: "A day with no weather in it.", shot: shot("eli", 960, 402, "Eli at his desk with headphones on") },
        { name: "Colour", text: "They meet, and the street remembers its colours.", shot: shot("colour", 1280, 536, "Ro outside in full colour", "0 0") },
        { name: "Dark", text: "The wrong company. The light goes, and Eli goes along with it.", shot: shot("dark", 960, 402, "Four boys in the car at night, in dark grey", "78% 0") },
        { name: "White", text: "Not dark, not bright. This is what numb looks like.", shot: shot("white", 960, 350, "Ro’s mother crying, in white and grey") },
        { name: "Colour again", text: "It starts in an old photo, and it spreads.", shot: shot("colour-again", 960, 350, "A colour photo of Ro and Eli held by a grey hand") },
        { name: "Yellow", text: "Towards the light.", shot: shot("yellow", 1280, 536, "The title in black with yellow pouring down behind it") },
      ],
    },
    {
      kind: "pair",
      title: "Showing less",
      text: "In an early sketch you saw Ro in the flash. Now you see only the light on Eli’s face. The rest is yours to fill in.",
      shots: [
        { ...shot("shot-sketch", 960, 400, "Early sketch: Ro as a black shape in a doorway, in a white flash"), caption: "First sketch" },
        { ...shot("shot-film", 960, 402, "Final frame: a white flash on Eli’s frightened face"), caption: "In the film" },
      ],
    },
    {
      kind: "made",
      title: "How it got made",
      text: "Two days, mostly talking: about 250 spoken notes, scene by scene. One ink drawing set the look, and nothing moved until I had said yes to the sketch.",
      facts: [
        { value: "2 days", label: "first idea to finished film" },
        { value: "6", label: "storyboards" },
        { value: "61", label: "saved versions of the music" },
        { value: "17,900", label: "frames" },
      ],
      compare: {
        title: "the car scene",
        left: { ...shot("first-look", 1280, 536, "First look: the same car, soft and orange"), label: "First look" },
        right: { ...shot("final-look", 1280, 536, "Final look: Ro and Eli in the car, thick ink lines"), label: "Final" },
      },
    },
  ],
  close: "We are all just people holding a paintbrush. Life is the canvas, and the colour is our choice.",
  credit: "A fan film by offcod8 Creative Productions. The people and the story are invented. Music by Kendrick Lamar, who has not made or approved this.",
};
