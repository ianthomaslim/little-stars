/** Something is paid for: with one note, with two, out of a full purse, with coins. Or she gives the change. */
import { useState } from 'react'
import { gladSay, SAYS } from '../../data/warung'
import { TELLS } from '../../games/warung'
import { TopBar } from '../TopBar'
import { noises } from './noises'
import { Shop } from './Shop'
import { Till } from './Till'
import { usePay } from './usePay'
import { useShop, type ShopJobProps } from './useShop'

export function PayJob({ task, hour, ...round }: ShopJobProps) {
  const { kind, guest, wares, due, purse, paid } = task
  const change = kind === 'change'
  const [given, setGiven] = useState(false)
  const shop = useShop(task, round, () => showHow())

  /** Done together, piece by piece. */
  function showHow() {
    void pay.coach(change ? TELLS.giveTogether : kind === 'one' ? TELLS.together : TELLS.payTogether)
  }

  const bought = async () => {
    shop.settle()
    if (kind === 'one') noises.bell()
    await shop.tell([change ? SAYS.betul : hour % 2 === 0 ? SAYS.pas : SAYS.nahPas])
    if (!shop.alive()) return
    setGiven(true)
    await shop.tell([gladSay(guest, wares[0].good)])
    if (shop.alive()) shop.cheer()
  }
  const pay = usePay(shop, {
    due,
    purse,
    single: kind === 'one',
    from: change ? paid - due : 0,
    onPaid: () => void bought(),
  })

  return (
    <div className="screen warung">
      <TopBar {...shop.bar} prompt={task.text} />
      <main className={`warung-room is-pay is-${kind} ${given ? 'solved' : ''}`}>
        <Shop
          guest={guest}
          mood={shop.mood}
          line={shop.line}
          talking={shop.talking}
          onHear={shop.hear}
          wares={wares}
          given={given}
          hour={hour}
          handed={change ? paid : 0}
        />
        <Till pay={pay} drawer={change} />
      </main>
    </div>
  )
}
