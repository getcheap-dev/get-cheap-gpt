import feed from '../snapshot.json'
export { feed }
export const boards = feed.boards.map(board=>({...board,evidence:true}))
export type Board = typeof boards[number]
export const prices = feed.calculators.map((id:string)=>({id}))
export function pct(bps:number|null|undefined) {
  return bps == null ? '—' : (bps/100).toFixed(2)+'%'
}
