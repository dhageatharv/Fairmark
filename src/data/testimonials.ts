export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  avatar: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote: "Finally, something that doesn't make me choose between a good night and a good morning.",
    author: "Adrian Wells",
    role: "Fashion Designer",
    avatar: "/assets/vibe-avatar-1.jpg"
  },
  {
    id: 't2',
    quote: "It drinks like the cocktail I'd order out, without the part I regret later.",
    author: "Dana Okafor",
    role: "Line Cook",
    avatar: "/assets/vibe-avatar-2.jpg"
  },
  {
    id: 't3',
    quote: "I bought one can to see what live cultures in alcohol actually tasted like. I bought three cases the next day.",
    author: "Theo Marchetti",
    role: "Record Store Owner",
    avatar: "/assets/vibe-avatar-3.jpg"
  }
];
