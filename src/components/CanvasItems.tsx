import React, { useEffect, useRef } from 'react';
import {
  Arrow,
  Circle,
  Group,
  Image as KonvaImage,
  Label,
  Line,
  Rect,
  Shape,
  Tag,
  Text,
  Transformer,
} from 'react-konva';
import type Konva from 'konva';
import { useProjectStore } from '../store/useProjectStore';
import type {
  CableRunMarkupItem,
  CalloutMarkupItem,
  CanvasItem,
  CloudMarkupItem,
  DimensionMarkupItem,
  PageScale,
  PlacedSymbolItem,
  TextMarkupItem,
} from '../types/project';
import { distance2D, formatMeasurement, polylineLength } from '../utils/scaleMath';
import { useSymbolImage } from '../utils/symbolImageCache';

interface CommonProps {
  isSelected: boolean;
  draggable: boolean;
  onSelect: () => void;
  onStartEditText?: (item: PlacedSymbolItem | CalloutMarkupItem | TextMarkupItem) => void;
}

const SymbolNode: React.FC<{ item: PlacedSymbolItem } & CommonProps> = ({
  item,
  isSelected,
  draggable,
  onSelect,
  onStartEditText,
}) => {
  const getSymbolById = useProjectStore((s) => s.getSymbolById);
  const updateItem = useProjectStore((s) => s.updateItem);
  const def = getSymbolById(item.symbolId);
  const img = useSymbolImage(def);

  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (isSelected && trRef.current && groupRef.current) {
      trRef.current.nodes([groupRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected, item.width, item.height, item.rotation]);

  return (
    <>
      <Group
        ref={groupRef}
        id={item.id}
        x={item.x}
        y={item.y}
        width={item.width}
        height={item.height}
        rotation={item.rotation}
        offsetX={item.width / 2}
        offsetY={item.height / 2}
        draggable={draggable}
        onClick={(e) => {
          e.cancelBubble = true;
          onSelect();
        }}
        onTap={(e) => {
          e.cancelBubble = true;
          onSelect();
        }}
        onDblClick={(e) => {
          e.cancelBubble = true;
          onStartEditText?.(item);
        }}
        onDragEnd={(e) => {
          updateItem(item.id, {
            x: e.target.x(),
            y: e.target.y(),
          });
        }}
        onTransformEnd={() => {
          const node = groupRef.current;
          if (!node) return;
          const scaleX = node.scaleX();
          const scaleY = node.scaleY();
          node.scaleX(1);
          node.scaleY(1);
          updateItem(item.id, {
            x: node.x(),
            y: node.y(),
            width: Math.max(14, item.width * scaleX),
            height: Math.max(14, item.height * scaleY),
            rotation: Math.round(node.rotation()),
          });
        }}
      >
        {img ? (
          <KonvaImage image={img} width={item.width} height={item.height} />
        ) : (
          <Rect
            width={item.width}
            height={item.height}
            stroke={item.color}
            strokeWidth={2}
            fill="rgba(15, 23, 42, 0.75)"
            cornerRadius={4}
          />
        )}

        {/* Short wall-mount stem line for wall devices */}
        {def?.wallStem && (
          <Line
            points={[item.width / 2, item.height, item.width / 2, item.height + 10]}
            stroke={item.color}
            strokeWidth={2.2}
            lineCap="round"
            listening={false}
          />
        )}

        {/* Upright editable text inside the symbol box/circle */}
        {item.innerText && (
          <Text
            x={item.width / 2}
            y={item.height / 2}
            width={item.width}
            height={item.height}
            offsetX={item.width / 2}
            offsetY={item.height / 2}
            rotation={-item.rotation}
            text={item.innerText}
            fontSize={Math.max(11, Math.min(18, Math.round(Math.min(item.width, item.height) * 0.42)))}
            fontStyle="bold"
            fill={item.color}
            align="center"
            verticalAlign="middle"
            listening={false}
          />
        )}

        {/* Optional Device ID Tag */}
        {item.deviceId && item.showDeviceTag !== false && (
          <Label x={item.width / 2} y={item.height + (def?.wallStem ? 14 : 4)} listening={false}>
            <Tag
              fill="rgba(15, 23, 42, 0.88)"
              stroke={isSelected ? '#38bdf8' : item.color}
              strokeWidth={1}
              cornerRadius={3}
              pointerDirection="up"
              pointerWidth={0}
              pointerHeight={0}
            />
            <Text
              text={item.deviceId}
              fontSize={10}
              fontStyle="bold"
              fill="#f8fafc"
              padding={3}
              align="center"
            />
          </Label>
        )}
      </Group>

      {isSelected && (
        <Transformer
          ref={trRef}
          rotateEnabled
          enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
          borderStroke="#38bdf8"
          anchorStroke="#38bdf8"
          anchorFill="#0f172a"
          anchorSize={8}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 14 || newBox.height < 14) return oldBox;
            return newBox;
          }}
        />
      )}
    </>
  );
};

const CalloutNode: React.FC<{ item: CalloutMarkupItem } & CommonProps> = ({
  item,
  isSelected,
  draggable,
  onSelect,
  onStartEditText,
}) => {
  const updateItem = useProjectStore((s) => s.updateItem);
  const [ax, ay, ex, ey, bx, by] = item.points;

  return (
    <Group
      draggable={draggable}
      onClick={(e) => {
        e.cancelBubble = true;
        onSelect();
      }}
      onDblClick={(e) => {
        e.cancelBubble = true;
        onStartEditText?.(item);
      }}
      onDragEnd={(e) => {
        const dx = e.target.x();
        const dy = e.target.y();
        e.target.position({ x: 0, y: 0 });
        updateItem(item.id, {
          points: [ax + dx, ay + dy, ex + dx, ey + dy, bx + dx, by + dy],
        });
      }}
    >
      <Arrow
        points={[ex, ey, ax, ay]}
        stroke={isSelected ? '#38bdf8' : item.color}
        fill={isSelected ? '#38bdf8' : item.color}
        strokeWidth={item.strokeWidth}
        pointerLength={10}
        pointerWidth={8}
      />
      <Line
        points={[bx, by, ex, ey]}
        stroke={isSelected ? '#38bdf8' : item.color}
        strokeWidth={item.strokeWidth}
      />
      <Label x={bx} y={by - 12}>
        <Tag
          fill="rgba(15, 23, 42, 0.92)"
          stroke={isSelected ? '#38bdf8' : item.color}
          strokeWidth={1.5}
          cornerRadius={4}
        />
        <Text
          text={item.text || 'Callout'}
          fontSize={item.fontSize}
          fill="#f8fafc"
          padding={6}
        />
      </Label>
    </Group>
  );
};

const CloudNode: React.FC<{ item: CloudMarkupItem } & CommonProps> = ({
  item,
  isSelected,
  draggable,
  onSelect,
}) => {
  const updateItem = useProjectStore((s) => s.updateItem);

  return (
    <Shape
      x={item.x}
      y={item.y}
      width={item.width}
      height={item.height}
      draggable={draggable}
      stroke={isSelected ? '#38bdf8' : item.color}
      strokeWidth={item.strokeWidth}
      fill="rgba(239, 68, 68, 0.06)"
      onClick={(e) => {
        e.cancelBubble = true;
        onSelect();
      }}
      onDragEnd={(e) => {
        updateItem(item.id, { x: e.target.x(), y: e.target.y() });
      }}
      sceneFunc={(context, shape) => {
        const w = item.width;
        const h = item.height;
        const arcSize = 18;
        context.beginPath();

        // Top edge (left -> right)
        const topCount = Math.max(2, Math.round(w / arcSize));
        const topStep = w / topCount;
        for (let i = 0; i < topCount; i++) {
          const sx = i * topStep;
          const mx = sx + topStep / 2;
          const ex = sx + topStep;
          if (i === 0) context.moveTo(sx, 0);
          context.quadraticCurveTo(mx, -topStep * 0.45, ex, 0);
        }

        // Right edge (top -> bottom)
        const rightCount = Math.max(2, Math.round(h / arcSize));
        const rightStep = h / rightCount;
        for (let i = 0; i < rightCount; i++) {
          const sy = i * rightStep;
          const my = sy + rightStep / 2;
          const ey = sy + rightStep;
          context.quadraticCurveTo(w + rightStep * 0.45, my, w, ey);
        }

        // Bottom edge (right -> left)
        for (let i = topCount - 1; i >= 0; i--) {
          const sx = (i + 1) * topStep;
          const mx = sx - topStep / 2;
          const ex = i * topStep;
          context.quadraticCurveTo(mx, h + topStep * 0.45, ex, h);
        }

        // Left edge (bottom -> top)
        for (let i = rightCount - 1; i >= 0; i--) {
          const sy = (i + 1) * rightStep;
          const my = sy - rightStep / 2;
          const ey = i * rightStep;
          context.quadraticCurveTo(-rightStep * 0.45, my, 0, ey);
        }

        context.closePath();
        context.fillStrokeShape(shape);
      }}
      hitFunc={(context, shape) => {
        context.beginPath();
        context.rect(0, 0, item.width, item.height);
        context.closePath();
        context.fillStrokeShape(shape);
      }}
    />
  );
};

const DimensionNode: React.FC<{ item: DimensionMarkupItem; pageScale?: PageScale } & CommonProps> = ({
  item,
  pageScale,
  isSelected,
  draggable,
  onSelect,
}) => {
  const updateItem = useProjectStore((s) => s.updateItem);
  const { x1, y1, x2, y2 } = item;
  const pxLen = distance2D(x1, y1, x2, y2);
  const label = formatMeasurement(pxLen, pageScale);

  const angle = Math.atan2(y2 - y1, x2 - x1);
  const perpX = -Math.sin(angle) * 8;
  const perpY = Math.cos(angle) * 8;
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const stroke = isSelected ? '#38bdf8' : item.color;

  return (
    <Group
      draggable={draggable}
      onClick={(e) => {
        e.cancelBubble = true;
        onSelect();
      }}
      onDragEnd={(e) => {
        const dx = e.target.x();
        const dy = e.target.y();
        e.target.position({ x: 0, y: 0 });
        updateItem(item.id, {
          x1: x1 + dx,
          y1: y1 + dy,
          x2: x2 + dx,
          y2: y2 + dy,
        });
      }}
    >
      <Line points={[x1, y1, x2, y2]} stroke={stroke} strokeWidth={item.strokeWidth} hitStrokeWidth={12} />
      <Line points={[x1 - perpX, y1 - perpY, x1 + perpX, y1 + perpY]} stroke={stroke} strokeWidth={item.strokeWidth} />
      <Line points={[x2 - perpX, y2 - perpY, x2 + perpX, y2 + perpY]} stroke={stroke} strokeWidth={item.strokeWidth} />
      <Label x={midX} y={midY - 12}>
        <Tag fill="rgba(15, 23, 42, 0.9)" stroke={stroke} strokeWidth={1} cornerRadius={3} />
        <Text text={label} fontSize={11} fontStyle="bold" fill="#f8fafc" padding={4} />
      </Label>
    </Group>
  );
};

const CableRunNode: React.FC<{ item: CableRunMarkupItem; pageScale?: PageScale } & CommonProps> = ({
  item,
  pageScale,
  isSelected,
  draggable,
  onSelect,
}) => {
  const updateItem = useProjectStore((s) => s.updateItem);
  const pts = item.points;
  const len = polylineLength(pts);
  const label = `${item.cableType || 'Cable'} (${formatMeasurement(len, pageScale)})`;
  const midIdx = Math.floor(pts.length / 4) * 2;
  const lx = pts[midIdx] ?? pts[0] ?? 0;
  const ly = pts[midIdx + 1] ?? pts[1] ?? 0;
  const stroke = isSelected ? '#38bdf8' : item.color;

  return (
    <Group
      draggable={draggable}
      onClick={(e) => {
        e.cancelBubble = true;
        onSelect();
      }}
      onDragEnd={(e) => {
        const dx = e.target.x();
        const dy = e.target.y();
        e.target.position({ x: 0, y: 0 });
        updateItem(item.id, {
          points: pts.map((v, idx) => (idx % 2 === 0 ? v + dx : v + dy)),
        });
      }}
    >
      <Line
        points={pts}
        stroke={stroke}
        strokeWidth={item.strokeWidth}
        dash={[8, 4]}
        lineCap="round"
        lineJoin="round"
        hitStrokeWidth={14}
      />
      {pts.length >= 2 && <Circle x={pts[0]} y={pts[1]} radius={4} fill={stroke} />}
      {pts.length >= 4 && (
        <Circle x={pts[pts.length - 2]} y={pts[pts.length - 1]} radius={4} fill={stroke} />
      )}
      <Label x={lx} y={ly - 14}>
        <Tag fill="rgba(15, 23, 42, 0.88)" stroke={stroke} strokeWidth={1} cornerRadius={3} />
        <Text text={label} fontSize={10} fill="#f8fafc" padding={3} />
      </Label>
    </Group>
  );
};

const TextNode: React.FC<{ item: TextMarkupItem } & CommonProps> = ({
  item,
  isSelected,
  draggable,
  onSelect,
  onStartEditText,
}) => {
  const updateItem = useProjectStore((s) => s.updateItem);

  return (
    <Label
      x={item.x}
      y={item.y}
      draggable={draggable}
      onClick={(e) => {
        e.cancelBubble = true;
        onSelect();
      }}
      onDblClick={(e) => {
        e.cancelBubble = true;
        onStartEditText?.(item);
      }}
      onDragEnd={(e) => {
        updateItem(item.id, { x: e.target.x(), y: e.target.y() });
      }}
    >
      <Tag
        fill={item.fill}
        stroke={isSelected ? '#38bdf8' : item.color}
        strokeWidth={isSelected ? 1.5 : 1}
        cornerRadius={4}
      />
      <Text text={item.text || 'Note'} fontSize={item.fontSize} fill={item.color} padding={6} />
    </Label>
  );
};

export const CanvasItemRenderer: React.FC<{
  item: CanvasItem;
  pageScale?: PageScale;
  isSelected: boolean;
  draggable: boolean;
  onSelect: () => void;
  onStartEditText?: (item: PlacedSymbolItem | CalloutMarkupItem | TextMarkupItem) => void;
}> = ({ item, pageScale, isSelected, draggable, onSelect, onStartEditText }) => {
  switch (item.type) {
    case 'symbol':
      return (
        <SymbolNode
          item={item}
          isSelected={isSelected}
          draggable={draggable}
          onSelect={onSelect}
          onStartEditText={onStartEditText}
        />
      );
    case 'callout':
      return (
        <CalloutNode
          item={item}
          isSelected={isSelected}
          draggable={draggable}
          onSelect={onSelect}
          onStartEditText={onStartEditText}
        />
      );
    case 'cloud':
      return (
        <CloudNode
          item={item}
          isSelected={isSelected}
          draggable={draggable}
          onSelect={onSelect}
        />
      );
    case 'dimension':
      return (
        <DimensionNode
          item={item}
          pageScale={pageScale}
          isSelected={isSelected}
          draggable={draggable}
          onSelect={onSelect}
        />
      );
    case 'cable':
      return (
        <CableRunNode
          item={item}
          pageScale={pageScale}
          isSelected={isSelected}
          draggable={draggable}
          onSelect={onSelect}
        />
      );
    case 'text':
      return (
        <TextNode
          item={item}
          isSelected={isSelected}
          draggable={draggable}
          onSelect={onSelect}
          onStartEditText={onStartEditText}
        />
      );
  }
};
