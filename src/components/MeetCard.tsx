/** A new Chinese word: its picture, its character and how it is said. A tap says it again. */
import type { Chinese } from '../data/chinese'
import { Look } from './Look'

export function MeetCard({ word, onHear }: { word: Chinese; onHear: () => void }) {
  return (
    <button className="zh-meet" onClick={onHear} aria-label={`${word.hanzi}, ${word.pinyin}, ${word.means}`}>
      <Look look={word.look} className="zh-meet-look" />
      <span className="zh-meet-word">
        <b className={`kai of-${word.hanzi.length}`}>{word.hanzi}</b>
        <small className="kai">{word.pinyin}</small>
      </span>
    </button>
  )
}
