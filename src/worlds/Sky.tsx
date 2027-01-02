/** A friendly sky, and a row of trees and houses, for the games that have painted a country of their own. */
import type { ReactNode } from 'react'
import '../styles/worlds.css'
import { Cloud, House, Pine, Tree } from './pieces'

const Puff = ({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 76 46" aria-hidden="true">
    <Cloud x={38} y={36} s={1} />
  </svg>
)

/** The sun, a few clouds, and far away a hot-air balloon. */
export function Sky() {
  return (
    <div className="far-sky" aria-hidden="true">
      <svg className="far-sun" viewBox="0 0 80 80">
        <circle cx={40} cy={40} r={38} fill="#fff3c2" opacity={0.75} />
        <circle cx={40} cy={40} r={24} fill="#ffdc6b" />
      </svg>
      <Puff className="far-cloud" />
      <Puff className="far-cloud is-two" />
      <Puff className="far-cloud is-three" />
      <svg className="far-ride" viewBox="0 0 80 116">
        <path d="M4 42a36 36 0 1 1 72 0c0 21-20 34-26 47H30C24 76 4 63 4 42Z" fill="#ff8f8f" />
        <path d="M26 9C18 20 18 66 34 89H46C62 66 62 20 54 9a36 36 0 0 0-28 0Z" fill="#fff0c9" />
        <path d="M32 89l3 13M48 89l-3 13" stroke="#a97a52" strokeWidth={2} />
        <path d="M31 101H49L47 115H33Z" fill="#c98f55" />
      </svg>
    </div>
  )
}

/** What stands on the hills: wide, and its foot is always at the bottom. */
export function Country({ className, children }: { className: string; children?: ReactNode }) {
  return (
    <svg className={className} viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {children ?? (
        <>
          <Tree x={392} y={300} s={1.5} leaf="#9bd68f" dark="#86c87d" />
          <Tree x={480} y={300} s={1.15} leaf="#a6dc98" dark="#8fce86" />
          <Pine x={250} y={300} s={1.5} leaf="#8fcb92" />
          <Tree x={110} y={300} s={1.6} leaf="#9bd68f" dark="#86c87d" />
          <Pine x={740} y={300} s={1.6} leaf="#8fcb92" />
          <Pine x={826} y={300} s={1.2} leaf="#9bd49b" />
          <Tree x={960} y={300} s={1.4} leaf="#a6dc98" dark="#8fce86" />
          <Tree x={1080} y={300} s={1.7} leaf="#9bd68f" dark="#86c87d" />
        </>
      )}
    </svg>
  )
}

/** The houses of a town, for a street. */
export function Houses({ className }: { className: string }) {
  return (
    <Country className={className}>
      <House x={130} y={300} w={110} h={120} wall="#ffe9c4" roof="#f0a48d" />
      <House x={265} y={300} w={120} h={170} kind="flat" wall="#d6e8fb" roof="#8fb6de" />
      <House x={392} y={300} w={104} h={104} wall="#ffdfe2" roof="#e58fa0" />
      <Tree x={472} y={300} s={1.05} />
      <House x={556} y={300} w={108} h={136} wall="#e5f4d8" roof="#86c07c" />
      <House x={686} y={300} w={120} h={188} kind="flat" wall="#fff3d6" roof="#e7bd72" />
      <Tree x={780} y={300} s={0.95} />
      <House x={862} y={300} w={110} h={112} wall="#e8dcfb" roof="#a78fd8" />
      <House x={990} y={300} w={112} h={150} kind="flat" wall="#ffe3d1" roof="#eb9f7b" />
      <House x={1112} y={300} w={104} h={116} wall="#d9f0ec" roof="#77bdb2" />
    </Country>
  )
}
