import { Calendar, Flag } from "lucide-react";
import { Draggable } from "@hello-pangea/dnd";

import type { Task } from "../types/task";

interface TaskCardProps {
  task: Task;
  index: number;
  onClick?: (task: Task) => void;
}

const priorityColors = {
  low: "bg-green-100 text-green-700",
  medium: "bg-yellow-100 text-yellow-700",
  high: "bg-red-100 text-red-700",
};

export default function TaskCard({
  task,
  index,
  onClick,
}: TaskCardProps) {
  return (
    <Draggable
      draggableId={task.id.toString()}
      index={index}
    >
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onDoubleClick={() => onClick?.(task)}
          className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
        >
          <h4 className="text-base font-semibold text-slate-800">
            {task.title}
          </h4>

          <div className="mt-4 flex items-center justify-between">
            <span
              className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                priorityColors[task.priority]
              }`}
            >
              <Flag size={12} />
              {task.priority}
            </span>

            <span className="flex items-center gap-1 text-xs text-slate-500">
              <Calendar size={12} />
              {task.due_date}
            </span>
          </div>

          {task.tags && (
            <div className="mt-3">
              <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
                {task.tags}
              </span>
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
}