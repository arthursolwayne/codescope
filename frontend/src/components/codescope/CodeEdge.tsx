import { memo } from 'react'
import { EdgeProps, getBezierPath } from 'reactflow'
import type { EdgeData } from '../../types'
import { useCodeScopeStore } from '../../stores/codeScopeStore'
import { getEdgeColor, getEdgeWidth } from '../../lib/colorScale'

function CodeEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  markerEnd,
}: EdgeProps<EdgeData>) {
  const theme = useCodeScopeStore((state) => state.theme)

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  })

  const edgeColor = getEdgeColor(data?.type || 'dependency', theme)
  const edgeWidth = getEdgeWidth(data?.strength)

  return (
    <>
      <path
        id={id}
        className="react-flow__edge-path"
        d={edgePath}
        strokeWidth={edgeWidth}
        stroke={edgeColor}
        fill="none"
        markerEnd={markerEnd}
        style={{
          opacity: 0.6,
        }}
      />
      {data?.label && (
        <text>
          <textPath
            href={`#${id}`}
            style={{ fontSize: 10, fill: edgeColor }}
            startOffset="50%"
            textAnchor="middle"
          >
            {data.label}
          </textPath>
        </text>
      )}
    </>
  )
}

export default memo(CodeEdgeComponent)
