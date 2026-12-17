export const calculateScores = (questions, answersByQuestion) =>
  questions.reduce(
    (totals, question) => {
      const selectedOption = answersByQuestion[question.id]

      if (!selectedOption) {
        return totals
      }

      totals.vata += selectedOption.scores.vata
      totals.pitta += selectedOption.scores.pitta
      totals.kapha += selectedOption.scores.kapha

      return totals
    },
    { vata: 0, pitta: 0, kapha: 0 }
  )

export const getDominantDosha = (scores) => {
  const entries = [
    ['Vata', scores.vata],
    ['Pitta', scores.pitta],
    ['Kapha', scores.kapha]
  ]

  const highestScore = Math.max(...entries.map(([, score]) => score))
  const leadingDoshas = entries.filter(([, score]) => score === highestScore).map(([dosha]) => dosha)

  return leadingDoshas.join('-')
}

// Negative score contributions are valid, but signed totals cannot be shares.
export function scoreShares(scores) {
  const values = Object.values(scores)
  const total = values.reduce((sum,n)=>sum+n,0)
  if (total <= 0 || values.some(n=>!Number.isFinite(n) || n<0)) return null
  return Object.fromEntries(Object.entries(scores).map(([k,n])=>[k,Math.round(n*100/total)]))
}
