import { useEffect, useState } from "react";
import {
  Stage,
  Layer,
  Line,
  Image as KonvaImage,
  Circle,
} from "react-konva";

import { Save, Trash2, RotateCcw } from "lucide-react";

import { savePolygons } from "../services/annotations";

interface Point {
  x: number;
  y: number;
}

interface Polygon {
  points: Point[];
}

interface AnnotationCanvasProps {
  annotationId: number;
  imageUrl: string;
  initialPolygons?: Polygon[];
  onSaved?: () => void;
}

const STAGE_WIDTH = 900;
const STAGE_HEIGHT = 650;
const CLOSE_DISTANCE = 12;

export default function AnnotationCanvas({
  annotationId,
  imageUrl,
  initialPolygons = [],
  onSaved,
}: AnnotationCanvasProps) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [polygons, setPolygons] = useState<Polygon[]>(initialPolygons);
  const [selectedPolygon, setSelectedPolygon] = useState<number | null>(null);
  const [hoveredPolygon, setHoveredPolygon] = useState<number | null>(null);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const img = new window.Image();
    img.src = imageUrl;

    img.onload = () => {
      setImage(img);
    };
  }, [imageUrl]);

  useEffect(() => {
    setPolygons(initialPolygons);
    setSelectedPolygon(null);
    setHoveredPolygon(null);
    setCurrentPoints([]);
  }, [initialPolygons]);

  async function saveUpdatedPolygons(updated: Polygon[]) {
    await savePolygons(annotationId, updated);
    onSaved?.();
  }

  async function completePolygon(points: Point[]) {
    if (points.length < 3) return;

    try {
      setSaving(true);

      const updated = [
        ...polygons,
        {
          points,
        },
      ];

      setPolygons(updated);
      setCurrentPoints([]);

      await saveUpdatedPolygons(updated);
    } finally {
      setSaving(false);
    }
  }

  async function handleClick(event: any) {
    if (saving || deleting) return;

    const stage = event.target.getStage();
    const pointer = stage.getPointerPosition();

    if (!pointer) return;

    if (currentPoints.length >= 3) {
      const first = currentPoints[0];

      const distance = Math.sqrt(
        (pointer.x - first.x) ** 2 +
          (pointer.y - first.y) ** 2
      );

      if (distance <= CLOSE_DISTANCE) {
        await completePolygon(currentPoints);
        return;
      }
    }

    setCurrentPoints((previous) => [
      ...previous,
      {
        x: pointer.x,
        y: pointer.y,
      },
    ]);
  }

  async function finishPolygon() {
    await completePolygon(currentPoints);
  }

  async function deletePolygon() {
    if (selectedPolygon === null) return;

    try {
      setDeleting(true);

      const updated = polygons.filter(
        (_, index) => index !== selectedPolygon
      );

      setPolygons(updated);
      setSelectedPolygon(null);
      setHoveredPolygon(null);

      await saveUpdatedPolygons(updated);
    } finally {
      setDeleting(false);
    }
  }

  function clearCurrentPolygon() {
    if (saving || deleting) return;
    setCurrentPoints([]);
  }

  function updateVertex(
    polygonIndex: number,
    pointIndex: number,
    x: number,
    y: number
  ) {
    setPolygons((previous) =>
      previous.map((polygon, currentPolygonIndex) => {
        if (currentPolygonIndex !== polygonIndex) {
          return polygon;
        }

        return {
          ...polygon,
          points: polygon.points.map((point, currentPointIndex) =>
            currentPointIndex === pointIndex
              ? { x, y }
              : point
          ),
        };
      })
    );
  }

  async function saveVertexEdit(
    polygonIndex: number,
    pointIndex: number,
    x: number,
    y: number
  ) {
    try {
      setSaving(true);

      const updated = polygons.map((polygon, currentPolygonIndex) => {
        if (currentPolygonIndex !== polygonIndex) {
          return polygon;
        }

        return {
          ...polygon,
          points: polygon.points.map((point, currentPointIndex) =>
            currentPointIndex === pointIndex
              ? { x, y }
              : point
          ),
        };
      });

      setPolygons(updated);

      await saveUpdatedPolygons(updated);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
        <button
          onClick={finishPolygon}
          disabled={currentPoints.length < 3 || saving || deleting}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-medium text-white shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
        >
          <Save size={18} />
          {saving ? "Saving..." : "Finish Polygon"}
        </button>

        <button
          onClick={deletePolygon}
          disabled={selectedPolygon === null || saving || deleting}
          className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 font-medium text-white shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
        >
          <Trash2 size={18} />
          {deleting ? "Deleting..." : "Delete Selected"}
        </button>

        <button
          onClick={clearCurrentPolygon}
          disabled={currentPoints.length === 0 || saving || deleting}
          className="flex items-center gap-2 rounded-xl bg-slate-700 px-5 py-2.5 font-medium text-white shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
        >
          <RotateCcw size={18} />
          Clear Current
        </button>
      </div>

      <div className="flex justify-center">
        <Stage
          width={STAGE_WIDTH}
          height={STAGE_HEIGHT}
          onClick={handleClick}
          className="rounded-2xl border border-slate-200 bg-white shadow-md"
        >
          <Layer>
            {image && (
              <KonvaImage
                image={image}
                width={STAGE_WIDTH}
                height={STAGE_HEIGHT}
              />
            )}

            {polygons.map((polygon, index) => {
              const isSelected = selectedPolygon === index;
              const isHovered = hoveredPolygon === index;

              return (
                <Line
                  key={index}
                  points={polygon.points.flatMap((p) => [
                    p.x,
                    p.y,
                  ])}
                  closed
                  stroke={
                    isSelected
                      ? "#2563eb"
                      : isHovered
                      ? "#f97316"
                      : "#ef4444"
                  }
                  strokeWidth={isSelected ? 4 : isHovered ? 3 : 2}
                  fill={
                    isSelected
                      ? "rgba(37, 99, 235, 0.12)"
                      : isHovered
                      ? "rgba(249, 115, 22, 0.10)"
                      : "rgba(239, 68, 68, 0.08)"
                  }
                  onClick={(e) => {
                    if (saving || deleting) return;

                    e.cancelBubble = true;
                    setSelectedPolygon(index);
                  }}
                  onMouseEnter={(e) => {
                    if (saving || deleting) return;

                    setHoveredPolygon(index);

                    const stage = e.target.getStage();
                    if (stage) {
                      stage.container().style.cursor = "pointer";
                    }
                  }}
                  onMouseLeave={(e) => {
                    setHoveredPolygon(null);

                    const stage = e.target.getStage();
                    if (stage) {
                      stage.container().style.cursor = "default";
                    }
                  }}
                />
              );
            })}

            {selectedPolygon !== null &&
              polygons[selectedPolygon]?.points.map((point, pointIndex) => (
                <Circle
                  key={`${selectedPolygon}-${pointIndex}`}
                  x={point.x}
                  y={point.y}
                  radius={7}
                  fill="#ffffff"
                  stroke="#2563eb"
                  strokeWidth={3}
                  draggable={!saving && !deleting}
                  onClick={(e) => {
                    e.cancelBubble = true;
                  }}
                  onMouseEnter={(e) => {
                    const stage = e.target.getStage();
                    if (stage) {
                      stage.container().style.cursor = "grab";
                    }
                  }}
                  onMouseLeave={(e) => {
                    const stage = e.target.getStage();
                    if (stage) {
                      stage.container().style.cursor = "default";
                    }
                  }}
                  onDragStart={(e) => {
                    e.cancelBubble = true;

                    const stage = e.target.getStage();
                    if (stage) {
                      stage.container().style.cursor = "grabbing";
                    }
                  }}
                  onDragMove={(e) => {
                    e.cancelBubble = true;

                    updateVertex(
                      selectedPolygon,
                      pointIndex,
                      e.target.x(),
                      e.target.y()
                    );
                  }}
                  onDragEnd={async (e) => {
                    e.cancelBubble = true;

                    const stage = e.target.getStage();
                    if (stage) {
                      stage.container().style.cursor = "grab";
                    }

                    await saveVertexEdit(
                      selectedPolygon,
                      pointIndex,
                      e.target.x(),
                      e.target.y()
                    );
                  }}
                />
              ))}

            {currentPoints.length > 0 && (
              <Line
                points={currentPoints.flatMap((p) => [
                  p.x,
                  p.y,
                ])}
                stroke="#22c55e"
                strokeWidth={2}
              />
            )}

            {currentPoints.map((point, index) => (
              <Circle
                key={index}
                x={point.x}
                y={point.y}
                radius={index === 0 ? 7 : 4}
                fill={
                  index === 0
                    ? "#22c55e"
                    : "#2563eb"
                }
              />
            ))}
          </Layer>
        </Stage>
      </div>

      <p className="text-sm text-slate-500">
        Click to add points. Click the{" "}
        <strong>green first point</strong> to finish the polygon automatically.
        Click a saved polygon to select it, then drag its blue-white handles to edit.
      </p>
    </div>
  );
}