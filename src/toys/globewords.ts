/** What is said on the way round the world. Everything in it is true. */
import { PLACE_IDS, PLACES, type PlaceId } from './globe'

export const GLOBE_SAYS = {
  how: 'Turn the globe with your finger, and tap a flag!',
  back: 'Where shall we fly now?',
  click: 'Click! That is a lovely photo.',
  album: 'These are your photos.',
  empty: 'There are no photos yet. Let us fly somewhere, and take one!',
  here: 'Here we are!',
} as const

type Talk = {
  /** The first thing she hears there. */
  hello: string
  sight: string
  animal: string
  food: string
  /** Twinkle's wish, when an idea is asked for. */
  wish: string
  /** In the album. */
  photo: string
}
export const GLOBE_TALK: Record<PlaceId, Talk> = {
  indonesia: {
    hello: 'Halo! That is hello in Indonesian.',
    sight: 'This is Borobudur, a very old temple. At the top stand seventy-two bells of stone.',
    animal: 'Tigers live deep in the forest here. Every tiger has its own stripes.',
    food: 'Nasi goreng! That is fried rice, and it even tastes good for breakfast.',
    wish: 'I would like to eat nasi goreng!',
    photo: 'In Indonesia people say halo.',
  },
  china: {
    hello: 'Ni hao! That is hello in Chinese.',
    sight: 'This is the Great Wall. It goes up and down over the mountains, for thousands of kilometres.',
    animal: 'Pandas live in the mountains here. They eat bamboo nearly all day.',
    food: 'Noodles! On a birthday they are extra long, for a long life.',
    wish: 'I would like to see a panda!',
    photo: 'In China people say ni hao.',
  },
  japan: {
    hello: 'Konnichiwa! That is hello in Japanese.',
    sight: 'This is Mount Fuji. It is a volcano, but it has been quiet for three hundred years.',
    animal: 'In winter the monkeys here sit in warm water, up to their chins.',
    food: 'Sushi! That is rice with fish. You may eat it with your fingers.',
    wish: 'I would like to eat sushi!',
    photo: 'In Japan people say konnichiwa.',
  },
  india: {
    hello: 'Namaste! That is hello in Hindi.',
    sight: 'This is the Taj Mahal. A king built it for the queen he loved, all of white stone.',
    animal: 'The peacock is the bird of India. It opens its tail like a fan.',
    food: 'Mangoes! More of them grow here than anywhere else in the world.',
    wish: 'I would like to see the white Taj Mahal!',
    photo: 'In India people say namaste.',
  },
  australia: {
    hello: "G'day! That is hello in Australia.",
    sight: 'In this house people sing and make music. Its roof looks like the sails of a ship.',
    animal: 'A kangaroo has a pocket on its tummy. There its baby sits, and looks out.',
    food: 'Prawns from the barbecue! At Christmas it is summer here, and people eat on the beach.',
    wish: 'I would like to see a kangaroo!',
    photo: "In Australia people say g'day.",
  },
  egypt: {
    hello: 'Salam! That is hello in Arabic. It means peace.',
    sight: 'These are the pyramids. They are more than four thousand years old.',
    animal: 'A camel can walk through the desert for many days, and drink nothing.',
    food: 'Bread! Here it is round and flat, with a pocket inside.',
    wish: 'I would like to see the pyramids!',
    photo: 'In Egypt people say salam.',
  },
  kenya: {
    hello: 'Jambo! That is hello in Swahili.',
    sight: 'This is the savanna. There is grass as far as you can see.',
    animal: 'A giraffe is so tall, it could look into a window upstairs.',
    food: 'Tea! It grows on the green hills here. Children drink it with a lot of milk.',
    wish: 'I would like to see a giraffe!',
    photo: 'In Kenya people say jambo.',
  },
  italy: {
    hello: 'Ciao! That is hello in Italian. It means goodbye, too.',
    sight: 'This is the tower of Pisa. The ground is soft there, so it leans to one side.',
    animal: 'In Rome, cats live between the old stones. People bring them food.',
    food: 'Pizza! It was first made here, in a city by the sea.',
    wish: 'I would like to eat pizza!',
    photo: 'In Italy people say ciao.',
  },
  france: {
    hello: 'Bonjour! That is hello in French.',
    sight: 'This is the Eiffel Tower. At night it glitters with thousands of lights.',
    animal: 'A snail! Some people in France eat snails, with butter.',
    food: 'A croissant! It is made with lots of butter, and it looks like the moon.',
    wish: 'I would like to see the Eiffel Tower!',
    photo: 'In France people say bonjour.',
  },
  britain: {
    hello: 'Hello! You know that one. Here people speak English.',
    sight: 'In this tower hangs a bell called Big Ben. It rings every hour.',
    animal: 'Foxes live in London, too. At night they walk through the gardens.',
    food: 'Tea time! There is tea with milk, and something sweet to eat with it.',
    wish: 'I would like to hear Big Ben!',
    photo: 'In Great Britain people say hello.',
  },
  brazil: {
    hello: 'Oi! That is hello in Brazil.',
    sight: 'This is the Sugarloaf Mountain. A little cabin on a rope takes you up to the top.',
    animal: 'Parrots live in the rainforest. It is the biggest rainforest in the world.',
    food: 'A coconut! On the beach you can drink from it, with a straw.',
    wish: 'I would like to see the biggest rainforest!',
    photo: 'In Brazil people say oi.',
  },
  usa: {
    hello: 'Hi! Here people speak English, too.',
    sight: 'This is the Statue of Liberty. You can climb up inside her, right into the crown.',
    animal: 'Bears live in the big forests here. They sleep all winter.',
    food: 'A burger! You need both hands for it.',
    wish: 'I would like to see the Statue of Liberty!',
    photo: 'In the United States people say hi.',
  },
  mexico: {
    hello: 'Hola! That is hello in Spanish.',
    sight: 'This old pyramid has as many steps as a year has days.',
    animal: 'Every winter, millions of orange butterflies fly here from far away.',
    food: 'A taco! It is a thin bread made of corn, with good things inside.',
    wish: 'I would like to eat a taco!',
    photo: 'In Mexico people say hola.',
  },
  antarctica: {
    hello: 'Brr, it is cold! Nobody lives here all the time. Wave to the penguins!',
    sight: 'This is an iceberg. Most of it is under the water, where you can not see it.',
    animal: 'Penguins can not fly. But under the water they are as fast as a bicycle.',
    food: 'Fish! That is what the penguins like best.',
    wish: 'I would like to see penguins!',
    photo: 'In Antarctica, only the penguins say hello.',
  },
}
export const offTo = (id: PlaceId): string => `Off we go, to ${PLACES[id].name}!`

/** Everything that can be said, to be recorded. */
export const globeLines = (): string[] => [
  ...Object.values(GLOBE_SAYS),
  ...PLACE_IDS.flatMap((id) => [
    offTo(id),
    ...Object.values(GLOBE_TALK[id]),
    `${GLOBE_SAYS.here} ${GLOBE_TALK[id].hello}`,
  ]),
]
