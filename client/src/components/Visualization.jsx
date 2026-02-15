import React from 'react'

function NodeVisual({ x, y, keyText }){
  return (
    <g>
      <rect x={x} y={y} width={60} height={24} fill="#fff" stroke="#333" />
      <text x={x+30} y={y+16} textAnchor="middle">{keyText}</text>
    </g>
  )
}

export default function Visualization({ state }){
  const items = state.items || []
  return (
    <div className="viz">
      <h3>Skiplist Visualization</h3>
      <svg width={800} height={200}>
        {items.slice(0,10).map((it,i)=> <NodeVisual key={it.key} x={20 + i*80} y={40} keyText={it.key} />)}
      </svg>
      <div>Length: {state.length} | p: {state.p} | maxLevel: {state.maxLevel}</div>
    </div>
  )
}
