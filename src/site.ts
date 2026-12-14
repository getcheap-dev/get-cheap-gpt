import type { Board } from './data'
import { feed } from './data'
export const key='gpt'
export const origin='https://getcheapgpt.dev'
export type SupportedLocale = 'zh-CN'
export type RelaySitesCopy = typeof feed.copy
export const dictionary = (_locale: SupportedLocale) => feed.copy
// The standalone directory switches models in-page. Rich dossiers live at one canonical origin.
export const detailIds = new Set<string>()
export const home = (_locale: SupportedLocale) => './'
export const pagePath = (_locale:SupportedLocale,section:string)=>origin+'/'+section+'/'
export const modelLink = (_locale:SupportedLocale,id:string)=>'#'+id
export const hasDetails = (board:Board)=>Boolean(board.details)
export const capabilityLink = (_locale:SupportedLocale,board:Board)=>board.details ?? '#'+board.id
export const visit = (slug:string)=>'https://folkbench.com/go/'+encodeURIComponent(slug)+'?source=get-cheap-gpt'
