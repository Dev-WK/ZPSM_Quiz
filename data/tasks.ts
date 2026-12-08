export type Answer = {
  content: string;
  isCorrect: boolean;
};

export type Task = {
  question: string;
  answers: Answer[];
  duration: number;
};

export const TASKS: Record<string, Task[]> = {
  history: [
    {
      question: 'Który wódz prowadził wojnę domową z Sullą?',
      answers: [
        { content: 'Lucjusz Cynna', isCorrect: false },
        { content: 'Gajusz Mariusz', isCorrect: true },
        { content: 'Lucjusz Murena', isCorrect: false },
        { content: 'Marek Krassus', isCorrect: false },
      ],
      duration: 20,
    },
    {
      question: 'W którym roku upadło Cesarstwo Zachodniorzymskie?',
      answers: [
        { content: '410 r.', isCorrect: false },
        { content: '476 r.', isCorrect: true },
        { content: '395 r.', isCorrect: false },
        { content: '527 r.', isCorrect: false },
      ],
      duration: 15,
    },
  ],
  geography: [
    {
      question: 'Która rzeka jest najdłuższa w Europie?',
      answers: [
        { content: 'Dunaj', isCorrect: false },
        { content: 'Wołga', isCorrect: true },
        { content: 'Ren', isCorrect: false },
        { content: 'Wisła', isCorrect: false },
      ],
      duration: 15,
    },
    {
      question: 'Stolicą Australii jest:',
      answers: [
        { content: 'Sydney', isCorrect: false },
        { content: 'Melbourne', isCorrect: false },
        { content: 'Canberra', isCorrect: true },
        { content: 'Brisbane', isCorrect: false },
      ],
      duration: 15,
    },
  ],
  cs: [
    {
      question: 'Na której warstwie modelu OSI działa protokół TCP?',
      answers: [
        { content: 'Sieciowej', isCorrect: false },
        { content: 'Transportowej', isCorrect: true },
        { content: 'Sesji', isCorrect: false },
        { content: 'Aplikacji', isCorrect: false },
      ],
      duration: 20,
    },
    {
      question: 'Jaka jest złożoność czasowa wyszukiwania binarnego?',
      answers: [
        { content: 'O(1)', isCorrect: false },
        { content: 'O(n)', isCorrect: false },
        { content: 'O(log n)', isCorrect: true },
        { content: 'O(n log n)', isCorrect: false },
      ],
      duration: 15,
    },
  ],
};

export function getTasks(testId: string): Task[] {
  return TASKS[testId] ?? [];
}