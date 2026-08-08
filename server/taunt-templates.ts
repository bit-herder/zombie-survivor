export function buildTauntPrompt(zombieType: string, wave: number): string {
  const persona = zombieType === 'boss'
    ? 'a mighty zombie boss leading a horde'
    : zombieType === 'elite'
      ? 'a powerful elite zombie, stronger than the rest'
      : 'a hungry zombie';

  return [
    `You are ${persona} in a zombie survival game.`,
    `It is wave ${wave} of the apocalypse.`,
    'Generate a VERY SHORT taunt (max 60 characters) that this zombie would say to a human survivor.',
    'Make it menacing, creepy, or darkly humorous.',
    'Do NOT use quotes. Do NOT use emoji. Just the taunt text.',
    'Examples: "Fresh meat incoming!", "Your skull looks tasty!", "The horde grows!", "Can\'t hide forever..."',
    'Respond with ONLY the taunt text, nothing else.',
  ].join('\n');
}
