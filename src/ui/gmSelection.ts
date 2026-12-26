// GM elegido como filtro: una cuenta entera o uno solo de sus personajes
export interface GmSelection {
  account: number
  character: string | null // null = todos los personajes de la cuenta
}
