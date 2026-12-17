export function seasonForMonth(month) {
  return ['shishira','vasanta','grishma','varsha','sharad','hemanta'][Math.floor(month / 2)]
}

export const seasonalLabels = {
  diet:'Dietary suggestions', foods:'Food choices', lifestyle:'Daily routine',
  precautions:'Seasonal precautions', why:'Your constitution and the season'
}
